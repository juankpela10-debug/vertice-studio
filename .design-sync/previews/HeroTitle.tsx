import { HeroTitle, Surface } from '@vertice/design-system';

export const HeroSobreCarbon = () => (
  <Surface tone="carbon" padding="48px 40px">
    <HeroTitle size="hero" onDark as="h1">
      Tu empresa, sin <em>fricción</em>
    </HeroTitle>
  </Surface>
);

export const ShinyDelHero = () => (
  <Surface tone="carbon" padding="48px 40px">
    <HeroTitle size="hero" onDark shiny as="h1">
      Crece con <em>dirección</em>
    </HeroTitle>
  </Surface>
);

export const DisplaySobreClaro = () => (
  <Surface tone="ivory" padding="40px">
    <HeroTitle size="display">
      El método que <em>elimina</em> cuellos de botella
    </HeroTitle>
  </Surface>
);

export const TituloDeCard = () => (
  <Surface tone="ivory" padding="32px 40px">
    <HeroTitle size="title" as="h3">
      Automatización de <em>ventas</em>
    </HeroTitle>
  </Surface>
);
