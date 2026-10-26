// VIGILANCIA — la alarma que suena cuando el embudo deja de traer.
//
// Existe porque entre el 3 y el 5 de agosto de 2026 no entró un solo lead y
// nadie se enteró: el formulario estaba roto, ningún servidor daba error, y el
// silencio parecía una semana floja. Un tubo que falla sin ruido es peor que
// uno que se cae.
//
// La corre un cron diario de Vercel (ver vercel.json). Responde 200 cuando todo
// está bien y 500 cuando algo merece atención: un cron en rojo es visible en el
// panel de Vercel y dispara sus avisos, mientras que un texto de "todo mal"
// devuelto con 200 no lo lee nadie.
//
// Comprueba cuatro cosas, y la segunda es la que habría cazado el fallo de agosto:
//   1. SILENCIO      — días sin ningún lead.
//   2. NADIE COMPLETA — de los últimos leads, NINGUNO recibió diagnóstico.
//   3. ALCANCE       — que la tabla conteste. Si las credenciales caducan o el
//                      proyecto de Supabase cambia, eso también es una alarma.
//   4. LA PUERTA     — que de las sesiones que empiezan el diagnóstico, alguna
//                      llegue a dejar el contacto.
//
// La segunda se midió mal en su primera versión (05-08-2026): contaba filas sin
// diagnóstico y saltaba pasadas tres. Eso servía con el embudo viejo, donde el
// contacto se pedía al final y una fila incompleta solo podía ser un fallo. Con
// la puerta, una fila con solo contacto es el resultado NORMAL de quien entra y
// no conversa — exactamente lo que se quería capturar. El umbral absoluto habría
// sonado con el cuarto visitante que se fuera sin escribir, y una alarma que se
// equivoca enseña a ignorar las que no.
//
// Lo que sí distingue lo normal de lo roto es el CERO: que entren varios leads
// y ninguno llegue a completarse. Que la mitad no converse es un martes; que
// nadie de los últimos diez lo haga, con volumen suficiente para descartar la
// casualidad, es que el segundo momento de api/lead.js dejó de funcionar.
//
// SEGUNDO REAJUSTE (12-08-2026), antes de que el rediseño lo rompa. La alarma 2
// medía `empresa_texto is not null`. Con el flujo nuevo —sector y canal por
// toque ANTES de pedir el contacto— la fila nace ya sabiendo el sector, así que
// ese campo estaría lleno desde el primer instante y la alarma no podría
// dispararse nunca. Una alarma que no puede sonar es peor que no tenerla: ocupa
// el sitio de la que sí serviría.
//
// Pasa a mirar `radiografia_resumen`, que es literalmente lo que la alarma dice
// vigilar —«¿llegó el diagnóstico?»— y que HOY se llena en el mismo bloque y con
// la misma condición que `empresa_texto` (ver `cambios` en api/lead.js). O sea
// que el cambio no altera nada del comportamiento actual y sobrevive al
// rediseño. Se hace ahora y no después justamente por eso: cuando ya haya roto,
// el silencio se confunde con normalidad.
//
// LA CUARTA COMPROBACIÓN (19-08-2026). Estaba anunciada aquí desde el 12 y no
// existía: `consultar()` tenía la tabla fija en la URL y jamás miraba
// `sesiones_diagnostico`. Un comentario que promete vigilancia que no ocurre es
// peor que no tener el comentario, así que ahora está implementada.
//
// Con el contacto al final, alguien puede recorrer el diagnóstico entero y no
// dejar rastro en `diagnosticos`. Sin mirar las sesiones no se distingue «no
// entra nadie» de «entran y se caen antes de dar el teléfono», que son averías
// distintas y se arreglan distinto: la primera es de tráfico, la segunda es del
// producto. Las columnas reales que lo permiten (migración
// 20260812000016_sesiones_diagnostico.sql, escritas por api/sesion.js):
//   · paso_alcanzado — 1 sector · 2 canal · 3 hallazgo · 4 contacto dejado
//   · diagnostico_id — nulo mientras la sesión no se convierta en lead
//   · created_at / updated_at — el segundo lo toca un trigger en cada avance
//
// Y no guarda un solo dato personal, así que contar aquí no es mirar a nadie.

const DIAS_SILENCIO = Number(process.env.VIGILANCIA_DIAS || 3);
// Una hora de margen: un lead recién entrado todavía está conversando y es
// normal que aún no tenga diagnóstico.
const MARGEN_INCOMPLETA_MS = 60 * 60 * 1000;
// Cuántos leads hacen falta para que un cero signifique algo. Con menos que
// esto, que nadie haya conversado es perfectamente posible por azar.
const MUESTRA_MINIMA = Number(process.env.VIGILANCIA_MUESTRA || 6);

// El cron de Vercel manda `Authorization: Bearer <CRON_SECRET>`. Si el secreto
// está definido, se exige; si no, el endpoint queda abierto pero solo expone
// conteos, nunca datos de nadie.
function autorizado(req) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto) return true;
  return req.headers.authorization === 'Bearer ' + secreto;
}

// La tabla es un parámetro desde el 19-08-2026. Estaba fija en la URL, y esa
// era toda la razón por la que la cuarta comprobación no se podía escribir.
async function consultar(url, key, tabla, qs, extra) {
  const res = await fetch(url.replace(/\/$/, '') + '/rest/v1/' + tabla + '?' + qs, {
    headers: { apikey: key, Authorization: 'Bearer ' + key, ...(extra || {}) },
  });
  return res;
}

// Un conteo de sesiones, o el motivo por el que no se pudo contar. Nunca cero
// por defecto: un cero inventado aquí es una alarma que no suena.
async function contarSesiones(url, key, base, filtro) {
  const qs = 'select=id&' + base + (filtro ? '&' + filtro : '');
  const r = await consultar(url, key, 'sesiones_diagnostico', qs, {
    Prefer: 'count=exact',
    Range: '0-0',
  });
  if (r.status >= 400) {
    const detalle = await r.text().catch(() => '');
    console.error('[vigilancia_sesiones_no_responden]', r.status, detalle.slice(0, 200));
    return { error: 'HTTP ' + r.status };
  }
  const n = leerConteo(r.headers.get('content-range'));
  if (n === null) {
    console.error('[vigilancia_sesiones_conteo_ilegible]', r.headers.get('content-range'));
    return { error: 'conteo ilegible' };
  }
  return { n: n };
}

// LA LÍNEA DE WHATSAPP (26-10-2026). Si el agente está encendido, entraron
// mensajes de clientes en las últimas 24 horas y el agente no respondió
// ninguno, algo se rompió callado: el webhook, la clave de Anthropic, el token
// de Meta. Con el agente apagado o sin las tablas todavía no hay nada que
// vigilar, y no se dice nada.
// Cuenta como respuesta la del agente y la de Juan a mano (`juan`): lo que
// importa es que el cliente no haya recibido nada, no quién lo escribió.
// Solo cuenta como respuesta lo que salió (`error=is.null`): un envío que
// WhatsApp rechazó se guarda con su error y no es una respuesta. Y se dejan
// fuera las conversaciones del simulador (`sim-…`), que no son tráfico real:
// el filtro va por la conversación, con un join interno de PostgREST.
// Es una comprobación opcional: si falla, se registra y no tumba el informe.
async function lineaCallada(url, key, ahora) {
  try {
    const rCon = await consultar(url, key, 'wa_conexion', 'select=agente_encendido&unica=eq.true');
    if (rCon.status >= 400) return null;
    const con = await rCon.json().catch(() => []);
    if (!Array.isArray(con) || !con[0] || !con[0].agente_encendido) return null;

    const desde = encodeURIComponent(new Date(ahora - 86400000).toISOString());
    const contar = async (filtroAutor) => {
      const sinSimulador = 'select=id,wa_conversaciones!inner(telefono)&wa_conversaciones.telefono=not.like.sim-*';
      const r = await consultar(url, key, 'wa_mensajes', sinSimulador + '&' + filtroAutor + '&enviado_en=gte.' + desde, {
        Prefer: 'count=exact',
        Range: '0-0',
      });
      return r.status >= 400 ? null : leerConteo(r.headers.get('content-range'));
    };
    const clientes = await contar('autor=eq.cliente');
    const respuestas = await contar('autor=in.(agente,juan)&error=is.null');
    if (clientes > 0 && respuestas === 0) {
      return clientes + ' mensajes de clientes en WhatsApp en 24 horas y nadie respondió ninguno (ni el agente ni tú): revisa el webhook, la clave de Anthropic y el token de Meta';
    }
    return null;
  } catch (err) {
    console.error('[vigilancia_whatsapp_no_responde]', err && err.message);
    return null;
  }
}

module.exports = async (req, res) => {
  if (!autorizado(req)) {
    res.status(401).json({ error: 'no_autorizado' });
    return;
  }

  const url = process.env.CONSOLE_SUPABASE_URL;
  const key = process.env.CONSOLE_SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    console.error('[vigilancia_sin_config]');
    res.status(500).json({ estado: 'rojo', motivo: 'faltan credenciales de la Consola' });
    return;
  }

  const ahora = Date.now();
  const alarmas = [];
  let ultimo = null;
  let incompletas = 0;
  let total = null;
  let huboSilencio = false;
  let sesiones = null;
  let sesionesConHallazgo = null;
  let sesionesConContacto = null;
  let sesionesConvertidas = null;

  try {
    // 1 y 3 — el último lead, que además prueba que la tabla contesta.
    const rUlt = await consultar(url, key, 'diagnosticos', 'select=fecha,nombre&order=fecha.desc&limit=1');
    if (rUlt.status >= 400) {
      const detalle = await rUlt.text().catch(() => '');
      console.error('[vigilancia_tabla_no_responde]', rUlt.status, detalle.slice(0, 200));
      res.status(500).json({ estado: 'rojo', motivo: 'la tabla diagnosticos no responde (' + rUlt.status + ')' });
      return;
    }
    const filas = await rUlt.json();
    ultimo = Array.isArray(filas) && filas[0] ? filas[0].fecha : null;

    const diasSilencio = ultimo
      ? Math.floor((ahora - Date.parse(ultimo)) / 86400000)
      : null;
    if (ultimo === null) {
      huboSilencio = true;
      alarmas.push('no hay ni un solo lead en la tabla');
    } else if (diasSilencio >= DIAS_SILENCIO) {
      huboSilencio = true;
      alarmas.push(diasSilencio + ' días sin un solo lead (umbral: ' + DIAS_SILENCIO + ')');
    }

    // 2 — de los leads ya pasados de tiempo, ¿alguno llegó a completarse?
    //
    // Se miran los dos números sobre la MISMA población (leads del agente con
    // más de una hora de vida) para que la comparación signifique algo.
    const corte = new Date(ahora - MARGEN_INCOMPLETA_MS).toISOString();
    const base = 'origen=eq.agente-ia&fecha=lt.' + encodeURIComponent(corte);

    const rMaduros = await consultar(url, key, 'diagnosticos', 'select=id&' + base, {
      Prefer: 'count=exact',
      Range: '0-0',
    });
    const maduros = leerConteo(rMaduros.headers.get('content-range'));

    const rComp = await consultar(url, key, 'diagnosticos', 'select=id&radiografia_resumen=not.is.null&' + base, {
      Prefer: 'count=exact',
      Range: '0-0',
    });
    const completados = leerConteo(rComp.headers.get('content-range'));
    incompletas =
      maduros !== null && completados !== null ? maduros - completados : null;

    if (maduros !== null && completados === 0 && maduros >= MUESTRA_MINIMA) {
      alarmas.push(
        `ninguno de los últimos ${maduros} leads recibió su radiografía: el completado de api/lead.js puede estar fallando`
      );
    }

    const rTot = await consultar(url, key, 'diagnosticos', 'select=id', { Prefer: 'count=exact', Range: '0-0' });
    total = leerConteo(rTot.headers.get('content-range'));

    // 4 — LA PUERTA. Quién empieza el diagnóstico y quién llega a dar el teléfono.
    //
    // «Madura» aquí es `updated_at` con más de una hora: si la fila se movió
    // hace diez minutos, esa persona sigue adentro y contarla como abandono
    // sería inventarse una avería. Y se mira SOLO la ventana de los últimos
    // DIAS_SILENCIO días, a propósito: una alarma de «cero» calculada sobre
    // todo el histórico deja de poder sonar en cuanto alguien convierte una
    // sola vez, y una alarma que no puede sonar ocupa el sitio de la que sí.
    const ventana = new Date(ahora - DIAS_SILENCIO * 86400000).toISOString();
    const baseSesiones =
      'updated_at=lt.' +
      encodeURIComponent(corte) +
      '&created_at=gte.' +
      encodeURIComponent(ventana);

    const cSesiones = await contarSesiones(url, key, baseSesiones, null);
    const cHallazgo = await contarSesiones(url, key, baseSesiones, 'paso_alcanzado=gte.3');
    const cContacto = await contarSesiones(url, key, baseSesiones, 'paso_alcanzado=eq.4');
    const cConvertidas = await contarSesiones(url, key, baseSesiones, 'diagnostico_id=not.is.null');

    const falloSesiones = [cSesiones, cHallazgo, cContacto, cConvertidas].find(
      (c) => c.error
    );
    if (falloSesiones) {
      // A diferencia de la comprobación 3, esto NO corta con un 500 inmediato:
      // las sesiones se miran al final y volver aquí tiraría a la basura todo lo
      // que ya se averiguó de `diagnosticos`. Entra como alarma, que igual acaba
      // en 500 pero con el informe entero. Lo que no hace es callarse: si la
      // migración 20260812000016 no está aplicada, esto lo dice todos los días.
      alarmas.push(
        'sesiones_diagnostico no se pudo consultar (' +
          falloSesiones.error +
          '): revisa que la migración 20260812000016 esté aplicada y que la clave de servicio la alcance'
      );
    } else {
      sesiones = cSesiones.n;
      sesionesConHallazgo = cHallazgo.n;
      sesionesConContacto = cContacto.n;
      sesionesConvertidas = cConvertidas.n;

      // LA AVERÍA DEL PRODUCTO: entra gente, recorre pasos, y ninguna llega al 4.
      if (sesiones >= MUESTRA_MINIMA && sesionesConContacto === 0) {
        alarmas.push(
          `${sesiones} sesiones de diagnóstico en ${DIAS_SILENCIO} días y ninguna llegó a dejar el contacto ` +
            `(${sesionesConHallazgo} sí recibieron su hallazgo): no es que no entre nadie, es que se caen antes del paso 4`
        );
      }

      // LA AVERÍA DEL ENLACE: sí dejan el contacto, pero la sesión no queda
      // pegada a su lead. Es el `diagnostico_id` del PATCH de api/sesion.js.
      if (sesionesConContacto >= MUESTRA_MINIMA && sesionesConvertidas === 0) {
        alarmas.push(
          `${sesionesConContacto} sesiones llegaron al paso 4 y ninguna quedó pegada a un diagnóstico: ` +
            'el enlace sesión→lead dejó de escribirse'
        );
      }

      // Y la distinción por la que existe todo esto: cuando hay silencio de
      // leads, decir si es que no llega nadie o si llegan y se caen.
      if (huboSilencio) {
        alarmas.push(
          sesiones > 0
            ? `en esa misma ventana ${sesiones} sesiones sí empezaron el diagnóstico: el silencio no es de tráfico, se caen antes de dar el teléfono`
            : 'y tampoco hubo una sola sesión de diagnóstico: el silencio es de tráfico, no del formulario'
        );
      }
    }

    const linea = await lineaCallada(url, key, ahora);
    if (linea) alarmas.push(linea);

    const informe = {
      estado: alarmas.length ? 'rojo' : 'verde',
      ultimoLead: ultimo,
      diasSilencio: diasSilencio,
      // `incompletas` se informa pero NO dispara nada por sí sola: con la
      // puerta es normal. Lo que dispara es que `completados` sea cero con
      // muestra suficiente.
      completados: completados,
      incompletas: incompletas,
      total: total,
      // El embudo de la puerta, sobre la ventana de DIAS_SILENCIO días y solo
      // con sesiones que llevan más de una hora quietas.
      ventanaSesionesDias: DIAS_SILENCIO,
      sesiones: sesiones,
      sesionesConHallazgo: sesionesConHallazgo,
      sesionesConContacto: sesionesConContacto,
      sesionesConvertidas: sesionesConvertidas,
      alarmas: alarmas,
    };

    if (alarmas.length) {
      console.error('[vigilancia_alarma]', JSON.stringify(informe));
      res.status(500).json(informe);
      return;
    }
    console.log('[vigilancia_verde]', JSON.stringify(informe));
    res.status(200).json(informe);
  } catch (err) {
    console.error('[vigilancia_error]', err && err.message);
    res.status(500).json({ estado: 'rojo', motivo: 'la comprobación no pudo completarse' });
  }
};

// PostgREST devuelve el total en content-range: "0-0/42".
function leerConteo(rango) {
  if (typeof rango !== 'string') return null;
  const n = Number(rango.split('/')[1]);
  return Number.isFinite(n) ? n : null;
}
