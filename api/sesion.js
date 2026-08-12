// SESIÓN DEL DIAGNÓSTICO — el escalón que hoy no deja rastro.
//
// El rediseño invierte el orden: el visitante cuenta su negocio, recibe un
// hallazgo cierto, y SOLO ENTONCES se le pide el contacto. «Dar antes de pedir».
//
// (12-08-2026: los cuatro toques duraron un día. Ahora conversa y escribe; el
// sector ya no se elige de una lista, lo clasifica el agente. Ver SECTORES.)
//
// Eso abre un agujero de medición. Hoy la fila de `diagnosticos` nace al cruzar
// la puerta —en el primer segundo— y por eso se puede contar quién empezó y no
// terminó. Con el contacto al final, los tres primeros pasos dejarían de
// existir: no se sabría si nadie entra o si entran y se caen antes de dar el
// teléfono, que son averías distintas y se arreglan distinto.
//
// Este endpoint escribe en `sesiones_diagnostico`, que NO GUARDA NINGÚN DATO
// PERSONAL: ni nombre, ni teléfono, ni correo, ni IP. Solo por dónde iba
// alguien cuando se fue. Es medición fuera del alcance de habeas data por
// construcción, no por promesa — y por eso no aparece en /privacidad como dato
// del titular.
//
// NO REEMPLAZA A api/lead.js. Cuando la sesión llega al paso 4, `lead.js` sigue
// creando la fila de `diagnosticos` exactamente igual que hoy, y aquí solo se
// anota a cuál se convirtió. El tubo que ya funciona no se toca.

const ALLOWED_ORIGINS = [
  'https://verticestudioweb.com',
  'https://www.verticestudioweb.com',
  'https://vertice-studio.vercel.app',
  'https://vertice-studio-jpelaezcolibris-projects.vercel.app',
];
const ALLOWED_ORIGIN_PATTERNS = [
  /^https:\/\/vertice-studio-[a-z0-9]+-jpelaezcolibris-projects\.vercel\.app$/,
  /^http:\/\/localhost:\d+$/,
  /^http:\/\/127\.0\.0\.1:\d+$/,
];

// Más holgado que el de lead.js (5/min) porque una sola sesión legítima llama
// hasta cuatro veces, una por paso. Sigue siendo un techo: nadie recorre
// cuarenta pasos en un minuto.
const RL_WINDOW_MS = 60_000;
const RL_MAX_PER_WINDOW = 20;
const visitas = new Map();

function rateLimitOk(req) {
  const ip =
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'desconocida';
  const ahora = Date.now();
  const previas = (visitas.get(ip) || []).filter((t) => ahora - t < RL_WINDOW_MS);
  previas.push(ahora);
  visitas.set(ip, previas);
  // La memoria de una función serverless es efímera, pero no infinita dentro de
  // una misma instancia: se limpia lo viejo para no acumular IPs para siempre.
  if (visitas.size > 5000) {
    for (const [k, v] of visitas) if (!v.some((t) => ahora - t < RL_WINDOW_MS)) visitas.delete(k);
  }
  return previas.length <= RL_MAX_PER_WINDOW;
}

function corsCheck(req) {
  const origen = req.headers.origin;
  if (!origen) return true; // misma página, sin cabecera Origin
  return (
    ALLOWED_ORIGINS.includes(origen) ||
    ALLOWED_ORIGIN_PATTERNS.some((re) => re.test(origen))
  );
}

const crypto = require('crypto');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Misma firma y mismo secreto que api/lead.js: el id viaja al navegador y sin
// firma sería una capacidad al portador — bastaría conocerlo para escribir en
// esa fila. Aquí el daño sería solo ensuciar la medición, pero una medición
// ensuciada es peor que no medir: se toman decisiones con ella.
function firmarId(id) {
  const secreto = process.env.LEAD_FIRMA_SECRET;
  if (!secreto) return null;
  return crypto.createHmac('sha256', secreto).update(String(id)).digest('hex');
}

function firmaValida(id, firma) {
  const esperada = firmarId(id);
  if (!esperada || typeof firma !== 'string' || firma.length !== esperada.length) return false;
  return crypto.timingSafeEqual(Buffer.from(esperada), Buffer.from(firma));
}

/** Texto corto y sin sorpresas. Ni el sector ni el canal son campo libre. */
function corto(v, max) {
  if (typeof v !== 'string') return null;
  const t = v.trim().slice(0, max || 60);
  return t || null;
}

/* ── EL SECTOR: VOCABULARIO CERRADO ──────────────────────────────────────────
   Con el diagnóstico conversado ya nadie elige su sector de una lista: lo
   cuenta con sus palabras. Guardar aquí ESE texto rompería en una línea la
   promesa que este archivo hace por escrito y que la tabla repite en su
   comentario — «sin datos personales a propósito». «Salud» no es un dato
   personal; «Consultorio del Dr. Pérez» sí, y llegaría crudo.

   Así que se guarda la CLASIFICACIÓN, no el relato. El agente la emite dentro
   del marcador [CONTEXTO] (ver api/chat.js), y aquí se comprueba contra esta
   lista antes de escribir: lo que no esté, cae en `otro`. Nunca se guarda una
   palabra que no esté abajo.

   ESTA LISTA ES LA FUENTE. `api/chat.js` la repite dentro del prompt porque el
   modelo necesita conocer las palabras, pero quien decide es este archivo, que
   es el que toca la base. Si se añade un sector, se añade en los dos sitios y
   en la migración que documenta la columna — ya sabemos lo que cuesta olvidar
   la tercera copia de una lista.

   Los tres primeros no son decorativos: `financiero`, `salud` y `publico` son
   exactamente los `sectoresQueEscalan` de PRICING §3.3.3, y por eso tienen que
   poder distinguirse aquí. */
const SECTORES = [
  'financiero',
  'salud',
  'publico',
  'comercio',
  'restaurante',
  'servicios',
  'inmobiliaria',
  'manufactura',
  'educacion',
  'otro',
];

function sectorNormalizado(v) {
  if (typeof v !== 'string') return null;
  const t = v.trim().toLowerCase();
  if (!t) return null;
  return SECTORES.includes(t) ? t : 'otro';
}

async function supa(ruta, opciones) {
  const url = process.env.CONSOLE_SUPABASE_URL;
  const key = process.env.CONSOLE_SUPABASE_SERVICE_KEY;
  if (!url || !key) return null;
  return fetch(url.replace(/\/$/, '') + '/rest/v1/' + ruta, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      apikey: key,
      Authorization: 'Bearer ' + key,
      ...(opciones && opciones.headers),
    },
  });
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

  // ── SEGUNDO MOMENTO: avanzar una sesión que ya existe ─────────────────────
  // Se decide por la forma del cuerpo, no por un campo `modo` que el cliente
  // podría olvidar: si vienen id y firma, esto es una actualización.
  if (b.id || b.firma) {
    if (!UUID_RE.test(String(b.id || '')) || !firmaValida(b.id, b.firma)) {
      res.status(403).json({ error: 'firma_invalida' });
      return;
    }
    const paso = Number(b.paso);
    if (!Number.isInteger(paso) || paso < 1 || paso > 4) {
      res.status(400).json({ error: 'paso_invalido' });
      return;
    }

    const cambios = { paso_alcanzado: paso };
    if (b.canal) cambios.canal = corto(b.canal);
    // El sector llega tarde y una sola vez: cuando el agente ya entendió el
    // negocio y lo clasifica. Viaja pegado a un avance de paso a propósito —
    // el filtro `paso_alcanzado=lt.N` de abajo descarta las peticiones que no
    // avanzan, y un sector enviado solo se perdería en silencio.
    if (b.sector) cambios.sector = sectorNormalizado(b.sector);
    if (b.diagnostico_id && UUID_RE.test(String(b.diagnostico_id))) {
      cambios.diagnostico_id = b.diagnostico_id;
    }

    try {
      // `paso_alcanzado=lt.N` es la clave: el paso NUNCA retrocede. Sin esto,
      // una petición que llega tarde o se reintenta podría devolver la sesión a
      // un escalón anterior y contar como abandono a alguien que sí terminó.
      const r = await supa(
        `sesiones_diagnostico?id=eq.${encodeURIComponent(b.id)}&paso_alcanzado=lt.${paso}`,
        { method: 'PATCH', body: JSON.stringify(cambios) }
      );
      if (!r) {
        res.status(200).json({ ok: false, motivo: 'sin_configuracion' });
        return;
      }
      // Cero filas afectadas no es un error: significa que ya iba más adelante.
      res.status(200).json({ ok: r.ok });
    } catch (e) {
      console.error('[sesion_patch_error]', e && e.message);
      // Nunca se le devuelve un fallo al visitante por esto: perder una medición
      // es molesto; romperle el diagnóstico por perderla sería absurdo.
      res.status(200).json({ ok: false });
    }
    return;
  }

  // ── PRIMER MOMENTO: nace la sesión, ya sin sector ─────────────────────────
  //
  // Antes el sector era obligatorio porque era el primer toque: no había forma
  // de llegar aquí sin haberlo elegido. Ahora la sesión nace cuando el visitante
  // manda su PRIMERA RESPUESTA ESCRITA, y en ese instante nadie ha clasificado
  // nada todavía; el sector llega después, en el PATCH, cuando el agente entiende
  // el negocio. La columna es nula a propósito y una sesión sin sector es un
  // dato cierto: alguien que se fue antes de que se pudiera clasificar.
  //
  // Exigirlo aquí obligaría a retrasar el nacimiento de la fila hasta la tercera
  // o cuarta pregunta, y con ello se perdería justo la medición por la que existe
  // esta tabla: quién empieza y no termina.
  const sector = sectorNormalizado(b.sector);

  try {
    // Sin `tenant_id`: la columna lo tiene por defecto, igual que `diagnosticos`.
    // Mandarlo desde aquí obligaría a una variable de entorno más en la landing.
    const r = await supa('sesiones_diagnostico', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(sector ? { sector, paso_alcanzado: 1 } : { paso_alcanzado: 1 }),
    });
    if (!r || !r.ok) {
      console.error('[sesion_insert_error]', r && r.status, r ? await r.text().catch(() => '') : '');
      res.status(200).json({ ok: false });
      return;
    }
    const [fila] = await r.json();
    const firma = firmarId(fila.id);
    if (!firma) console.error('[sesion_sin_secreto]');
    res.status(200).json({ ok: true, id: fila.id, firma });
  } catch (e) {
    console.error('[sesion_insert_error]', e && e.message);
    res.status(200).json({ ok: false });
  }
};
