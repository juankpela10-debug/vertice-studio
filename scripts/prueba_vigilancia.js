// Prueba de api/vigilancia.js sin red. Comprueba que la alarma suena cuando
// debe y se calla cuando no — que es justo lo que no se puede verificar
// esperando a que el embudo falle de verdad.
process.env.CONSOLE_SUPABASE_URL = 'https://ejemplo.supabase.co';
process.env.CONSOLE_SUPABASE_SERVICE_KEY = 'clave-de-prueba';
process.env.VIGILANCIA_DIAS = '3';
process.env.VIGILANCIA_MAX_INCOMPLETAS = '3';
delete process.env.CRON_SECRET;

const hace = (dias) => new Date(Date.now() - dias * 86400000).toISOString();

let escenario = { ultimoHaceDias: 0, incompletas: 0, total: 10, tablaCae: false };

globalThis.fetch = async (url) => {
  const u = String(url);
  if (escenario.tablaCae) return { status: 500, json: async () => ({}), text: async () => 'boom', headers: new Map() };
  if (u.includes('order=fecha.desc')) {
    return {
      status: 200,
      json: async () => (escenario.ultimoHaceDias === null ? [] : [{ fecha: hace(escenario.ultimoHaceDias), nombre: 'Ana' }]),
      text: async () => '',
      headers: { get: () => null },
    };
  }
  if (u.includes('empresa_texto=is.null')) {
    return { status: 206, json: async () => [], text: async () => '', headers: { get: () => '0-0/' + escenario.incompletas } };
  }
  return { status: 206, json: async () => [], text: async () => '', headers: { get: () => '0-0/' + escenario.total } };
};

const handler = require('../api/vigilancia.js');

function correr(headers) {
  const req = { method: 'GET', headers: headers || {} };
  let salida = null;
  const res = {
    status(c) { this._c = c; return this; },
    json(o) { salida = { codigo: this._c, cuerpo: o }; return this; },
  };
  return handler(req, res).then(() => salida);
}

let fallos = 0;
const comprobar = (n, c, d) => {
  if (c) console.log('  OK   ' + n);
  else { fallos++; console.log('  FALLA ' + n + (d ? ' -> ' + d : '')); }
};

(async () => {
  console.log('\n1. TODO NORMAL — la alarma se calla');
  escenario = { ultimoHaceDias: 0, incompletas: 0, total: 10, tablaCae: false };
  let r = await correr();
  comprobar('responde 200', r.codigo === 200, JSON.stringify(r.cuerpo));
  comprobar('estado verde', r.cuerpo.estado === 'verde');

  console.log('\n2. SILENCIO — el fallo de agosto');
  escenario.ultimoHaceDias = 4;
  r = await correr();
  comprobar('responde 500', r.codigo === 500, JSON.stringify(r.cuerpo));
  /* No se fija un número exacto: el sello de tiempo se crea después de que el
     handler lee el reloj, así que 4 días redondean a 3. Lo que importa es que
     la alarma nombre el silencio y cuente al menos el umbral. */
  comprobar('nombra el silencio', /sin un solo lead/.test(r.cuerpo.alarmas.join(' ')), JSON.stringify(r.cuerpo.alarmas));
  comprobar('cuenta al menos el umbral', r.cuerpo.diasSilencio >= 3, String(r.cuerpo.diasSilencio));

  console.log('\n3. JUSTO EN EL BORDE — 2 días todavía no es alarma');
  escenario.ultimoHaceDias = 2;
  r = await correr();
  comprobar('sigue en verde', r.codigo === 200 && r.cuerpo.estado === 'verde', JSON.stringify(r.cuerpo));

  console.log('\n4. LEADS QUE ENTRAN PERO NO SE COMPLETAN');
  escenario = { ultimoHaceDias: 0, incompletas: 7, total: 20, tablaCae: false };
  r = await correr();
  comprobar('responde 500', r.codigo === 500, JSON.stringify(r.cuerpo));
  comprobar('señala el completado', /sin recibir su diagnóstico/.test(r.cuerpo.alarmas.join(' ')));

  console.log('\n5. LA TABLA NO CONTESTA');
  escenario = { ultimoHaceDias: 0, incompletas: 0, total: 0, tablaCae: true };
  r = await correr();
  comprobar('responde 500', r.codigo === 500, JSON.stringify(r.cuerpo));

  console.log('\n6. TABLA VACÍA — no hay ni un lead');
  escenario = { ultimoHaceDias: null, incompletas: 0, total: 0, tablaCae: false };
  r = await correr();
  comprobar('responde 500', r.codigo === 500, JSON.stringify(r.cuerpo));

  console.log('\n7. EL SECRETO PROTEGE');
  process.env.CRON_SECRET = 'abc123';
  escenario = { ultimoHaceDias: 0, incompletas: 0, total: 10, tablaCae: false };
  r = await correr({});
  comprobar('sin cabecera responde 401', r.codigo === 401, JSON.stringify(r.cuerpo));
  r = await correr({ authorization: 'Bearer abc123' });
  comprobar('con el secreto pasa', r.codigo === 200, JSON.stringify(r.cuerpo));
  delete process.env.CRON_SECRET;

  console.log('\n' + (fallos === 0 ? 'TODO EN VERDE' : fallos + ' FALLA(S)'));
  process.exit(fallos === 0 ? 0 : 1);
})();
