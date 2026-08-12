// ¿Se puede leer el Instagram de un visitante con el token que ya tenemos?
//
//   node scripts/prueba_instagram_discovery.js [usuario ...]
//
// Necesita en el entorno:
//   META_IG_USER_ID    la cuenta de empresa de Vértice (la que pregunta)
//   META_PAGE_TOKEN    el token de página de larga duración
//
// Los dos viven hoy en la tabla `meta_conexion` de la Consola. Este script no
// los saca de ahí a propósito: un script de prueba que se conecta a la base de
// producción para leer un token es un script que nadie va a querer ejecutar.
// Se pasan por entorno y el token nunca se imprime.
//
// ─────────────────────────────────────────────────────────────────────────────
// QUÉ SE APRENDIÓ (probado contra producción el 12-08-2026)
//
// `business_discovery` FUNCIONA. Deja que una cuenta de empresa consulte datos
// públicos de otra por nombre de usuario, y devuelve material real para
// diagnosticar: seguidores, número de publicaciones, biografía, sitio web, y
// las últimas publicaciones con sus me gusta, comentarios, fecha y texto. De
// ahí salen hallazgos ciertos —«publicas cada 9 días», «llevas 3 semanas sin
// publicar», «tu bio no lleva enlace»— sin inventar nada.
//
// EL LÍMITE QUE DECIDE EL DISEÑO: solo funciona con cuentas de Empresa o
// Creador. En una muestra de ocho cuentas reales salieron legibles cuatro:
//
//     ✓ sentirstudio · exito · juanvaldezcafe · crepesywaffles
//     ✗ lilika.shop · lilikashowroom · diamondinmobiliaria · tostao_cafeypan
//
// Y la API devuelve EL MISMO error (code 110, subcode 2207013, «Invalid user
// id») para «no existe», «es cuenta personal» y «es privada». No se le puede
// decir al visitante por qué falló, solo que no se pudo leer. Cualquier diseño
// que dependa de esto tiene que tratar el fallo como el camino normal.
//
// POR QUÉ NO ESTÁ IMPLEMENTADO (decisión del 12-08-2026): a 3,1 visitantes por
// semana, con quizá la mitad dando su Instagram y la mitad de esos legibles,
// serían ~0,8 ejecuciones por semana. Por debajo del listón de volumen. Queda
// probado y esperando a que el tráfico lo justifique — no hay que redescubrirlo.
// ─────────────────────────────────────────────────────────────────────────────

const GRAPH = 'https://graph.facebook.com/v23.0';

const CAMPOS = [
  'followers_count',
  'media_count',
  'biography',
  'website',
  'media.limit(6){caption,like_count,comments_count,timestamp,media_type,permalink}',
].join(',');

const IG = process.env.META_IG_USER_ID;
const TOKEN = process.env.META_PAGE_TOKEN;

if (!IG || !TOKEN) {
  console.error(
    'Faltan META_IG_USER_ID y/o META_PAGE_TOKEN.\n' +
      'Están en la tabla `meta_conexion` de la Consola (columnas ig_user_id y page_token).'
  );
  process.exit(1);
}

/** Datos públicos de una cuenta, o el motivo por el que no se pudieron leer. */
async function mirar(usuario) {
  const url = `${GRAPH}/${IG}?fields=business_discovery.username(${usuario}){${CAMPOS}}&access_token=${TOKEN}`;
  const res = await fetch(url);
  const j = await res.json();
  if (j.error) {
    return {
      ok: false,
      // 110/2207013 es el cajón de sastre: no existe, es personal, o es privada.
      // No se puede distinguir, así que no se le promete al visitante que sí.
      motivo: j.error.error_subcode === 2207013 ? 'no_legible' : 'error',
      detalle: j.error.message,
    };
  }
  return { ok: true, datos: j.business_discovery };
}

/** Lo que de verdad se puede afirmar de esos datos. Sin adornos. */
function hallazgos(d, ahoraMs) {
  const media = d.media?.data ?? [];
  const fuera = [];

  if (media.length >= 2) {
    const fechas = media.map((m) => new Date(m.timestamp).getTime()).sort((a, b) => b - a);
    const dias = Math.round((fechas[0] - fechas[fechas.length - 1]) / 86400000 / (fechas.length - 1));
    fuera.push(`publica cada ${dias} día${dias === 1 ? '' : 's'} en promedio`);

    const silencio = Math.round((ahoraMs - fechas[0]) / 86400000);
    if (silencio >= 7) fuera.push(`lleva ${silencio} días sin publicar`);
  }
  if (!d.website) fuera.push('no hay enlace en la biografía');
  if (d.followers_count != null && media.length) {
    const medio = media.reduce((t, m) => t + (m.like_count ?? 0), 0) / media.length;
    const tasa = (medio / d.followers_count) * 100;
    if (Number.isFinite(tasa)) fuera.push(`interacción media del ${tasa.toFixed(1)}% de sus seguidores`);
  }
  return fuera;
}

// El repo es CommonJS —`api/*.js` usa `module.exports`— así que no hay await
// de nivel superior. Se envuelve en vez de renombrar a .mjs: los otros scripts
// de prueba de esta carpeta son .js y no hay motivo para que este sea distinto.
async function main() {
  const cuentas = process.argv.slice(2).length
    ? process.argv.slice(2)
    : ['sentirstudio', 'juanvaldezcafe', 'lilika.shop'];

  let legibles = 0;
  for (const u of cuentas) {
    const r = await mirar(u);
    if (!r.ok) {
      console.log(`✗ @${u} — ${r.motivo}`);
      continue;
    }
    legibles++;
    const d = r.datos;
    console.log(
      `✓ @${u} — ${d.followers_count?.toLocaleString('es-CO')} seguidores · ${d.media_count} publicaciones`
    );
    for (const h of hallazgos(d, Date.now())) console.log(`    · ${h}`);
  }
  console.log(`\n${legibles} de ${cuentas.length} legibles`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
