export interface StatItem {
  /** La cifra ("30", "24", "100"). */
  value: string;
  /** Sufijo dorado pequeño ("+", "h", "%"). */
  suffix?: string;
  /** Etiqueta bajo la cifra ("Proyectos ejecutados"). */
  label: string;
}

export interface StatGroupProps {
  items: StatItem[];
  className?: string;
}

/**
 * Fila de cifras del hero: número grande en Playfair blanco con sufijo
 * dorado y etiqueta en mayúsculas. Pensado para superficies oscuras.
 *
 * @example
 * <StatGroup items={[{ value: '30', suffix: '+', label: 'Proyectos ejecutados' }, { value: '24', suffix: 'h', label: 'Diagnóstico inicial' }]} />
 */
export function StatGroup({ items, className }: StatGroupProps) {
  return (
    <div className={`vs-stats${className ? ` ${className}` : ''}`}>
      {items.map((it) => (
        <div key={it.label}>
          <div className="vs-stat-n">
            {it.value}
            {it.suffix ? <em>{it.suffix}</em> : null}
          </div>
          <div className="vs-stat-l">{it.label}</div>
        </div>
      ))}
    </div>
  );
}
