export interface AvailBadgeProps {
  /** El texto del badge, en mayúsculas por CSS (ej. "2 cupos de diagnóstico esta semana"). */
  children: string;
  /** 'dark' (borde champagne sobre carbón — el del hero) o 'light' (borde dorado sobre claro). */
  tone?: 'dark' | 'light';
  /** true → punto verde "en línea" (agente activo); false → punto champagne. */
  live?: boolean;
  className?: string;
}

/**
 * Badge de disponibilidad/urgencia con punto parpadeante — el "avail-tag"
 * del hero de la landing.
 *
 * @example
 * <AvailBadge live>Diagnóstico Estratégico en línea</AvailBadge>
 */
export function AvailBadge({ children, tone = 'dark', live = false, className }: AvailBadgeProps) {
  const cls = ['vs-badge', tone === 'light' ? 'vs-badge--light' : '', className ?? ''].filter(Boolean).join(' ');
  return (
    <div className={cls}>
      <i className={`vs-badge-dot${live ? ' vs-badge-dot--live' : ''}`} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
