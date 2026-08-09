import { DiamondDivider, Surface } from '@vertice/design-system';

export const SobreMarfil = () => (
  <Surface tone="ivory" padding="36px 40px">
    <DiamondDivider />
  </Surface>
);

export const SobreCarbon = () => (
  <Surface tone="carbon" padding="36px 40px">
    <DiamondDivider onDark />
  </Surface>
);

export const AnchoFijo = () => (
  <Surface tone="ivory" padding="36px 40px" style={{ display: 'flex', justifyContent: 'center' }}>
    <DiamondDivider width="320px" />
  </Surface>
);
