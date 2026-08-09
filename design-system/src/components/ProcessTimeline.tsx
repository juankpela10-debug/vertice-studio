export interface ProcessStep {
  /** Número de orden ("01"); si se omite se numera automáticamente. */
  num?: string;
  /** Título del paso, en Playfair. */
  title: string;
  /** Descripción corta del paso. */
  description?: string;
  /** true → el punto se enciende en dorado (claro) o champagne (oscuro). */
  active?: boolean;
}

export interface ProcessTimelineProps {
  steps: ProcessStep[];
  /** true sobre fondos oscuros: línea tenue, puntos grafito y acento champagne. */
  onDark?: boolean;
  className?: string;
}

/**
 * La espina del Método Vértice: línea vertical con punto circular por paso
 * (el punto se enciende dorado al activarse — mismo lenguaje del punto del
 * AvailBadge), número con tracking, título Playfair y descripción tenue.
 *
 * @example
 * <ProcessTimeline steps={[
 *   { title: 'Primer contacto', description: 'Entendemos tu negocio antes de hablar de tecnología.', active: true },
 *   { title: 'Diagnóstico', description: 'El Scan analiza cómo vendes y dónde se pierde tiempo.' },
 * ]} />
 */
export function ProcessTimeline({ steps, onDark = false, className }: ProcessTimelineProps) {
  return (
    <div className={`vs-timeline${onDark ? ' vs-timeline--dark' : ''}${className ? ` ${className}` : ''}`}>
      <div className="vs-timeline-track" aria-hidden="true" />
      {steps.map((step, i) => (
        <div key={step.title} className={`vs-timeline-step${step.active ? ' vs-timeline-step--active' : ''}`}>
          <div className="vs-timeline-dot" aria-hidden="true" />
          <div className="vs-timeline-num">{step.num ?? String(i + 1).padStart(2, '0')}</div>
          <div className="vs-timeline-title">{step.title}</div>
          {step.description ? <div className="vs-timeline-desc">{step.description}</div> : null}
        </div>
      ))}
    </div>
  );
}
