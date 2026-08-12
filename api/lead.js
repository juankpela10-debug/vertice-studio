// Recibe un lead del sitio y lo reenvía a Google Sheets del lado del servidor.
// Server-side no tiene CORS, así que podemos leer la respuesta real y confirmar
// entrega — a diferencia del fetch no-cors del navegador, que fallaba en silencio.
//
// DOS MOMENTOS, UNA SOLA FILA (ver directivas/PUERTA_DE_ENTRADA.md):
//   1. La puerta   — nombre y teléfono, antes de conversar. Inserta y devuelve
//                    el id de la fila junto con su firma.
//   2. Completar   — cuando el agente ya entendió el negocio, la misma fila se
//                    actualiza con empresa, problema, impacto e hipótesis.
// El segundo momento llega con `{ id, firma }`; sin los dos, no se toca nada.

const crypto = require('crypto');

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

// LA DESCRIPCIÓN TIENE SU PROPIO TECHO, y mucho más alto que el resto.
//
// Con el diagnóstico de toques cabía de sobra en 2000: tres turnos fabricados a
// mano. Con el diagnóstico conversado son hasta seis respuestas escritas por el
// visitante, y `MAX_FIELD` cortaba por el FINAL — justo donde viven el impacto,
// el ticket y el volumen, que son tres de las seis señales de PRICING §3.1. El
// expediente habría seguido escalando por falta de señales que sí se
// preguntaron, y el motivo no se habría visto en ningún sitio.
//
// 8000 caberá siempre: la columna es `text` en Postgres (sin límite) y son unos
// 2000 tokens de entrada para el Opus que arma el expediente, ruido al lado de
// los 8000 de salida que ese modelo ya gasta. Los demás campos —nombre,
// teléfono, correo— siguen con `MAX_FIELD`: ahí un texto largo es un ataque, no
// un diagnóstico.
const MAX_DESCRIPCION = 8000;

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

/** La transcripción completa. Ver `MAX_DESCRIPCION`: se corta por el final. */
function limpiarDescripcion(v) {
  return typeof v === 'string' ? v.slice(0, MAX_DESCRIPCION) : '';
}

// ── La firma del id ─────────────────────────────────────────────────────────
//
// El id de la fila viaja al navegador para poder completarla después. Sin firma
// sería una capacidad al portador: quien lo conozca escribe en ese registro. Un
// UUID no se adivina, pero sí se filtra — en un log, en una captura, en el
// historial de una herramienta de red.
//
// Con la firma, el navegador no puede fabricar credenciales para un id ajeno:
// el secreto nunca sale de aquí.
function firmarId(id) {
  const secreto = process.env.LEAD_FIRMA_SECRET;
  if (!secreto) return null;
  return crypto.createHmac('sha256', secreto).update(String(id)).digest('hex');
}

// Comparación en tiempo constante: comparar firmas con `===` filtra por el
// tiempo de respuesta cuántos caracteres iniciales acertó quien lo intenta.
function firmaValida(id, firma) {
  if (typeof firma !== 'string' || !firma) return false;
  const esperada = firmarId(id);
  if (!esperada) return false;
  const a = Buffer.from(esperada, 'utf8');
  const bfr = Buffer.from(firma, 'utf8');
  if (a.length !== bfr.length) return false;
  return crypto.timingSafeEqual(a, bfr);
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

  // SEGUNDO MOMENTO — completar la fila que ya existe. Se decide por la forma
  // del cuerpo, no por un campo `modo` que el cliente podría omitir por error:
  // si vienen id y firma, esto es una actualización y nunca una inserción.
  if (b.id || b.firma) {
    await completarLead(b, res);
    return;
  }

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
    descripcion: limpiarDescripcion(b.descripcion),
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
    const consola = await consolePromise;
    const consoleSaved = consola.guardado;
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
    res.status(200).json({ ok: true, saved: true, consola: consoleSaved, ...credencial(consola.id) });
  } catch (err) {
    console.error('[lead_forward_error]', err && err.message);
    const consola = await consolePromise;
    res.status(200).json({
      ok: consola.guardado,
      saved: consola.guardado,
      consola: consola.guardado,
      ...credencial(consola.id),
    });
  }
};

// Lo que el navegador necesita para volver a tocar SU fila, y nada más.
// Sin secreto configurado no se entrega credencial: el lead ya está guardado
// (que es lo que no se puede perder) pero la fila no se podrá completar, y eso
// tiene que verse en los logs y no descubrirse semanas después en la Consola.
function credencial(id) {
  if (!id) return {};
  const firma = firmarId(id);
  if (!firma) {
    console.error('[lead_firma_sin_config]', 'falta LEAD_FIRMA_SECRET: la fila no se podrá completar');
    return {};
  }
  return { id, firma };
}

// ── SEGUNDO MOMENTO — completar la fila con el diagnóstico ──────────────────
//
// Nunca inserta. Si algo no cuadra —id con mala forma, firma inválida, contexto
// insuficiente— responde y no toca la base. La fila del contacto ya está a
// salvo desde la puerta; esto solo puede mejorarla.
async function completarLead(b, res) {
  const id = clean(b.id).trim();
  if (!UUID_RE.test(id)) {
    res.status(400).json({ ok: false, error: 'id_invalido' });
    return;
  }
  if (!firmaValida(id, b.firma)) {
    console.error('[lead_completar_firma_invalida]');
    res.status(403).json({ ok: false, error: 'firma_invalida' });
    return;
  }

  const e = sanitizarEntendido(b.entendido);
  const descripcion = limpiarDescripcion(b.descripcion);
  if (!e && !descripcion) {
    res.status(400).json({ ok: false, error: 'nada_que_completar' });
    return;
  }

  const url = process.env.CONSOLE_SUPABASE_URL;
  const key = process.env.CONSOLE_SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    console.error('[lead_completar_sin_config]');
    res.status(200).json({ ok: false, completado: false });
    return;
  }

  const resumen = e
    ? [
        'RADIOGRAFIA — Negocio: ' + (e.empresa || ''),
        'Hipótesis: ' + (e.hipotesis || ''),
        'Problema: ' + (e.problema || ''),
        'Impacto: ' + (e.impacto || ''),
      ].join(' || ')
    : null;

  // Solo se escriben los campos que traen contenido: completar no puede vaciar
  // lo que ya había. Es la diferencia entre mejorar una fila y pisarla.
  const cambios = {};
  if (e) {
    cambios.empresa_texto = e.empresa;
    cambios.tipo = e.problema;
    cambios.radiografia_resumen = resumen;
    cambios.hipotesis = e.hipotesis || parseHipotesis(resumen);
  }
  if (descripcion) cambios.descripcion = descripcion;

  try {
    const patchRes = await fetch(
      url.replace(/\/$/, '') + '/rest/v1/diagnosticos?id=eq.' + encodeURIComponent(id),
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          apikey: key,
          Authorization: 'Bearer ' + key,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(cambios),
      }
    );
    if (patchRes.status >= 400) {
      const detalle = await patchRes.text().catch(() => '');
      console.error('[lead_completar_error]', JSON.stringify({
        status: patchRes.status,
        detalle: detalle.slice(0, 300),
      }));
      res.status(200).json({ ok: false, completado: false });
      return;
    }
    console.log('[lead_completado]', JSON.stringify({ conContexto: Boolean(e) }));
    // Ahora sí: la fila ya trae empresa, problema, hipótesis y transcripción.
    // Solo con contexto —`e`—, nunca con una descripción suelta: sin la
    // radiografía escrita, el expediente saldría hablando de nada y habría
    // costado una llamada a Opus para decirlo.
    if (e) await avisarConsola(id);
    res.status(200).json({ ok: true, completado: true });
  } catch (err) {
    console.error('[lead_completar_error]', err && err.message);
    res.status(200).json({ ok: false, completado: false });
  }
}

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
//
// Devuelve el ID de la fila creada, o null si no se pudo guardar. Antes
// devolvía un booleano; ahora hace falta el id porque la fila nace incompleta
// —en la puerta solo hay nombre y teléfono— y se completa más tarde.
// ── El aviso a la Consola ───────────────────────────────────────────────────
//
// Hasta hoy la radiografía caía en `diagnosticos` y ahí se quedaba: nadie se
// enteraba, y el expediente no se preparaba hasta que alguien abría la pantalla
// y pulsaba un botón. Las ocho que había llevaban entre 4 y 26 días esperando,
// contra la promesa pública de entregar en menos de 24 horas.
//
// Con esto, la llegada dispara el trabajo: la Consola recibe al cliente en el
// CRM, prepara el expediente con Opus y manda un Telegram. Nada se le envía al
// cliente — preparar no es publicar, y la propuesta no sale de la Consola hasta
// que un humano la apruebe.
//
// CUÁNDO SE LLAMA, que es donde estuvo el error del primer día: desde
// `completarLead` y no desde `forwardToConsole`. El embudo tiene dos momentos y
// solo el segundo trae la radiografía; avisar en el primero producía
// expedientes sobre una fila con nombre, teléfono y ningún contexto.
//
// SÍ SE ESPERA LA RESPUESTA, y es deliberado. La Consola contesta 202 en
// milisegundos y hace el trabajo lento después de responder, así que esperar no
// cuesta nada. Lo contrario sí costaría: en una función serverless, una promesa
// que nadie espera se muere cuando la función responde, y el aviso podría no
// salir nunca. Por eso hay un tope de 3 segundos y no un fuego a discreción.
//
// NUNCA LANZA. Se llama desde dentro del `try` de forwardToConsole: si esto
// lanzara, el catch de fuera devolvería `guardado: false` y estaría mintiendo
// —el lead ya está guardado— y el navegador vería un error que no ocurrió.
async function avisarConsola(id) {
  const url = process.env.CONSOLA_ENTRANTE_URL;
  const secreto = process.env.CONSOLA_ENTRANTE_SECRET;
  if (!url || !secreto) {
    console.error('[aviso_consola_sin_config]', JSON.stringify({
      url: Boolean(url),
      secreto: Boolean(secreto),
    }));
    return;
  }

  const ts = Date.now();
  // El sello va DENTRO de la firma: sin eso, una firma capturada serviría para
  // siempre reenviándola con una marca de tiempo nueva.
  const firma = crypto.createHmac('sha256', secreto).update(id + '.' + ts).digest('hex');

  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), 3000);
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: id, ts: ts, firma: firma }),
      signal: corte.signal,
    });
    if (!r.ok) {
      console.error('[aviso_consola_error]', JSON.stringify({ status: r.status }));
    }
  } catch (err) {
    // Incluye el corte por tiempo. La Consola caída o lenta no puede costar un
    // lead: aquí solo se anota y se sigue.
    console.error('[aviso_consola_error]', err && err.message);
  } finally {
    clearTimeout(reloj);
  }
}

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
    return { guardado: false, id: null };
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
        // `representation` y no `minimal`: hace falta el id de vuelta para poder
        // completar esta misma fila cuando el agente entienda el negocio.
        Prefer: 'return=representation',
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
      return { guardado: false, id: null };
    }
    // Supabase devuelve un array con la fila creada. Si por lo que sea no llega
    // el id, la fila SÍ se guardó: se registra el éxito sin credencial, porque
    // el lead está a salvo aunque después no se pueda completar.
    const filas = await insertRes.json().catch(() => null);
    const id = Array.isArray(filas) && filas[0] && filas[0].id ? String(filas[0].id) : null;
    console.log('[lead_console_saved]', JSON.stringify({ conId: Boolean(id) }));
    // Aquí NO se avisa a la Consola, y es el arreglo del 11-08-2026. Este es el
    // primer momento: la fila acaba de nacer con nombre y teléfono y nada más.
    // Avisar aquí hacía que Opus escribiera un expediente sobre un negocio del
    // que no se sabía nada — literalmente "Daniel dejó sus datos pero no quedó
    // registro de lo que contó". El aviso vive en `completarLead`, que es donde
    // la radiografía ya está escrita.
    return { guardado: true, id: id };
  } catch (err) {
    console.error('[lead_console_error]', err && err.message);
    return { guardado: false, id: null };
  }
}
