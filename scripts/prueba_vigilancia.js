// Prueba de api/vigilancia.js sin red. Comprueba que la alarma suena cuando
// debe y se calla cuando no — que es justo lo que no se puede verificar
// esperando a que el embudo falle de verdad.
process.env.CONSOLE_SUPABASE_URL = 'https://ejemplo.supabase.co';
process.env.CONSOLE_SUPABASE_SERVICE_KEY = 'clave-de-prueba';
process.env.VIGILANCIA_DIAS = '3';
process.env.VIGILANCIA_MUESTRA = '6';
delete process.env.CRON_SECRET;

const hace = (dias) => new Date(Date.now() - dias * 86400000).toISOString();

// `maduros` son los leads con más de una hora de vida; `completados`, los que
// de esos recibieron diagnóstico.
let escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false };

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
  const cuenta = (n) => ({ status: 206, json: async () => [], text: async () => '', headers: { get: () => '0-0/' + n } });
  // El orden importa: la consulta de completados lleva ADEMÁS el filtro de la
  // radiografía, así que se comprueba primero.
  //
  // Miraba `empresa_texto` hasta el 12-08-2026. Se cambió a `radiografia_resumen`
  // porque con el flujo nuevo el sector se conoce antes de crear la fila, y
  // `empresa_texto` estaría lleno siempre: la alarma no habría podido sonar.
  if (u.includes('/wa_conexion?')) {
    return {
      status: escenario.waTabla === false ? 404 : 200,
      json: async () => (escenario.waEncendido ? [{ agente_encendido: true }] : []),
      text: async () => '',
      headers: { get: () => null },
    };
  }
  if (u.includes('/wa_mensajes?') && escenario.waMensajesCae) throw new Error('red caída');
  // Como la base de verdad: los mensajes del simulador solo se cuentan si la
  // consulta no los excluye, y los envíos fallidos solo si no se pide error nulo.
  const sinSim = u.includes('wa_conversaciones.telefono=not.like.sim-*');
  if (u.includes('/wa_mensajes?') && u.includes('autor=eq.cliente')) {
    return cuenta((escenario.waClientes || 0) + (sinSim ? 0 : escenario.waSimClientes || 0));
  }
  if (u.includes('/wa_mensajes?') && u.includes('autor=in.(agente,juan)')) {
    const conError = u.includes('error=is.null') ? 0 : escenario.waAgenteFallidos || 0;
    return cuenta((escenario.waAgente || 0) + (escenario.waJuan || 0) + conError);
  }
  if (u.includes('radiografia_resumen=not.is.null')) return cuenta(escenario.completados);
  if (u.includes('origen=eq.agente-ia')) return cuenta(escenario.maduros);
  return cuenta(escenario.total);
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
  escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false };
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

  console.log('\n4. NADIE COMPLETA — el completado se rompió');
  escenario = { ultimoHaceDias: 0, maduros: 9, completados: 0, total: 20, tablaCae: false };
  r = await correr();
  comprobar('responde 500', r.codigo === 500, JSON.stringify(r.cuerpo));
  // Se comprueba que nombre EL COMPONENTE que falla y no solo que grite: una
  // alarma que dice «algo va mal» obliga a investigar desde cero a las once
  // de la noche.
  const texto = r.cuerpo.alarmas.join(' ');
  comprobar('señala el completado', /recibió su radiografía/.test(texto));
  comprobar('y dice dónde mirar', /api\/lead\.js/.test(texto), texto);

  console.log('\n4b. LO NORMAL CON LA PUERTA — muchos entran, pocos conversan');
  /* Este es el caso que la primera versión de la alarma daba por roto. Con la
     puerta, entrar y no conversar es el comportamiento esperado: mientras
     ALGUNO complete, el tubo está vivo. */
  escenario = { ultimoHaceDias: 0, maduros: 20, completados: 1, total: 20, tablaCae: false };
  r = await correr();
  comprobar('NO suena con 19 de 20 sin diagnóstico', r.codigo === 200, JSON.stringify(r.cuerpo));
  comprobar('pero informa el número', r.cuerpo.incompletas === 19, String(r.cuerpo.incompletas));

  console.log('\n4c. MUESTRA PEQUEÑA — un cero que no significa nada');
  escenario = { ultimoHaceDias: 0, maduros: 3, completados: 0, total: 3, tablaCae: false };
  r = await correr();
  comprobar('con 3 leads no acusa', r.codigo === 200, JSON.stringify(r.cuerpo));

  console.log('\n5. LA TABLA NO CONTESTA');
  escenario = { ultimoHaceDias: 0, maduros: 0, completados: 0, total: 0, tablaCae: true };
  r = await correr();
  comprobar('responde 500', r.codigo === 500, JSON.stringify(r.cuerpo));

  console.log('\n6. TABLA VACÍA — no hay ni un lead');
  escenario = { ultimoHaceDias: null, maduros: 0, completados: 0, total: 0, tablaCae: false };
  r = await correr();
  comprobar('responde 500', r.codigo === 500, JSON.stringify(r.cuerpo));

  console.log('\n7. EL SECRETO PROTEGE');
  process.env.CRON_SECRET = 'abc123';
  escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false };
  r = await correr({});
  comprobar('sin cabecera responde 401', r.codigo === 401, JSON.stringify(r.cuerpo));
  r = await correr({ authorization: 'Bearer abc123' });
  comprobar('con el secreto pasa', r.codigo === 200, JSON.stringify(r.cuerpo));
  delete process.env.CRON_SECRET;

  console.log('\n8. LA LÍNEA NO CONTESTA — entran mensajes y el agente calla');
  escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false, waEncendido: true, waClientes: 5, waAgente: 0 };
  r = await correr();
  comprobar('suena', r.codigo === 500 && r.cuerpo.alarmas.some((a) => a.includes('WhatsApp')), JSON.stringify(r.cuerpo.alarmas));

  console.log('\n8b. LA LÍNEA CONTESTA — se calla');
  escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false, waEncendido: true, waClientes: 5, waAgente: 3 };
  r = await correr();
  comprobar('no suena por WhatsApp', !(r.cuerpo.alarmas || []).some((a) => a.includes('WhatsApp')));

  console.log('\n8c. AGENTE APAGADO O SIN TABLAS — no es asunto de la vigilancia');
  escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false, waEncendido: false, waClientes: 5, waAgente: 0 };
  r = await correr();
  comprobar('apagado no suena', !(r.cuerpo.alarmas || []).some((a) => a.includes('WhatsApp')));
  escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false, waTabla: false };
  r = await correr();
  comprobar('sin tablas no suena', !(r.cuerpo.alarmas || []).some((a) => a.includes('WhatsApp')));

  console.log('\n8d. JUAN CONTESTA A MANO — se calla');
  escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false, waEncendido: true, waClientes: 5, waAgente: 0, waJuan: 3 };
  r = await correr();
  comprobar('no suena si respondió Juan', !(r.cuerpo.alarmas || []).some((a) => a.includes('WhatsApp')), JSON.stringify(r.cuerpo.alarmas));

  console.log('\n8e. LAS TABLAS DE WHATSAPP FALLAN — el resto del informe sigue');
  escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false, waEncendido: true, waClientes: 5, waAgente: 0, waMensajesCae: true };
  r = await correr();
  comprobar('el resto sigue: responde 200', r.codigo === 200, JSON.stringify(r.cuerpo));
  comprobar('y no inventa alarma de WhatsApp', !(r.cuerpo.alarmas || []).some((a) => a.includes('WhatsApp')));

  console.log('\n8f. ENVÍOS QUE WHATSAPP RECHAZÓ — no cuentan como respuesta');
  escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false, waEncendido: true, waClientes: 5, waAgente: 0, waAgenteFallidos: 4 };
  r = await correr();
  comprobar('suena aunque haya filas del agente con error', r.codigo === 500 && r.cuerpo.alarmas.some((a) => a.includes('WhatsApp')), JSON.stringify(r.cuerpo.alarmas));

  console.log('\n8g. EL SIMULADOR — no es tráfico real');
  escenario = { ultimoHaceDias: 0, maduros: 10, completados: 4, total: 10, tablaCae: false, waEncendido: true, waClientes: 0, waSimClientes: 6, waAgente: 0 };
  r = await correr();
  comprobar('mensajes de prueba sin respuesta no suenan', !(r.cuerpo.alarmas || []).some((a) => a.includes('WhatsApp')), JSON.stringify(r.cuerpo.alarmas));

  console.log('\n' + (fallos === 0 ? 'TODO EN VERDE' : fallos + ' FALLA(S)'));
  process.exit(fallos === 0 ? 0 : 1);
})();
