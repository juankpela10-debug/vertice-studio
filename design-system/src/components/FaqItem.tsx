import type { ReactNode } from 'react';

export interface FaqItemProps {
  /** La pregunta, en Playfair. */
  question: string;
  /** La respuesta. */
  children?: ReactNode;
  /** Renderiza el item abierto. */
  defaultOpen?: boolean;
  className?: string;
}

/**
 * Item de FAQ: pregunta en Playfair con el "+" dorado que rota al abrir,
 * respuesta tenue. Se apilan con su borde inferior propio.
 *
 * @example
 * <FaqItem question="¿Cuánto cuesta un proyecto?">El alcance se define después del diagnóstico…</FaqItem>
 */
export function FaqItem({ question, children, defaultOpen = false, className }: FaqItemProps) {
  return (
    <div className={`vs-faq${className ? ` ${className}` : ''}`}>
      <details open={defaultOpen}>
        <summary>{question}</summary>
        <div className="vs-faq-answer">{children}</div>
      </details>
    </div>
  );
}
