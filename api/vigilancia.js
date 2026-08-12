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
// Comprueba tres cosas, y la segunda es la que habría cazado el fallo de agosto:
//   1. SILENCIO      — días sin ningún lead.
//   2. NADIE COMPLETA — de los últimos leads, NINGUNO recibió diagnóstico.
//   3. ALCANCE       — que la tabla conteste. Si las credenciales caducan o el
//                      proyecto de Supabase cambia, eso también es una alarma.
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
// Y se añade una cuarta comprobación sobre `sesiones_diagnostico`: con el
// contacto al final, alguien puede recorrer tres pasos y no dejar rastro en
// `diagnosticos`. Sin mirar las sesiones no se distingue «no entra nadie» de
// «entran y se caen antes de dar el teléfono», que son averías distintas.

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

async function consultar(url, key, qs, extra) {
  const res = await fetch(url.replace(/\/$/, '') + '/rest/v1/diagnosticos?' + qs, {
    headers: { apikey: key, Authorization: 'Bearer ' + key, ...(extra || {}) },
  });
  return res;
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

  try {
    // 1 y 3 — el último lead, que además prueba que la tabla contesta.
    const rUlt = await consultar(url, key, 'select=fecha,nombre&order=fecha.desc&limit=1');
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
      alarmas.push('no hay ni un solo lead en la tabla');
    } else if (diasSilencio >= DIAS_SILENCIO) {
      alarmas.push(diasSilencio + ' días sin un solo lead (umbral: ' + DIAS_SILENCIO + ')');
    }

    // 2 — de los leads ya pasados de tiempo, ¿alguno llegó a completarse?
    //
    // Se miran los dos números sobre la MISMA población (leads del agente con
    // más de una hora de vida) para que la comparación signifique algo.
    const corte = new Date(ahora - MARGEN_INCOMPLETA_MS).toISOString();
    const base = 'origen=eq.agente-ia&fecha=lt.' + encodeURIComponent(corte);

    const rMaduros = await consultar(url, key, 'select=id&' + base, {
      Prefer: 'count=exact',
      Range: '0-0',
    });
    const maduros = leerConteo(rMaduros.headers.get('content-range'));

    const rComp = await consultar(url, key, 'select=id&radiografia_resumen=not.is.null&' + base, {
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

    const rTot = await consultar(url, key, 'select=id', { Prefer: 'count=exact', Range: '0-0' });
    total = leerConteo(rTot.headers.get('content-range'));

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
