import { TestimonialCard, Surface } from '@vertice/design-system';

export const ConResultado = () => (
  <Surface tone="bg" padding="28px" style={{ maxWidth: 420 }}>
    <TestimonialCard
      quote={<>Dejamos de perder <strong>los pedidos de la noche</strong>. El catálogo responde solo y nosotros despachamos.</>}
      initials="LM"
      name="Lilí Marín"
      role="Lilika Shop"
      result="+40% pedidos"
    />
  </Surface>
);

export const Minimo = () => (
  <Surface tone="bg" padding="28px" style={{ maxWidth: 420 }}>
    <TestimonialCard
      quote={<>El diagnóstico nos mostró en una semana lo que llevábamos <strong>un año sin ver</strong>.</>}
      initials="DR"
      name="Diego Restrepo"
      role="Diamond Inmobiliaria"
    />
  </Surface>
);
