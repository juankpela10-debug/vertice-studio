import { FormField, Surface } from '@vertice/design-system';

export const SobreClaro = () => (
  <Surface tone="ivory" padding="28px 32px" style={{ display: 'grid', gap: 16, maxWidth: 380 }}>
    <FormField label="Tu nombre" placeholder="Sara Gómez" />
    <FormField label="Tu WhatsApp" type="tel" placeholder="+57 300 000 0000" />
  </Surface>
);

export const SobreCarbon = () => (
  <Surface tone="carbon" padding="28px 32px" style={{ display: 'grid', gap: 16, maxWidth: 380 }}>
    <FormField label="Tu nombre" placeholder="Sara Gómez" tone="dark" />
    <FormField label="Tu correo" type="email" placeholder="sara@empresa.com" tone="dark" />
  </Surface>
);

export const Multilinea = () => (
  <Surface tone="carbon" padding="28px 32px" style={{ maxWidth: 380 }}>
    <FormField label="Cuéntanos tu fricción" multiline tone="dark" placeholder="Mensajes sin responder, procesos manuales…" />
  </Surface>
);
