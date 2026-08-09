import type { ReactNode } from 'react';

export interface HeroTitleProps {
  /** Escala del titular: 'hero' (portada), 'display' (título de sección), 'title' (título de card/fila). */
  size?: 'hero' | 'display' | 'title';
  /** true sobre fondos oscuros: el texto pasa a blanco y la itálica <em> a champagne. */
  onDark?: boolean;
  /** Aplica el barrido dorado animado ("shiny") a los <em> hijos. */
  shiny?: boolean;
  /** Etiqueta HTML a renderizar. */
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  /** El texto. La palabra que carga el peso va en <em> — patrón firma de la marca (itálica dorada/champagne, una vez por titular). */
  children?: ReactNode;
}

/**
 * El titular Playfair Display 900 de Vértice. El patrón firma de la marca:
 * la palabra clave del titular va envuelta en <em> y se pinta en itálica
 * dorada (sobre claro) o champagne (sobre oscuro).
 *
 * @example
 * <HeroTitle size="hero" onDark>Eliminamos los <em>cuellos de botella</em></HeroTitle>
 */
export function HeroTitle({ size = 'display', onDark = false, shiny = false, as = 'h2', className, children }: HeroTitleProps) {
  const Tag = as;
  const cls = [
    'vs-title',
    `vs-title--${size}`,
    onDark ? 'vs-title--dark' : '',
    shiny ? 'vs-title--shiny' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return <Tag className={cls}>{children}</Tag>;
}
