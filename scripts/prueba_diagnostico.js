// Prueba del DIAGNÓSTICO CONVERSADO en api/chat.js, sin gastar un token.
//
// Vigila dos cosas que no se pueden comprobar mirando la pantalla:
//
// 1. QUE `entendido` NO CAMBIE DE FORMA. Ese objeto viaja tal cual a
//    `api/lead.js` y de ahí al CRM y a la generación del expediente. El encargo
//    lo dice con todas las letras: si cambia, se rompen los dos. El sector que
//    ahora clasifica el agente tenía que caber en algún sitio, y este archivo
//    existe para demostrar que NO se metió ahí dentro.
//
// 2. QUE EL AGENTE RECIBA EL CRITERIO DE CIERRE QUE SALE DEL CÁLCULO. Las seis
//    señales de PRICING §3.1 no son una lista bonita: si faltan dos,
//    `clasificar()` deja el expediente sin cifra. El flujo de toques recogía
//    tres de seis y por eso escalaban todos, siempre.
process.env.ANTHROPIC_API_KEY = 'clave-de-prueba';

let respuestaDelModelo = '';
let peticion = null;

globalThis.fetch = async (url, opciones) => {
  peticion = { url: String(url), cuerpo: JSON.parse(opciones.body) };
  return {
    ok: true,
    status: 200,
    json: async () => ({ content: [{ type: 'text', text: respuestaDelModelo }], usage: {} }),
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

/** Cuatro turnos de visitante: suficiente para pasar MIN_TURNOS_CAPTURA. */
const turnos = (n) => {
  const m = [];
  for (let i = 0; i < n; i++) {
    m.push({ role: 'user', content: 'Respuesta del visitante número ' + (i + 1) });
    if (i < n - 1) m.push({ role: 'assistant', content: 'Pregunta del consultor ' + (i + 1) });
  }
  return m;
};

const guia = () => peticion.cuerpo.system.map((b) => b.text).join('\n');

let fallos = 0;
const comprobar = (n, c, d) => {
  if (c) console.log('  OK   ' + n);
  else { fallos++; console.log('  FALLA ' + n + (d ? ' -> ' + d : '')); }
};

const CONTEXTO_COMPLETO =
  '[CONTEXTO]{"empresa":"Restaurante de comida rápida con dos sedes en Medellín",' +
  '"problema":"Los pedidos entran por WhatsApp a cualquier hora y se pierden de noche",' +
  '"impacto":"Calcula que se le caen unos diez pedidos por semana",' +
  '"hipotesis":"El cuello no es la demanda, es que nadie contesta fuera de horario",' +
  '"sector":"restaurante"}\nPor lo que me cuentas, el problema no es que te falten clientes.';

(async () => {
  console.log('\n1. LA FORMA DE `entendido` NO CAMBIA — es contrato con el CRM');
  respuestaDelModelo = CONTEXTO_COMPLETO;
  let r = await correr({ messages: turnos(4), modo: 'dx', tope: 6 });
  comprobar('responde 200', r.codigo === 200, JSON.stringify(r.cuerpo).slice(0, 200));
  const e = r.cuerpo.entendido;
  comprobar('llega el contexto', Boolean(e), JSON.stringify(r.cuerpo).slice(0, 200));
  comprobar('exactamente cuatro llaves, ni una más',
    JSON.stringify(Object.keys(e).sort()) ===
      JSON.stringify(['empresa', 'hipotesis', 'impacto', 'problema']),
    JSON.stringify(Object.keys(e)));
  comprobar('el sector NO se coló dentro', !('sector' in e));
  comprobar('el sector viaja al lado', r.cuerpo.sector === 'restaurante', String(r.cuerpo.sector));

  console.log('\n2. EL MARCADOR NO SE LE ENSEÑA AL VISITANTE');
  comprobar('la respuesta sale limpia', !r.cuerpo.reply.includes('[CONTEXTO]'), r.cuerpo.reply);
  comprobar('y no se lleva por delante el mensaje',
    r.cuerpo.reply.includes('el problema no es que te falten clientes'), r.cuerpo.reply);

  console.log('\n3. UN SECTOR INVENTADO NO ROMPE NADA');
  // Quien decide si esa palabra es aceptable es api/sesion.js, que es quien
  // escribe en la tabla. Aquí solo se comprueba que no reviente el turno.
  respuestaDelModelo = CONTEXTO_COMPLETO.replace('"sector":"restaurante"', '"sector":"lo que sea"');
  r = await correr({ messages: turnos(4), modo: 'dx', tope: 6 });
  comprobar('el turno sigue en pie', r.codigo === 200 && Boolean(r.cuerpo.entendido));
  respuestaDelModelo = CONTEXTO_COMPLETO.replace(',"sector":"restaurante"', '');
  r = await correr({ messages: turnos(4), modo: 'dx', tope: 6 });
  comprobar('sin sector, el contexto sigue valiendo', Boolean(r.cuerpo.entendido));
  comprobar('y el sector queda nulo', r.cuerpo.sector === null, String(r.cuerpo.sector));

  console.log('\n4. LAS SEIS SEÑALES LLEGAN AL AGENTE');
  respuestaDelModelo = 'Una pregunta cualquiera del consultor.';
  await correr({ messages: turnos(3), modo: 'dx', tope: 6 });
  const g = guia();
  for (const [señal, texto] of [
    ['empleados', 'cuánta gente trabaja'],
    ['canal_comercial', 'por dónde le escriben'],
    ['sistemas_actuales', 'con qué se apoya hoy'],
    ['volumen_mensual', 'cuánto volumen mueve al mes'],
    ['vende_a', 'a quién le vende'],
    ['ticket_promedio', 'cuánto vale un cliente o un pedido'],
  ]) {
    comprobar(señal + ' se le pide', g.includes(texto), texto);
  }
  comprobar('y el criterio de cierre es el del cálculo: dos ausencias escalan',
    g.includes('faltan DOS o más') && g.includes('falta UNA sola'));

  console.log('\n4b. EL SECTOR SE PIDE DONDE EL AGENTE MIRA AL CERRAR');
  // La primera validación en producción salió con sector null: la instrucción
  // estaba solo en el prompt grande, y en el turno de cierre el modelo lee la
  // guía. Un campo que se pide en otra pantalla es un campo que no se rellena.
  comprobar('la guía nombra los cinco campos', g.includes('CINCO campos y ninguno es opcional'));
  // La plantilla literal, y que sea lo ÚLTIMO que lee antes de cerrar: con la
  // instrucción en prosa y sepultada al final del bloque de los seis
  // territorios, el agente cerraba en el turno 5 sin el quinto campo. Medido en
  // producción dos veces.
  comprobar('con la plantilla literal del marcador',
    g.includes('[CONTEXTO]{"empresa":"...","problema":"...","impacto":"...","hipotesis":"...","sector":"..."}'));
  comprobar('y trae el vocabulario entero',
    ['financiero', 'salud', 'publico', 'comercio', 'restaurante', 'servicios',
     'inmobiliaria', 'manufactura', 'educacion', 'otro'].every((s) => g.includes(s)));
  comprobar('y avisa de confundirlo con el sector del cliente',
    g.includes('el sector de ÉL, no el de sus clientes'));

  console.log('\n5. LOS CANALES YA NO SE ELIGEN DE UNO EN UNO');
  comprobar('si nombra varios, quedan todos', g.includes('no le hagas elegir uno'));

  console.log('\n6. EL TOPE ES DURO Y NO SE LO MARCA EL CLIENTE');
  respuestaDelModelo = 'Cierro con mi lectura.';
  r = await correr({ messages: turnos(6), modo: 'dx', tope: 6 });
  comprobar('al llegar al tope, done', r.cuerpo.done === true);
  comprobar('y se le ordena cerrar sin preguntas nuevas',
    guia().includes('ÚLTIMA respuesta') && guia().includes('Sin preguntas nuevas'));
  r = await correr({ messages: turnos(6), modo: 'dx', tope: 999 });
  comprobar('un tope de 999 se acota a 8', guia().includes('te quedan 2 preguntas'), guia().slice(0, 120));
  r = await correr({ messages: turnos(2), modo: 'dx', tope: 0 });
  comprobar('y un tope de 0 no deja la conversación sin turnos', r.cuerpo.done === false);

  console.log('\n7. LA CONVERSACIÓN LIBRE NO SE ENTERA DE NADA');
  respuestaDelModelo = 'Una respuesta normal.';
  await correr({ messages: turnos(3) });
  comprobar('sin modo dx, la guía es la de siempre',
    !guia().includes('territorios que tu conversación tiene que cubrir'));
  comprobar('y sigue hablando de las CUATRO cosas de la captura',
    guia().includes('CUATRO cosas'));

  console.log('\n8. SIN CONTEXTO VÁLIDO NO HAY CAPTURA NI SECTOR');
  respuestaDelModelo = '[CONTEXTO]{"empresa":"x","problema":"y","impacto":"z"}\nHola.';
  r = await correr({ messages: turnos(4), modo: 'dx', tope: 6 });
  comprobar('campos de relleno → no se honra', r.cuerpo.entendido === null);
  comprobar('y el sector tampoco viaja', r.cuerpo.sector === null);

  console.log(fallos ? `\n${fallos} FALLA(S)\n` : '\nTODO EN VERDE\n');
  process.exitCode = fallos ? 1 : 0;
})();
