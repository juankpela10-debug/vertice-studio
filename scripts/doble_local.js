// EL DOBLE LOCAL — sirve la landing y responde por los endpoints.
//
// Para caminar el diagnóstico entero hace falta `/api/chat`, `/api/sesion` y
// `/api/lead`, y la clave de Anthropic vive en Vercel marcada como Sensitive:
// en local no se puede leer. Esto responde por los tres con latencia simulada,
// que es exactamente lo que el encargo pide para verificar («en el navegador,
// con red simulada»), y además permite provocar a mano los fallos que en
// producción no se pueden pedir: el modelo caído, el JSON sin forma, el 429.
//
// NO SE DESPLIEGA. Está en scripts/ y `.vercelignore` deja fuera esa carpeta.
//
//   node scripts/doble_local.js            → todo bien, 1,2 s por turno
//   node scripts/doble_local.js --lento    → 4 s por turno (medir el tiempo real)
//   node scripts/doble_local.js --sin-modelo → el consultor nunca contesta
//   node scripts/doble_local.js --sin-hallazgo → los bloques nunca llegan

const http = require('http');
const fs = require('fs');
const path = require('path');

// El puerto lo puede fijar quien lanza (la vista previa asigna uno libre).
const PUERTO = Number(process.env.PORT) || 3000;
const LENTO = process.argv.includes('--lento');
const SIN_MODELO = process.argv.includes('--sin-modelo');
const SIN_HALLAZGO = process.argv.includes('--sin-hallazgo');
const ESPERA = LENTO ? 4000 : 1200;

const raiz = path.join(__dirname, '..');
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.webp': 'image/webp', '.woff2': 'font/woff2',
};

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/* Las preguntas del consultor, en el formato que de verdad devuelve: una
   observación y UNA pregunta. Sirven para comprobar que `dxPartir()` corta por
   donde debe, incluidos los casos raros — sin observación, con dos interrogantes,
   con un signo de apertura a mitad de frase. */
const PREGUNTAS = [
  'Entiendo: vendes a empresas, no a consumidor final, y eso ya cambia dónde suelen estar los cuellos. ¿Por dónde te llegan hoy esos clientes, y con qué te apoyas para atenderlos?',
  '¿Qué es lo que más tiempo o ventas te está costando ahora mismo?',
  'Eso que me cuentas casi nunca es un problema de demanda: es un problema de que nadie recoge lo que entra fuera de hora. ¿Has intentado ya resolverlo de alguna forma?',
  'Anotado. Para poder ponerle números al impacto necesito dos cosas: ¿cada cuánto te pasa, y cuánto deja más o menos un cliente como ese?',
  'Última cosa y te dejo tranquilo. ¿Cuánta gente trabaja contigo y cuántos pedidos o mensajes mueves al mes?',
];

const CIERRE =
  'Por lo que me cuentas, el problema principal no es conseguir más clientes: es que la demanda que ya tienes se cae fuera del horario en que hay alguien contestando. Tu cuello no está en marketing, está en el relevo.';

const HALLAZGOS = [
  [{ marca: 'inferencia', titulo: 'Vendes a empresas, pero atiendes como si vendieras a personas',
     nota: 'Sale de que describes clientes empresa y un canal de mensajería personal.' }],
  [{ marca: 'inferencia', titulo: 'Los pedidos entran cuando no hay nadie',
     nota: 'De tus palabras: "a cualquier hora" y "termino contestando yo de noche".' },
   { marca: 'hipotesis', titulo: 'Lo que se pierde no se está contando',
     nota: 'Nada de lo que cuentas indica que exista un registro de lo que se cayó.' }],
  [{ marca: 'inferencia', titulo: 'Ya lo intentaste, y falló por donde suele fallar',
     nota: 'Dijiste que probaste turnarte para contestar. Eso reparte el problema, no lo quita.' }],
];

let turnosServidos = 0;
let hallazgosServidos = 0;

function leerCuerpo(req) {
  return new Promise((res) => {
    let d = '';
    req.on('data', (c) => (d += c));
    req.on('end', () => { try { res(JSON.parse(d || '{}')); } catch { res({}); } });
  });
}

const responder = (res, codigo, obj) => {
  res.writeHead(codigo, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'POST' && url.pathname === '/api/sesion') {
    const b = await leerCuerpo(req);
    await dormir(120);
    console.log('  [sesion]', b.id ? 'paso ' + b.paso + (b.sector ? ' · sector=' + b.sector : '') : 'nace' + (b.sector ? ' con sector=' + b.sector : ' sin sector'));
    if (b.id) return responder(res, 200, { ok: true });
    // Nace una sesión = empieza un recorrido nuevo. Sin esto, el segundo paseo
    // heredaba las preguntas y los hallazgos ya servidos del primero.
    turnosServidos = 0;
    hallazgosServidos = 0;
    return responder(res, 200, { ok: true, id: '11111111-2222-4333-8444-555555555555', firma: 'firma-de-mentira' });
  }

  if (req.method === 'POST' && url.pathname === '/api/chat') {
    const b = await leerCuerpo(req);

    // Modo hallazgo: se decide por la forma del cuerpo, igual que el de verdad.
    if (b.sector && !b.messages) {
      await dormir(ESPERA * 0.8);
      if (SIN_HALLAZGO) { console.log('  [hallazgo] lista vacía (simulado)'); return responder(res, 200, { hallazgos: [] }); }
      const h = HALLAZGOS[hallazgosServidos++] || [];
      console.log('  [hallazgo]', h.length, 'bloque(s)');
      return responder(res, 200, { hallazgos: h });
    }

    await dormir(ESPERA);
    if (SIN_MODELO) { console.log('  [consultor] 502 (simulado)'); return responder(res, 502, { error: 'anthropic_error' }); }

    const userTurns = (b.messages || []).filter((m) => m.role === 'user').length;
    const tope = b.tope || 6;
    console.log('  [consultor] turno', userTurns, 'de', tope, '· modo=' + (b.modo || 'libre'));

    // Cierra en el turno 5 o al llegar al tope: el agente decide, y aquí se
    // imita esa decisión para poder ver las dos ramas.
    const cierra = userTurns >= Math.min(5, tope);
    if (cierra) {
      return responder(res, 200, {
        reply: CIERRE,
        done: userTurns >= tope,
        ofrecerCaptura: true,
        entendido: {
          empresa: 'Distribuidora de insumos para restaurantes, dos bodegas en Medellín',
          problema: 'Los pedidos entran por WhatsApp a cualquier hora y de noche no los recoge nadie',
          impacto: 'Calcula unos diez pedidos perdidos por semana, de unos 400 mil cada uno',
          hipotesis: 'El cuello no es la demanda: es que no hay relevo fuera del horario de oficina',
        },
        sector: 'comercio',
      });
    }
    return responder(res, 200, {
      reply: PREGUNTAS[turnosServidos++] || PREGUNTAS[PREGUNTAS.length - 1],
      done: false, ofrecerCaptura: false, entendido: null, sector: null,
    });
  }

  if (req.method === 'POST' && url.pathname === '/api/lead') {
    const b = await leerCuerpo(req);
    await dormir(200);
    if (b.id) {
      console.log('\n  ══ COMPLETAR LEAD ══');
      console.log('  entendido:', JSON.stringify(b.entendido, null, 2));
      console.log('  descripcion (' + (b.descripcion || '').length + ' chars):');
      console.log('  ' + (b.descripcion || '').slice(0, 600) + ((b.descripcion || '').length > 600 ? '…' : ''));
      console.log('  ════════════════════\n');
      return responder(res, 200, { ok: true, completado: true });
    }
    console.log('  [lead] registrado:', b.nombre, '·', b.telefono);
    return responder(res, 200, { saved: true, id: '99999999-2222-4333-8444-555555555555', firma: 'firma-de-mentira' });
  }

  // Estáticos.
  let p = decodeURIComponent(url.pathname);
  if (p === '/') p = '/index.html';
  const archivo = path.join(raiz, p);
  if (!archivo.startsWith(raiz) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) {
    const indexDir = path.join(archivo, 'index.html');
    if (fs.existsSync(indexDir)) {
      res.writeHead(200, { 'Content-Type': TIPOS['.html'] });
      return res.end(fs.readFileSync(indexDir));
    }
    res.writeHead(404); return res.end('no está');
  }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
  res.end(fs.readFileSync(archivo));
});

server.listen(PUERTO, () => {
  console.log('Doble local en http://localhost:' + PUERTO);
  console.log('  espera por turno: ' + ESPERA + ' ms' +
    (SIN_MODELO ? ' · SIN MODELO' : '') + (SIN_HALLAZGO ? ' · SIN HALLAZGOS' : ''));
});
