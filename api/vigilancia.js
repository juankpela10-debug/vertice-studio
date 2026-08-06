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
//   2. INCOMPLETAS   — leads que entraron por la puerta y nunca recibieron su
//                      diagnóstico. Si esto sube, el segundo momento de
//                      api/lead.js está fallando aunque el contacto sí llegue.
//   3. ALCANCE       — que la tabla conteste. Si las credenciales caducan o el
//                      proyecto de Supabase cambia, eso también es una alarma.

const DIAS_SILENCIO = Number(process.env.VIGILANCIA_DIAS || 3);
// Una hora de margen: un lead recién entrado todavía está conversando y es
// normal que aún no tenga diagnóstico.
const MARGEN_INCOMPLETA_MS = 60 * 60 * 1000;
const MAX_INCOMPLETAS = Number(process.env.VIGILANCIA_MAX_INCOMPLETAS || 3);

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

    // 2 — leads con contacto pero sin diagnóstico, ya pasados de tiempo.
    const corte = new Date(ahora - MARGEN_INCOMPLETA_MS).toISOString();
    const rInc = await consultar(
      url,
      key,
      'select=id&empresa_texto=is.null&origen=eq.agente-ia&fecha=lt.' + encodeURIComponent(corte),
      { Prefer: 'count=exact', Range: '0-0' }
    );
    incompletas = leerConteo(rInc.headers.get('content-range'));
    if (incompletas !== null && incompletas > MAX_INCOMPLETAS) {
      alarmas.push(
        incompletas + ' leads entraron sin recibir su diagnóstico: el completado de api/lead.js puede estar fallando'
      );
    }

    const rTot = await consultar(url, key, 'select=id', { Prefer: 'count=exact', Range: '0-0' });
    total = leerConteo(rTot.headers.get('content-range'));

    const informe = {
      estado: alarmas.length ? 'rojo' : 'verde',
      ultimoLead: ultimo,
      diasSilencio: diasSilencio,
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
