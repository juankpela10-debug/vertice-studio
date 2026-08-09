import { Button, Surface } from '@vertice/design-system';

export const SobreCarbon = () => (
  <Surface tone="carbon" padding="32px" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
    <Button variant="champagne" href="#diagnostico">Iniciar diagnóstico</Button>
    <Button variant="outline">Ver el método</Button>
  </Surface>
);

export const SobreClaro = () => (
  <Surface tone="ivory" padding="32px" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
    <Button variant="ink">Solicitar radiografía</Button>
    <Button variant="whatsapp">Hablemos por WhatsApp</Button>
  </Surface>
);

export const FormularioOscuro = () => (
  <Surface tone="carbon" padding="32px" style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
    <Button variant="gold">Enviar</Button>
    <Button variant="gold" disabled>Enviando…</Button>
  </Surface>
);
