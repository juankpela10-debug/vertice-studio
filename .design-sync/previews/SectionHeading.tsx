import { SectionHeading, Surface } from '@vertice/design-system';

export const SobreClaro = () => (
  <Surface tone="ivory" padding="40px">
    <SectionHeading eyebrow="El framework">
      Diagnóstico primero. <em>Tecnología</em> después.
    </SectionHeading>
  </Surface>
);

export const SobreCarbon = () => (
  <Surface tone="carbon" padding="40px">
    <SectionHeading eyebrow="Hablemos" onDark>
      Tu empresa merece <em>dirección</em>
    </SectionHeading>
  </Surface>
);
