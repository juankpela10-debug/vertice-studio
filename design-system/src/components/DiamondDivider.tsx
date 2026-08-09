export interface DiamondDividerProps {
  /** true sobre fondos oscuros: glifo champagne y líneas tenues blancas. */
  onDark?: boolean;
  /** Ancho CSS del divisor (ej. '320px'); por defecto ocupa el contenedor. */
  width?: string;
  className?: string;
}

/**
 * Separador editorial de Vértice: el glifo ✦ (el mismo de los trust items y
 * el ticker de la landing) centrado entre dos líneas finas. Dorado sobre
 * claro, champagne sobre oscuro.
 *
 * @example
 * <DiamondDivider width="320px" />
 */
export function DiamondDivider({ onDark = false, width, className }: DiamondDividerProps) {
  return (
    <div
      className={`vs-divider${onDark ? ' vs-divider--dark' : ''}${className ? ` ${className}` : ''}`}
      style={width ? { width } : undefined}
      role="separator"
    >
      <span aria-hidden="true">✦</span>
    </div>
  );
}
