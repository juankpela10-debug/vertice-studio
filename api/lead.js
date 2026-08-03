// Recibe un lead del sitio y lo reenvía a Google Sheets del lado del servidor.
// Server-side no tiene CORS, así que podemos leer la respuesta real y confirmar
// entrega — a diferencia del fetch no-cors del navegador, que fallaba en silencio.

const SHEET_URL =
  process.env.LEAD_SHEET_URL ||
  'https://script.google.com/macros/s/AKfycbwvTAX1zt1VVCdcNddOqY0v2tWwO7AQ4Mu5NEexQNEA6KTwVEqFWuIKvkQxFfChCWOXLg/exec';

const ALLOWED_ORIGINS = [
  'https://verticestudioweb.com',
  'https://www.verticestudioweb.com',
  'https://vertice-studio-mu.vercel.app',
  'https://vertice-studio-jpelaezcolibris-projects.vercel.app',
];
const ALLOWED_ORIGIN_PATTERNS = [
  /^https:\/\/vertice-studio-[a-z0-9]+-jpelaezcolibris-projects\.vercel\.app$/,
  /^http:\/\/localhost(:\d+)?$/,
  /^http:\/\/127\.0\.0\.1(:\d+)?$/,
];
const MAX_FIELD = 2000;

const RL_WINDOW_MS = 60_000;
const RL_MAX_PER_WINDOW = 5;
const rlHits = new Map();

function rateLimitOk(req) {
  const ip =
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';
  const now = Date.now();
  if (rlHits.size > 5000) rlHits.clear();
  const rec = rlHits.get(ip) || { count: 0, start: now };
  if (now - rec.start > RL_WINDOW_MS) {
    rec.count = 0;
    rec.start = now;
  }
  rec.count += 1;
  rlHits.set(ip, rec);
  return rec.count <= RL_MAX_PER_WINDOW;
}

function corsCheck(req) {
  const raw = req.headers.origin || req.headers.referer || '';
  if (!raw) return false;
  let origin;
  try {
    origin = new URL(raw).origin;
  } catch {
    return false;
  }
  return (
    ALLOWED_ORIGINS.includes(origin) ||
    ALLOWED_ORIGIN_PATTERNS.some((p) => p.test(origin))
  );
}

function clean(v) {
  return typeof v === 'string' ? v.slice(0, MAX_FIELD) : '';
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }
  if (!corsCheck(req)) {
    res.status(403).json({ error: 'forbidden' });
    return;
  }
  if (!rateLimitOk(req)) {
    res.status(429).json({ error: 'rate_limited' });
    return;
  }

  const b = req.body || {};
  const nombre = clean(b.nombre).trim();
  const telefono = clean(b.telefono).trim();
  if (!nombre || !telefono) {
    res.status(400).json({ error: 'missing_fields' });
    return;
  }

  const payload = {
    fecha: clean(b.fecha) || new Date().toISOString(),
    nombre,
    telefono,
    email: clean(b.email),
    negocio: clean(b.negocio),
    tipo: clean(b.tipo),
    presupuesto: clean(b.presupuesto),
    descripcion: clean(b.descripcion),
    origen: clean(b.origen) || 'desconocido',
  };

  // Secreto compartido con el Apps Script: si LEAD_SHEET_SECRET está definido
  // en Vercel, viaja en el payload y el script debe validarlo antes de escribir.
  // (Ver directivas/AGENT_VALIDATION.md para el cambio del lado de Apps Script.)
  if (process.env.LEAD_SHEET_SECRET) {
    payload.secret = process.env.LEAD_SHEET_SECRET;
  }

  // Funnel visibility — visible en los logs de la función en Vercel.
  console.log('[lead_capturado]', JSON.stringify({ origen: payload.origen, negocio: payload.negocio }));

  // Dual-write a la Consola Vértice (Supabase): la fuente de verdad operativa.
  // Sheets se mantiene como respaldo — si Supabase falla, el lead no se pierde.
  const consolePromise = forwardToConsole(b, payload);

  try {
    const sheetRes = await fetch(SHEET_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const consoleSaved = await consolePromise;
    if (sheetRes.status >= 400 && !consoleSaved) {
      // No pudimos guardar en ningún destino — respondemos "degraded" para que
      // el navegador igual muestre el WhatsApp de respaldo, pero sin mentir.
      console.error('[lead_sheet_error]', sheetRes.status);
      res.status(200).json({ ok: false, saved: false, consola: false });
      return;
    }
    // `consola` va aparte de `saved` a propósito: antes, un lead guardado en
    // Sheets pero perdido para la Consola se reportaba como éxito total. El
    // tubo de entrada del negocio no puede fallar en silencio.
    if (!consoleSaved) console.error('[lead_console_no_guardado]');
    res.status(200).json({ ok: true, saved: true, consola: consoleSaved });
  } catch (err) {
    console.error('[lead_forward_error]', err && err.message);
    const consoleSaved = await consolePromise;
    res.status(200).json({ ok: consoleSaved, saved: consoleSaved, consola: consoleSaved });
  }
};

// Extrae la hipótesis del resumen de radiografía ("... || Hipótesis: xxx || ...").
function parseHipotesis(resumen) {
  if (typeof resumen !== 'string') return null;
  const match = resumen.split(' || ').find((s) => s.startsWith('Hipótesis: '));
  const value = match ? match.slice('Hipótesis: '.length).trim() : '';
  return value || null;
}

// El contexto validado por api/chat.js llega del cliente, así que se vuelve a
// limpiar aquí: nunca se confía en lo que manda el navegador.
function sanitizarEntendido(v) {
  if (!v || typeof v !== 'object') return null;
  const campo = (x) => (typeof x === 'string' ? x.trim().slice(0, 400) : '');
  const empresa = campo(v.empresa);
  const problema = campo(v.problema);
  const impacto = campo(v.impacto);
  if (!empresa || !problema || !impacto) return null;
  return { empresa, problema, impacto, hipotesis: campo(v.hipotesis) };
}

// Inserta el diagnóstico en la tabla `diagnosticos` de la Consola (Supabase
// REST, service role — bypassa RLS). Nunca lanza: el respaldo es Sheets.
async function forwardToConsole(body, payload) {
  const url = process.env.CONSOLE_SUPABASE_URL;
  const key = process.env.CONSOLE_SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    // Antes esto devolvía false en silencio, y era la causa más probable de que
    // la Consola no reciba nada: el lead se guardaba en Sheets, el usuario veía
    // éxito, y nadie se enteraba de que el buzón quedó vacío.
    console.error('[lead_console_sin_config]', JSON.stringify({
      url: Boolean(url),
      key: Boolean(key),
    }));
    return false;
  }

  // La radiografía viaja dentro de `descripcion` como
  // "RADIOGRAFIA — ... || Hipótesis: ... ||| CHAT: <transcripción>".
  const desc = payload.descripcion || '';

  // La Consola debe recibir trabajo preparado, no solo datos de formulario.
  // `entendido` llega validado por api/chat.js (empresa, problema, impacto,
  // hipótesis) y se compone en el formato que parseHipotesis() ya sabe leer.
  //
  // Se lee del cuerpo crudo, no del payload: el payload va también a Sheets, y
  // el Apps Script espera campos planos. Este objeto es solo para la Consola.
  const e = sanitizarEntendido(body && body.entendido);
  const resumenContexto = e
    ? [
        'RADIOGRAFIA — Negocio: ' + (e.empresa || ''),
        'Hipótesis: ' + (e.hipotesis || ''),
        'Problema: ' + (e.problema || ''),
        'Impacto: ' + (e.impacto || ''),
      ].join(' || ')
    : null;

  const resumen = resumenContexto
    || (desc.includes('RADIOGRAFIA') ? desc.split(' ||| CHAT: ')[0] : null);
  // `fecha` del frontend llega en formato locale (es-CO), no ISO: solo se envía
  // si parsea como fecha válida; si no, Postgres pone now() por default.
  const fechaMs = Date.parse(payload.fecha);
  try {
    const insertRes = await fetch(url.replace(/\/$/, '') + '/rest/v1/diagnosticos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: key,
        Authorization: 'Bearer ' + key,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        ...(Number.isFinite(fechaMs) ? { fecha: new Date(fechaMs).toISOString() } : {}),
        nombre: payload.nombre,
        telefono: payload.telefono,
        email: payload.email || null,
        empresa_texto: payload.negocio || null,
        tipo: payload.tipo || null,
        presupuesto: payload.presupuesto || null,
        descripcion: payload.descripcion || null,
        radiografia_resumen: resumen || null,
        hipotesis: parseHipotesis(resumen),
        origen: payload.origen,
      }),
    });
    if (insertRes.status >= 400) {
      // El cuerpo dice QUÉ falla (clave inválida, tabla ausente, columna
      // desconocida). Solo el código de estado no alcanzaba para diagnosticar.
      //
      // Se registra también el HOST de destino y la longitud de la clave: son
      // las dos incógnitas que no se pueden leer desde fuera porque las
      // variables están cifradas en Vercel. El host no es secreto (viaja en el
      // bundle del cliente); de la clave solo se registra su longitud, nunca su
      // contenido — una clave JWT ronda los 200+ caracteres.
      const detalle = await insertRes.text().catch(() => '');
      let host = '(ilegible)';
      try { host = new URL(url).host; } catch {}
      console.error('[lead_console_error]', JSON.stringify({
        status: insertRes.status,
        host: host,
        largoClave: key.length,
        detalle: detalle.slice(0, 300),
      }));
      return false;
    }
    console.log('[lead_console_saved]');
    return true;
  } catch (err) {
    console.error('[lead_console_error]', err && err.message);
    return false;
  }
}
