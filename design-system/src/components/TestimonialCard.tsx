import type { ReactNode } from 'react';

export interface TestimonialCardProps {
  /** La cita. Las frases clave pueden ir en <strong>. */
  quote: ReactNode;
  /** Iniciales para el avatar ("LM"). */
  initials: string;
  /** Nombre del cliente. */
  name: string;
  /** Cargo / empresa. */
  role: string;
  /** Resultado medible opcional, mostrado como badge dorado ("+40% ventas"). */
  result?: string;
  className?: string;
}

/**
 * Card de testimonio sobre superficie clara: comilla Playfair dorada,
 * cita ligera, separador dorado y autor con avatar de iniciales.
 *
 * @example
 * <TestimonialCard quote={<>Dejamos de perder <strong>los pedidos de la noche</strong>.</>} initials="LM" name="Lilí Marín" role="Lilika Shop" result="+40% pedidos" />
 */
export function TestimonialCard({ quote, initials, name, role, result, className }: TestimonialCardProps) {
  return (
    <div className={`vs-test-card${className ? ` ${className}` : ''}`}>
      <div className="vs-test-mark">{'“'}</div>
      <p className="vs-test-quote">{quote}</p>
      <div className="vs-test-sep" />
      <div className="vs-test-author">
        <div className="vs-test-avatar">{initials}</div>
        <div>
          <div className="vs-test-name">{name}</div>
          <div className="vs-test-role">{role}</div>
        </div>
        {result ? <div className="vs-test-badge">{result}</div> : null}
      </div>
    </div>
  );
}
