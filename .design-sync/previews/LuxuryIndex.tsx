import { LuxuryIndex, Surface } from '@vertice/design-system';

export const Canonico = () => (
  <Surface tone="carbon" padding="32px 36px">
    <LuxuryIndex
      items={[
        { label: 'Método', value: 'Diagnóstico primero' },
        { label: 'Entrega', value: 'Blueprint en días' },
        { label: 'Respaldo', value: '30 días acompañado' },
      ]}
    />
  </Surface>
);
