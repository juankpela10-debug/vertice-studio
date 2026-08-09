import { StatGroup, Surface } from '@vertice/design-system';

export const CifrasDelHero = () => (
  <Surface tone="carbon" padding="32px 36px">
    <StatGroup
      items={[
        { value: '30', suffix: '+', label: 'Proyectos ejecutados' },
        { value: '24', suffix: 'h', label: 'Diagnóstico inicial' },
        { value: '30', label: 'Días de acompañamiento' },
      ]}
    />
  </Surface>
);

export const DosCifras = () => (
  <Surface tone="carbon" padding="32px 36px">
    <StatGroup
      items={[
        { value: '7', suffix: '+', label: 'Sectores atendidos' },
        { value: '100', suffix: '%', label: 'Proyectos con diagnóstico' },
      ]}
    />
  </Surface>
);
