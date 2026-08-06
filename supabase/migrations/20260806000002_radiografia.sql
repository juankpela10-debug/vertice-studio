-- ═══════════════════════════════════════════════════════════════════════════
-- LA RADIOGRAFÍA ENTERA, NO SOLO SU RESUMEN
--
-- Hasta el 06-08-2026 la Radiografía Empresarial no llegaba a la Consola. El
-- agente la generaba (`/api/radiografia`), el navegador la pintaba en pantalla,
-- y ahí moría. Lo que sí se guardaba —`radiografia_resumen`— son las cuatro
-- líneas de contexto que el agente valida durante la conversación: negocio,
-- hipótesis, problema, impacto. Útil, pero no es el documento.
--
-- Nadie lo notó porque el nombre de la columna sugería que ya estaba. El
-- trabajo más valioso que produce el agente se perdía en cada visita.
--
-- Se guarda como jsonb y no como texto porque la radiografía es estructurada
-- (secciones, listas de fugas, hoja de ruta): en jsonb se puede consultar por
-- dentro más adelante —"cuántos diagnósticos mencionaron seguimiento manual"—
-- y con texto plano habría que volver a parsearla.
-- ═══════════════════════════════════════════════════════════════════════════

alter table public.diagnosticos
  add column if not exists radiografia jsonb;

comment on column public.diagnosticos.radiografia is
  'La Radiografía Empresarial completa generada por /api/radiografia. Distinta de radiografia_resumen, que son las cuatro líneas de contexto validadas durante la conversación.';

-- Llega tarde a propósito: la radiografía la genera otro modelo y tarda más que
-- el contexto, así que la fila se completa dos veces. Este índice permite
-- encontrar rápido los diagnósticos que se quedaron sin documento.
create index if not exists diagnosticos_sin_radiografia_idx
  on public.diagnosticos (fecha desc)
  where radiografia is null;
