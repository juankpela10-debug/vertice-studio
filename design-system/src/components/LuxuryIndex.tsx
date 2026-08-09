export interface LuxuryIndexItem {
  /** Etiqueta pequeña en champagne ("Método", "Entrega"). */
  label: string;
  /** Valor en Playfair blanco ("Diagnóstico en 24h"). */
  value: string;
}

export interface LuxuryIndexProps {
  /** Tres entradas es la composición canónica de la landing. */
  items: LuxuryIndexItem[];
  className?: string;
}

/**
 * Franja de índice sobre carbón: tres celdas separadas por líneas finas,
 * etiqueta champagne arriba y valor en Playfair. El "luxury index" del hero.
 *
 * @example
 * <LuxuryIndex items={[{ label: 'Método', value: 'Diagnóstico primero' }, { label: 'Entrega', value: 'Blueprint en días' }, { label: 'Respaldo', value: '30 días acompañado' }]} />
 */
export function LuxuryIndex({ items, className }: LuxuryIndexProps) {
  return (
    <div className={`vs-index${className ? ` ${className}` : ''}`} style={items.length !== 3 ? { gridTemplateColumns: `repeat(${items.length},minmax(0,1fr))` } : undefined}>
      {items.map((it) => (
        <div key={it.label}>
          <span>{it.label}</span>
          <strong>{it.value}</strong>
        </div>
      ))}
    </div>
  );
}
