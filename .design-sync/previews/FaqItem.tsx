import { FaqItem, Surface } from '@vertice/design-system';

export const Abierta = () => (
  <Surface tone="white" padding="24px 32px" style={{ maxWidth: 460 }}>
    <FaqItem question="¿Cuánto cuesta un proyecto?" defaultOpen>
      Hablamos de inversión por niveles: proyectos de entrada, de crecimiento y de transformación. El alcance definitivo se define después del diagnóstico.
    </FaqItem>
  </Surface>
);

export const Apiladas = () => (
  <Surface tone="white" padding="24px 32px" style={{ maxWidth: 460 }}>
    <FaqItem question="¿Qué recibo en el diagnóstico?" defaultOpen>
      La Radiografía Empresarial Vértice: dónde pierdes ventas, tiempo y control, y por dónde empezar.
    </FaqItem>
    <FaqItem question="¿Cuánto tarda?">En 24 horas tienes el diagnóstico inicial.</FaqItem>
    <FaqItem question="¿Trabajan fuera de Medellín?">Sí — todo el proceso puede ser remoto.</FaqItem>
  </Surface>
);
