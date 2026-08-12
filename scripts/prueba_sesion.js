// Prueba de api/sesion.js sin red. Comprueba lo que no se puede verificar
// esperando a que la medición salga torcida dentro de un mes.
//
// Lo que de verdad se vigila aquí es que perder una medición NUNCA le rompa el
// diagnóstico al visitante, y que el paso no pueda retroceder.
process.env.CONSOLE_SUPABASE_URL = 'https://ejemplo.supabase.co';
process.env.CONSOLE_SUPABASE_SERVICE_KEY = 'clave-de-prueba';
process.env.LEAD_FIRMA_SECRET = 'secreto-de-prueba';

const crypto = require('crypto');
const firmaDe = (id) =>
  crypto.createHmac('sha256', process.env.LEAD_FIRMA_SECRET).update(String(id)).digest('hex');

const ID = '11111111-2222-4333-8444-555555555555';

let escenario = { insertaOk: true, patchOk: true, baseCae: false };
let ultimaPeticion = null;

globalThis.fetch = async (url, opciones) => {
  ultimaPeticion = { url: String(url), opciones };
  if (escenario.baseCae) throw new Error('la red se cayó');
  const u = String(url);
  if (opciones.method === 'POST') {
    return escenario.insertaOk
      ? { ok: true, status: 201, json: async () => [{ id: ID }], text: async () => '' }
      : { ok: false, status: 500, json: async () => ({}), text: async () => 'boom' };
  }
  return { ok: escenario.patchOk, status: escenario.patchOk ? 204 : 500, json: async () => [], text: async () => '' };
};

const handler = require('../api/sesion.js');

function correr(cuerpo, opts) {
  const req = {
    method: (opts && opts.method) || 'POST',
    headers: { origin: (opts && opts.origin) || 'https://verticestudioweb.com' },
    socket: { remoteAddress: (opts && opts.ip) || '10.0.0.' + Math.floor(Math.random() * 250) },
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
  console.log('\n1. NACE LA SESIÓN — sin un solo dato personal');
  escenario = { insertaOk: true, patchOk: true, baseCae: false };
  let r = await correr({ sector: 'restaurante' });
  comprobar('responde 200', r.codigo === 200, JSON.stringify(r.cuerpo));
  comprobar('devuelve id y firma', Boolean(r.cuerpo.id && r.cuerpo.firma));
  comprobar('la firma es verificable', r.cuerpo.firma === firmaDe(ID));
  const enviado = JSON.parse(ultimaPeticion.opciones.body);
  comprobar('NO viaja ningún dato personal',
    !('nombre' in enviado) && !('telefono' in enviado) && !('email' in enviado) && !('ip' in enviado),
    JSON.stringify(enviado));
  comprobar('nace en el paso 1', enviado.paso_alcanzado === 1);
  comprobar('no manda tenant_id: lo pone la columna', !('tenant_id' in enviado));

  console.log('\n2. LA SESIÓN NACE SIN SECTOR — y eso ahora es lo normal');
  // Con el diagnóstico conversado nadie elige sector: la sesión nace con la
  // primera respuesta escrita y la clasificación llega después, en el PATCH.
  // Exigirlo aquí obligaría a retrasar la fila hasta la tercera pregunta y se
  // perdería justo lo que esta tabla existe para contar: quién no termina.
  r = await correr({});
  comprobar('responde 200', r.codigo === 200, JSON.stringify(r.cuerpo));
  comprobar('devuelve id y firma igual', Boolean(r.cuerpo.id && r.cuerpo.firma));
  comprobar('y no inventa un sector',
    !('sector' in JSON.parse(ultimaPeticion.opciones.body)),
    ultimaPeticion.opciones.body);

  console.log('\n3. AVANZAR — y que el paso NUNCA retroceda');
  r = await correr({ id: ID, firma: firmaDe(ID), paso: 3, canal: 'whatsapp' });
  comprobar('responde 200', r.codigo === 200, JSON.stringify(r.cuerpo));
  comprobar('la consulta impide retroceder', ultimaPeticion.url.includes('paso_alcanzado=lt.3'),
    ultimaPeticion.url);
  comprobar('guarda el canal', JSON.parse(ultimaPeticion.opciones.body).canal === 'whatsapp');

  console.log('\n4. LA FIRMA PROTEGE LA FILA');
  r = await correr({ id: ID, firma: 'a'.repeat(64), paso: 2 });
  comprobar('firma equivocada → 403', r.codigo === 403, JSON.stringify(r.cuerpo));
  r = await correr({ id: 'no-es-un-uuid', firma: firmaDe('no-es-un-uuid'), paso: 2 });
  comprobar('id que no es uuid → 403', r.codigo === 403);

  console.log('\n5. PASOS IMPOSIBLES');
  for (const paso of [0, 5, 'dos', null]) {
    r = await correr({ id: ID, firma: firmaDe(ID), paso });
    comprobar('paso ' + JSON.stringify(paso) + ' → 400', r.codigo === 400);
  }

  console.log('\n6. SI LA MEDICIÓN FALLA, EL VISITANTE NO SE ENTERA');
  escenario = { insertaOk: false, patchOk: true, baseCae: false };
  r = await correr({ sector: 'moda' });
  comprobar('insert roto → sigue respondiendo 200', r.codigo === 200, JSON.stringify(r.cuerpo));
  comprobar('pero lo dice con ok:false', r.cuerpo.ok === false);

  escenario = { insertaOk: true, patchOk: true, baseCae: true };
  r = await correr({ sector: 'moda' });
  comprobar('la base caída → sigue respondiendo 200', r.codigo === 200, JSON.stringify(r.cuerpo));
  r = await correr({ id: ID, firma: firmaDe(ID), paso: 2 });
  comprobar('y al avanzar tampoco rompe', r.codigo === 200, JSON.stringify(r.cuerpo));

  console.log('\n7. LAS PUERTAS DE SIEMPRE');
  escenario = { insertaOk: true, patchOk: true, baseCae: false };
  r = await correr({ sector: 'x' }, { method: 'GET' });
  comprobar('GET → 405', r.codigo === 405);
  r = await correr({ sector: 'x' }, { origin: 'https://sitio-ajeno.com' });
  comprobar('origen ajeno → 403', r.codigo === 403);

  console.log('\n8. EL SECTOR ES VOCABULARIO CERRADO, NO CAMPO LIBRE');
  // Esto es lo que sostiene la promesa escrita en la propia tabla: «sin datos
  // personales a propósito». «Salud» no es un dato personal; «Consultorio del
  // Dr. Pérez» sí, y antes habría entrado crudo por este mismo campo.
  r = await correr({ id: ID, firma: firmaDe(ID), paso: 3, sector: 'salud' });
  comprobar('una palabra de la lista pasa tal cual',
    JSON.parse(ultimaPeticion.opciones.body).sector === 'salud');

  r = await correr({ id: ID, firma: firmaDe(ID), paso: 3, sector: 'SALUD' });
  comprobar('sin importar las mayúsculas',
    JSON.parse(ultimaPeticion.opciones.body).sector === 'salud');

  r = await correr({
    id: ID, firma: firmaDe(ID), paso: 3,
    sector: 'Consultorio del Dr. Pérez, en Laureles, atendemos por WhatsApp',
  });
  comprobar('el texto libre NO se guarda: cae en otro',
    JSON.parse(ultimaPeticion.opciones.body).sector === 'otro',
    ultimaPeticion.opciones.body);

  r = await correr({ id: ID, firma: firmaDe(ID), paso: 3, sector: 'x'.repeat(500) });
  comprobar('y un campo enorme tampoco se cuela',
    JSON.parse(ultimaPeticion.opciones.body).sector === 'otro');

  console.log('\n9. LOS TRES SECTORES QUE ESCALAN SE PUEDEN DISTINGUIR');
  // PRICING §3.3.3: financiero, salud y publico escalan por regla propia. Si el
  // vocabulario no los separara, esa regla no podría aplicarse nunca.
  for (const s of ['financiero', 'salud', 'publico']) {
    r = await correr({ id: ID, firma: firmaDe(ID), paso: 3, sector: s });
    comprobar(s + ' sobrevive al normalizador',
      JSON.parse(ultimaPeticion.opciones.body).sector === s);
  }

  console.log(fallos ? `\n${fallos} FALLA(S)\n` : '\nTODO EN VERDE\n');
  process.exitCode = fallos ? 1 : 0;
})();
