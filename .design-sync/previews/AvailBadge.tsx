import { AvailBadge, Surface } from '@vertice/design-system';

export const EnLinea = () => (
  <Surface tone="carbon" padding="28px 32px">
    <AvailBadge live>Diagnóstico Estratégico en línea</AvailBadge>
  </Surface>
);

export const Urgencia = () => (
  <Surface tone="carbon" padding="28px 32px">
    <AvailBadge>2 cupos de diagnóstico esta semana</AvailBadge>
  </Surface>
);

export const SobreClaro = () => (
  <Surface tone="ivory" padding="28px 32px">
    <AvailBadge tone="light">Respuesta en 24 horas</AvailBadge>
  </Surface>
);
