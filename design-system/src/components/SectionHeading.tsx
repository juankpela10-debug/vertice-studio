import type { ReactNode } from 'react';
import { HeroTitle } from './HeroTitle';

export interface SectionHeadingProps {
  /** Texto del eyebrow (la etiqueta dorada en mayúsculas con la línea, ej. "El framework"). */
  eyebrow: string;
  /** true sobre fondos oscuros. */
  onDark?: boolean;
  className?: string;
  /** El titular de la sección. La palabra clave va en <em>. */
  children?: ReactNode;
}

/**
 * Cabecera de sección de Vértice: eyebrow dorado en mayúsculas con línea,
 * seguido del titular display en Playfair.
 *
 * @example
 * <SectionHeading eyebrow="El framework">Diagnóstico primero. <em>Tecnología</em> después.</SectionHeading>
 */
export function SectionHeading({ eyebrow, onDark = false, className, children }: SectionHeadingProps) {
  return (
    <div className={`vs-section-heading${className ? ` ${className}` : ''}`}>
      <div className={`vs-eyebrow${onDark ? ' vs-eyebrow--dark' : ''}`}>{eyebrow}</div>
      <HeroTitle size="display" onDark={onDark} as="h2">
        {children}
      </HeroTitle>
    </div>
  );
}
