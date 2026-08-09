import type { CSSProperties, ReactNode } from 'react';

export interface SurfaceProps {
  /** Fondo de marca: 'ivory' (base del sitio), 'white', 'bg' (crema), 'carbon' (hero/CTA), 'carbon2' (bandas oscuras), 'dark' (carbón de marca). */
  tone?: 'ivory' | 'white' | 'bg' | 'carbon' | 'carbon2' | 'dark';
  /** Padding CSS opcional (ej. '96px 48px' para una sección). */
  padding?: string;
  style?: CSSProperties;
  className?: string;
  children?: ReactNode;
}

/**
 * Superficie base de Vértice: fija la tipografía DM Sans y el fondo de marca.
 * Toda composición debe vivir dentro de una Surface — es lo que da el
 * contraste correcto (texto blanco sobre carbón, tinta sobre marfil).
 */
export function Surface({ tone = 'ivory', padding, style, className, children }: SurfaceProps) {
  const toneClass = tone === 'ivory' ? '' : ` vs-surface--${tone}`;
  return (
    <div
      className={`vs-surface${toneClass}${className ? ` ${className}` : ''}`}
      style={padding ? { padding, ...style } : style}
    >
      {children}
    </div>
  );
}
