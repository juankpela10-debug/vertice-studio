-- ═══════════════════════════════════════════════════════════════════════════
-- SIEMBRA · SEMANA 1 DEL CANAL — 24 al 30 de agosto de 2026
-- Vértice Studio · para pegar en el editor SQL de Supabase
--
-- Mete en la Consola las cinco piezas que salen solas, con sus seis turnos.
-- Hasta hoy estaban aprobadas en una página HTML y en un chat, y eso no es
-- ninguna parte: `publicarLoVencido()` lee `programaciones`, y ahí no había una
-- sola fila. El lunes el cron iba a correr, no encontrar nada, y callarse.
--
-- SE PUEDE CORRER DOS VECES. Los IDs son fijos y todo va con ON CONFLICT.
--
-- QUÉ NO ESTÁ AQUÍ, Y POR QUÉ:
--   · DIEZ historias llevan encuesta, caja de preguntas o enlace, y la API de
--     Meta no acepta stickers. Van desde el celular, siempre.
--   · P1 «462 de 500» y P3 «370 KB» son fuente `criterio`, y `puedePublicarse()`
--     solo deja salir nivel `tesis` o `patron`. Las tesis están en `hipotesis`.
--     Sembrarlas como `metodo` para esquivar la puerta sería justo lo que la
--     puerta existe para impedir.
--
-- `aprobada_en` VA EN NULL A PROPÓSITO. El publicador se salta todo lo que lo
-- tenga vacío. Es la última defensa entre una fila de base de datos y tu cuenta
-- real de Instagram, y la pone quien VIO la pieza montada, en /marketing.
-- ═══════════════════════════════════════════════════════════════════════════


-- ── PASO 0 · COMPROBACIÓN ──────────────────────────────────────────────────
-- Las tablas del canal no están en ninguna migración del repo. Si se crearon a
-- mano en el panel, esto pasa sin decir nada. Si no existen, para aquí con un
-- mensaje claro en vez de un error de Postgres a mitad de camino.

do $$
begin
  if to_regclass('public.publicaciones') is null then
    raise exception 'No existe la tabla public.publicaciones. El canal no está montado en esta base de datos.';
  end if;
  if to_regclass('public.programaciones') is null then
    raise exception 'No existe la tabla public.programaciones. El canal no está montado en esta base de datos.';
  end if;
end $$;


begin;

-- ── LAS CINCO PIEZAS ───────────────────────────────────────────────────────

insert into public.publicaciones
  (id, fuente, formato, gancho, cuerpo, cuerpo_facebook, brief_visual,
   hashtags_especificos, empresa_id, tesis_id, procedencia)
values

-- H1 · lunes 24, 10:00 · historia · ESCRITORIO
('c0000000-0000-4000-8000-000000000001', 'metodo', 'historia',
 'Diez tesis sobre mi propio negocio.',
 E'Diez tesis sobre mi propio negocio.\nFirmadas el 19 de agosto.\nLa décima es la que menos me gusta.',
 null,
 'Carbón. Captura del documento de las diez tesis abierto en el editor, en la franja media. Texto en hueso encima. 250 px libres arriba y 250 abajo.',
 '{}', null, null,
 'Semana 1 del canal. Aprobada por Juan el 20-08-2026. R12 tipo ESCRITORIO.'),

-- H3 · martes 25, 10:00 · historia · ESCRITORIO
('c0000000-0000-4000-8000-000000000003', 'metodo', 'historia',
 'Lo de hoy: que un cero diga de dónde viene.',
 E'Lo de hoy: que cuando un panel muestre un cero,\ndiga si es un cero de verdad\no un cero porque no pudo leer.',
 null,
 'Carbón. Captura del editor con el archivo abierto. Sin rutas de cliente ni nombres de tabla ajenos a la vista.',
 '{}', null, null,
 'Semana 1 del canal. Aprobada por Juan el 20-08-2026. R12 tipo ESCRITORIO. Corregida por él: se quitó el nombre del tipo de dato porque no se entendía.'),

-- P2 · jueves 27, 10:00 · post_ig → Instagram feed + Facebook
('c0000000-0000-4000-8000-000000000002', 'metodo', 'post_ig',
 'Un formulario puede decir "guardado" durante dieciséis días sin guardar nada.',
 E'Un formulario de contacto puede responder "guardado con éxito"\ndurante dieciséis días sin guardar nada.\n\nNo se cae. No sale un error. No llega ninguna alerta.\nSigue diciendo que sí.\n\nLo sé porque eso es lo primero que reviso en cada sistema que toco,\nempezando por los míos.\n\nUn panel que sirve datos viejos se ve igual que uno que sirve datos nuevos.\nUn formulario roto se ve igual que uno que funciona.\nUna tabla vacía por permisos se ve igual que una tabla vacía de verdad.\n\nEsa es la clase de fallo que no se reporta solo. Hay que ir a buscarlo.\n\nY el cliente que se encuentra un formulario roto casi nunca reclama. Se va.\n\nNo te pido que me creas. Haz la prueba en tu propia casa, hoy, en dos minutos.\n\nAbre tu formulario de contacto y envíate un mensaje a ti mismo.\nSi no llega en cinco minutos, ya sabes qué llevabas perdiendo sin enterarte.\n\nSi no llega, escríbeme al +57 321 893 9542 y te digo qué revisar primero.',
 null,
 'Carbón, 1080x1350. "guardado con éxito" en champagne sobre línea fina de 1 px, y debajo en Playfair hueso "durante 16 días". Plantilla T.',
 '{"#Software","#Diagnostico"}', null, null,
 'Semana 1 del canal. Aprobada por Juan el 20-08-2026 tras corregirla ("no lo menciones tan en primera persona"). Reescrita bajo R14: el sujeto es el hallazgo, no la falla. Es metodo y no criterio porque no afirma nada del mundo — describe qué revisa Vértice y qué encontró revisando.'),

-- H7 · jueves 27, 10:00 · historia · ESCRITORIO
('c0000000-0000-4000-8000-000000000007', 'metodo', 'historia',
 'Cuarta comprobación del cron de vigilancia.',
 E'Cuarta comprobación del cron de vigilancia.\nAntes miraba tres cosas. Ahora mira también\nsi alguien entró al diagnóstico.',
 null,
 'Carbón. Captura del archivo de vigilancia con la cuarta comprobación, o del aviso del cron en Telegram. Sin secretos, sin variables de entorno, sin URLs internas.',
 '{}', null, null,
 'Semana 1 del canal. Aprobada por Juan el 20-08-2026. R12 tipo ESCRITORIO.'),

-- H12 · sábado 29, 17:00 · historia · ESCRITORIO
('c0000000-0000-4000-8000-000000000012', 'metodo', 'historia',
 'Tres sitios de clientes abiertos al tiempo.',
 E'Tres sitios de clientes abiertos al tiempo.\n\nLos tres en producción.\nLos tres con la firma de Vértice abajo.\n\nLilika Shop. Diamond. Sentir Psicología.',
 null,
 'Carbón. Captura del escritorio con las tres pestañas abiertas, o tres capturas de móvil montadas en columna. Ningún dato de sus clientes a la vista: si aparece uno, bloque sólido, nunca difuminado (Ley 1581).',
 '{}', null, null,
 'Semana 1 del canal. Aprobada por Juan el 20-08-2026. Reemplaza al ECO que él tumbó ("no me gusta algo tan sencillo"). Es metodo y no caso: no atribuye ninguna cifra ni resultado a las tres empresas, solo enseña que existen y llevan la firma. Divulgación concedida por Juan el 19-08-2026 (ley 17).')

on conflict (id) do nothing;


-- ── LOS SEIS TURNOS ────────────────────────────────────────────────────────
--
-- Horas en UTC. Colombia es UTC-5, así que 15:00 UTC = 10:00 de Medellín.
--
-- OJO CON H12: está a las 22:00 UTC (17:00 de Medellín) porque es la historia
-- de la tarde. Con el cron viejo —15:00 y 16:00 UTC— NO sale a esa hora: se
-- queda esperando al día siguiente. Necesita el cron horario ("0 * * * *") que
-- está en el parche de `vercel.json`.

insert into public.programaciones
  (publicacion_id, destino, programada_para, estado, aprobada_en)
values
  ('c0000000-0000-4000-8000-000000000001', 'ig_historia', '2026-08-24 15:00:00+00', 'programada', null),
  ('c0000000-0000-4000-8000-000000000003', 'ig_historia', '2026-08-25 15:00:00+00', 'programada', null),
  ('c0000000-0000-4000-8000-000000000002', 'ig_feed',     '2026-08-27 15:00:00+00', 'programada', null),
  ('c0000000-0000-4000-8000-000000000002', 'fb_pagina',   '2026-08-27 15:00:00+00', 'programada', null),
  ('c0000000-0000-4000-8000-000000000007', 'ig_historia', '2026-08-27 15:00:00+00', 'programada', null),
  ('c0000000-0000-4000-8000-000000000012', 'ig_historia', '2026-08-29 22:00:00+00', 'programada', null)
on conflict (publicacion_id, destino) do nothing;

commit;


-- ── COMPROBACIÓN FINAL ─────────────────────────────────────────────────────
-- Tiene que devolver SEIS filas. Si devuelve menos, algo no entró — y eso es
-- una respuesta, no un misterio.

select
  p.gancho,
  g.destino,
  g.programada_para,
  case when g.aprobada_en is null then 'FALTA VISTO BUENO' else 'aprobada' end as estado_visto_bueno,
  case when p.imagen_url is null then 'FALTA IMAGEN' else 'con imagen' end     as estado_imagen
from public.programaciones g
join public.publicaciones p on p.id = g.publicacion_id
where g.publicacion_id in (
  'c0000000-0000-4000-8000-000000000001',
  'c0000000-0000-4000-8000-000000000002',
  'c0000000-0000-4000-8000-000000000003',
  'c0000000-0000-4000-8000-000000000007',
  'c0000000-0000-4000-8000-000000000012'
)
order by g.programada_para;

-- Las seis van a decir FALTA VISTO BUENO y FALTA IMAGEN. Correcto: esos dos
-- pasos son tuyos, en /marketing. Cuando las dos columnas estén limpias, el
-- lunes 24 a las 10:00 sale H1 sola.
