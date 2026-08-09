import type { ReactNode } from 'react';

export interface SectorCardProps {
  /** Número de orden ("01", "02"…), en champagne. */
  num: string;
  /** Nombre del sector o servicio. */
  title: string;
  /** Descripción corta. */
  children?: ReactNode;
  className?: string;
}

/**
 * Celda de la banda oscura de sectores: número champagne, título Playfair
 * blanco y descripción tenue, sobre carbón. Se compone en una grilla con
 * separación de 1px (el fondo de la grilla hace de línea).
 *
 * @example
 * <SectorCard num="01" title="Inmobiliarias">Captación y calificación de leads sin fricción.</SectorCard>
 */
export function SectorCard({ num, title, children, className }: SectorCardProps) {
  return (
    <div className={`vs-sector-card${className ? ` ${className}` : ''}`}>
      <div className="vs-sector-num">{num}</div>
      <h3>{title}</h3>
      {children ? <p>{children}</p> : null}
    </div>
  );
}
