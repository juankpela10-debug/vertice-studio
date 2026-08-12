// Prueba del modo hallazgo de api/chat.js sin gastar un token.
//
// Lo que se vigila aquí es la regla del marcador: un modelo que llame "hecho"
// a una deducción convierte la interfaz en una mentira. El sistema exige fuente
// para cada cifra; no puede presentar inferencias como hechos.
process.env.ANTHROPIC_API_KEY = 'clave-de-prueba';

let respuestaDelModelo = '';
let peticion = null;

globalThis.fetch = async (url, opciones) => {
  peticion = { url: String(url), cuerpo: JSON.parse(opciones.body) };
  if (respuestaDelModelo === 'CAIDA') throw new Error('la red se cayó');
  if (respuestaDelModelo === 'ERROR') {
    return { ok: false, status: 401, text: async () => 'invalid x-api-key', json: async () => ({}) };
  }
  return {
    ok: true, status: 200,
    json: async () => ({ content: [{ text: respuestaDelModelo }] }),
    text: async () => respuestaDelModelo,
  };
};

const handler = require('../api/chat.js');

function correr(cuerpo) {
  const req = {
    method: 'POST',
    headers: { origin: 'https://verticestudioweb.com' },
    socket: { remoteAddress: '10.0.0.' + Math.floor(Math.random() * 250) },
    body: cuerpo,
  };
  let salida = null;
  const res = {
    status(c) { this._c = c; return this; },
    json(o) { salida = { codigo: this._c, cuerpo: o }; return this; },
  };
  return Promise.resolve(handler(req, res)).then(() => salida);
}

let fallos = 0;
const comprobar = (n, c, d) => {
  if (c) console.log('  OK   ' + n);
  else { fallos++; console.log('  FALLA ' + n + (d ? ' -> ' + d : '')); }
};

(async () => {
  console.log('\n1. EL CAMINO NORMAL');
  respuestaDelModelo = JSON.stringify({
    hallazgos: [
      { marca: 'inferencia', titulo: 'Los pedidos entran sin quedar registrados', nota: 'Canal declarado: WhatsApp, sin herramienta de seguimiento.' },
    ],
  });
  let r = await correr({ sector: 'Restaurante o comida', canal: 'WhatsApp' });
  comprobar('responde 200', r.codigo === 200, JSON.stringify(r.cuerpo));
  comprobar('devuelve el hallazgo', r.cuerpo.hallazgos.length === 1);
  comprobar('conserva el marcador', r.cuerpo.hallazgos[0].marca === 'inferencia');

  console.log('\n2. SIN "QUÉ TE DUELE" SE PIDE UNA SOLA OBSERVACIÓN');
  comprobar('el prompt lo dice explícito',
    /UNA sola observación/.test(peticion.cuerpo.messages[0].content), peticion.cuerpo.messages[0].content.slice(-90));
  await correr({ sector: 'Comercio o tienda', canal: 'Instagram', dolor: 'se me pierden mensajes de noche' });
  comprobar('con dolor pide DOS', /DOS observaciones/.test(peticion.cuerpo.messages[0].content));
  comprobar('y el dolor viaja al modelo', /se me pierden mensajes de noche/.test(peticion.cuerpo.messages[0].content));

  console.log('\n3. LA REGLA DEL MARCADOR — el error que no se puede cometer');
  respuestaDelModelo = JSON.stringify({
    hallazgos: [{ marca: 'certeza_absoluta', titulo: 'Pierdes el 40% de tus pedidos', nota: 'x' }],
  });
  r = await correr({ sector: 'x', canal: 'y' });
  comprobar('un marcador desconocido BAJA a inferencia, no sube a hecho',
    r.cuerpo.hallazgos[0].marca === 'inferencia', r.cuerpo.hallazgos[0].marca);

  console.log('\n4. EL JSON ENVUELTO EN PROSA');
  respuestaDelModelo = 'Claro, aquí van:\n```json\n' +
    JSON.stringify({ hallazgos: [{ marca: 'hipotesis', titulo: 'Respuesta tardía cuesta pedidos', nota: 'Hay que confirmarlo.' }] }) +
    '\n```\n¿Te sirve?';
  r = await correr({ sector: 'x', canal: 'y' });
  comprobar('lo extrae igual', r.cuerpo.hallazgos.length === 1 && r.cuerpo.hallazgos[0].marca === 'hipotesis',
    JSON.stringify(r.cuerpo));

  console.log('\n5. TOPES');
  respuestaDelModelo = JSON.stringify({
    hallazgos: [
      { marca: 'inferencia', titulo: 'a'.repeat(400), nota: 'b'.repeat(400) },
      { marca: 'inferencia', titulo: 'dos', nota: '' },
      { marca: 'inferencia', titulo: 'tres', nota: '' },
      { marca: 'inferencia', titulo: 'cuatro', nota: '' },
    ],
  });
  r = await correr({ sector: 'x', canal: 'y' });
  comprobar('nunca más de dos bloques', r.cuerpo.hallazgos.length === 2, String(r.cuerpo.hallazgos.length));
  comprobar('el título se recorta', r.cuerpo.hallazgos[0].titulo.length === 120);
  comprobar('la nota también', r.cuerpo.hallazgos[0].nota.length === 220);

  console.log('\n6. CUANDO EL MODELO NO COLABORA, EL VISITANTE NO SE ENTERA');
  respuestaDelModelo = 'no pienso devolverte json';
  r = await correr({ sector: 'x', canal: 'y' });
  comprobar('basura → 200 con lista vacía', r.codigo === 200 && r.cuerpo.hallazgos.length === 0, JSON.stringify(r.cuerpo));
  respuestaDelModelo = 'ERROR';
  r = await correr({ sector: 'x', canal: 'y' });
  comprobar('clave caducada → 200 con lista vacía', r.codigo === 200 && r.cuerpo.hallazgos.length === 0);
  respuestaDelModelo = 'CAIDA';
  r = await correr({ sector: 'x', canal: 'y' });
  comprobar('red caída → 200 con lista vacía', r.codigo === 200 && r.cuerpo.hallazgos.length === 0);

  console.log('\n7. LAS PUERTAS SIGUEN SIENDO LAS DE CHAT.JS');
  respuestaDelModelo = JSON.stringify({ hallazgos: [{ marca: 'inferencia', titulo: 't', nota: 'n' }] });
  r = await correr({});
  comprobar('sin sector no es modo hallazgo → cae en el chat y pide mensajes',
    r.codigo === 400, JSON.stringify(r.cuerpo));

  console.log('\n8. NO SE LE ENSEÑA DINERO AL ANALISTA');
  comprobar('el prompt le prohíbe hablar de precio',
    /No hablas de precio, ni de inversión/.test(peticion.cuerpo.system));
  comprobar('y le prohíbe inventar cifras',
    /No inventas cifras de su negocio/.test(peticion.cuerpo.system));

  console.log(fallos ? `\n${fallos} FALLA(S)\n` : '\nTODO EN VERDE\n');
  process.exitCode = fallos ? 1 : 0;
})();
