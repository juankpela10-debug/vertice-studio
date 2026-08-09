import { ProcessTimeline, Surface } from '@vertice/design-system';

const pasos = [
  { title: 'Primer contacto', description: 'Antes de hablar de tecnología entendemos tu negocio — ahí están las oportunidades que no se ven.', active: true },
  { title: 'Diagnóstico', description: 'El Vértice AI Opportunity Scan analiza cómo vendes, cómo atiendes y dónde se pierde tiempo.', active: true },
  { title: 'Blueprint de Transformación', description: 'Plan de acción con procesos rediseñados, alcance, prioridades e inversión.' },
  { title: 'Implementación medible', description: 'Entrada en días, crecimiento en semanas, transformación por fases.' },
];

export const SobreMarfil = () => (
  <Surface tone="ivory" padding="40px">
    <ProcessTimeline steps={pasos} />
  </Surface>
);

export const SobreCarbon = () => (
  <Surface tone="carbon" padding="40px">
    <ProcessTimeline steps={pasos} onDark />
  </Surface>
);
