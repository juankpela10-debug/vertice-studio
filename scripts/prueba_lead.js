// Prueba de api/lead.js sin red: se sustituye fetch y se observa qué se manda.
process.env.LEAD_FIRMA_SECRET = 'secreto-de-prueba-no-es-el-de-produccion';
process.env.CONSOLE_SUPABASE_URL = 'https://ejemplo.supabase.co';
process.env.CONSOLE_SUPABASE_SERVICE_KEY = 'clave-de-prueba';

const ID = '11111111-2222-4333-8444-555555555555';
const llamadas = [];

globalThis.fetch = async (url, opts) => {
  llamadas.push({ url: String(url), metodo: opts.method, cuerpo: opts.body });
  if (String(url).includes('/rest/v1/diagnosticos')) {
    if (opts.method === 'POST') {
      return { status: 201, json: async () => [{ id: ID }], text: async () => '' };
    }
    return { status: 204, json: async () => null, text: async () => '' };
  }
  return { status: 200, json: async () => ({}), text: async () => 'ok' }; // Sheets
};

const handler = require('C:/Users/JuanPelaez/VERTICE.STUDIO/api/lead.js');

// Cada petición desde una IP distinta: el endpoint limita a 5 por minuto por IP
// y esta prueba hace más que eso. El límite se comprueba aparte, al final.
let ip = 0;
function pedir(body) {
  ip++;
  const req = {
    method: 'POST',
    headers: { origin: 'http://localhost:3000', 'x-forwarded-for': '10.0.0.' + ip },
    body,
    socket: {},
  };
  let salida = null;
  const res = {
    status(c) { this._c = c; return this; },
    json(o) { salida = { codigo: this._c, cuerpo: o }; return this; },
  };
  return handler(req, res).then(() => salida);
}

let fallos = 0;
function comprobar(nombre, condicion, detalle) {
  if (condicion) console.log('  OK   ' + nombre);
  else { fallos++; console.log('  FALLA ' + nombre + (detalle ? ' -> ' + detalle : '')); }
}

(async () => {
  console.log('\n1. LA PUERTA — entra el contacto y vuelve la credencial');
  const puerta = await pedir({ nombre: 'Juan Carlos', telefono: '3218939542', origen: 'agente-ia' });
  comprobar('responde ok', puerta.cuerpo.ok === true, JSON.stringify(puerta.cuerpo));
  comprobar('devuelve el id de la fila', puerta.cuerpo.id === ID, puerta.cuerpo.id);
  comprobar('devuelve firma', typeof puerta.cuerpo.firma === 'string' && puerta.cuerpo.firma.length === 64);
  const insert = llamadas.find((l) => l.metodo === 'POST' && l.url.includes('/rest/v1/'));
  comprobar('inserta nombre y telefono', JSON.parse(insert.cuerpo).nombre === 'Juan Carlos');
  comprobar('la fila nace sin diagnostico', JSON.parse(insert.cuerpo).empresa_texto === null);

  const { id, firma } = puerta.cuerpo;
  llamadas.length = 0;

  console.log('\n2. COMPLETAR — con la firma correcta');
  const ok = await pedir({
    id, firma,
    entendido: {
      empresa: 'Mantenimiento de aires acondicionados en Medellin, 8 personas',
      problema: 'Cotiza a mano y se demora dos o tres dias en responder',
      impacto: 'Pierde la mitad de las oportunidades y vive metido en la operacion',
      hipotesis: 'El cuello es la ausencia de proceso de cotizacion',
    },
    descripcion: 'Visitante: ... | Consultor: ...',
  });
  comprobar('responde completado', ok.cuerpo.completado === true, JSON.stringify(ok.cuerpo));
  const patch = llamadas.find((l) => l.metodo === 'PATCH');
  comprobar('usa PATCH, no INSERT', Boolean(patch) && !llamadas.some((l) => l.metodo === 'POST' && l.url.includes('/rest/v1/')));
  comprobar('apunta a la fila por id', patch.url.includes('id=eq.' + ID));
  const cambios = JSON.parse(patch.cuerpo);
  comprobar('escribe empresa', cambios.empresa_texto.startsWith('Mantenimiento'));
  comprobar('escribe hipotesis', cambios.hipotesis.includes('proceso de cotizacion'));
  comprobar('no toca nombre ni telefono', !('nombre' in cambios) && !('telefono' in cambios));

  console.log('\n2b. LA RADIOGRAFIA ENTERA — lo que antes se perdia');
  llamadas.length = 0;
  const conRadio = await pedir({
    id, firma,
    radiografia: {
      titular: 'El cuello de botella esta en la cotizacion, no en la demanda',
      fugas: ['Cotizaciones a mano', 'Sin seguimiento', 'Todo depende del dueno'],
      hoja_de_ruta: ['Proceso de cotizacion', 'Recordatorios automaticos'],
      basura: { no: 'esto se descarta' },
      vacio: '   ',
    },
  });
  comprobar('acepta solo la radiografia', conRadio.cuerpo.completado === true, JSON.stringify(conRadio.cuerpo));
  const p2 = JSON.parse(llamadas.find((l) => l.metodo === 'PATCH').cuerpo);
  comprobar('guarda el titular', p2.radiografia.titular.startsWith('El cuello'));
  comprobar('guarda las listas', Array.isArray(p2.radiografia.fugas) && p2.radiografia.fugas.length === 3);
  comprobar('descarta lo que no es texto ni lista', !('basura' in p2.radiografia));
  comprobar('descarta los campos vacios', !('vacio' in p2.radiografia));
  comprobar('no pisa el contexto ya guardado', !('empresa_texto' in p2) && !('nombre' in p2));

  console.log('\n3. LA FIRMA DEFIENDE');
  llamadas.length = 0;
  const mala = await pedir({ id, firma: 'f'.repeat(64), entendido: null, descripcion: 'intento' });
  comprobar('rechaza firma falsa con 403', mala.codigo === 403, JSON.stringify(mala));
  comprobar('no toco la base', llamadas.length === 0);

  const otroId = '99999999-8888-4777-8666-555555555555';
  const ajena = await pedir({ id: otroId, firma, entendido: null, descripcion: 'intento' });
  comprobar('rechaza firma de otra fila', ajena.codigo === 403, JSON.stringify(ajena));

  const raro = await pedir({ id: 'no-es-uuid', firma, descripcion: 'intento' });
  comprobar('rechaza id con mala forma', raro.codigo === 400, JSON.stringify(raro));

  console.log('\n4. SIN SECRETO CONFIGURADO — el contacto se guarda igual');
  delete process.env.LEAD_FIRMA_SECRET;
  llamadas.length = 0;
  const sinSecreto = await pedir({ nombre: 'Ana', telefono: '3001234567', origen: 'agente-ia' });
  comprobar('el lead se guarda', sinSecreto.cuerpo.saved === true);
  comprobar('no entrega credencial', !('firma' in sinSecreto.cuerpo));
  process.env.LEAD_FIRMA_SECRET = 'secreto-de-prueba-no-es-el-de-produccion';

  console.log('\n5. EL LIMITE POR IP SIGUE VIVO');
  const mismaIp = (body) => {
    const req = { method: 'POST', headers: { origin: 'http://localhost:3000', 'x-forwarded-for': '10.9.9.9' }, body, socket: {} };
    let salida = null;
    const res = { status(c) { this._c = c; return this; }, json(o) { salida = { codigo: this._c, cuerpo: o }; return this; } };
    return handler(req, res).then(() => salida);
  };
  let ultimo;
  for (let i = 0; i < 7; i++) ultimo = await mismaIp({ nombre: 'Spam', telefono: '3000000000' });
  comprobar('corta el abuso con 429', ultimo.codigo === 429, JSON.stringify(ultimo));

  console.log('\n' + (fallos === 0 ? 'TODO EN VERDE' : fallos + ' FALLA(S)'));
  process.exit(fallos === 0 ? 0 : 1);
})();
