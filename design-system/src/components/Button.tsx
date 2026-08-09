import type { MouseEventHandler, ReactNode } from 'react';

export interface ButtonProps {
  /** 'champagne' (CTA principal sobre oscuro), 'outline' (secundario sobre oscuro), 'ink' (CTA sobre claro), 'gold' (CTA dorado del formulario oscuro), 'whatsapp' (píldora verde WA). */
  variant?: 'champagne' | 'outline' | 'ink' | 'gold' | 'whatsapp';
  /** Si se pasa, renderiza un <a>; si no, un <button>. */
  href?: string;
  /** Ocupa todo el ancho disponible. */
  fullWidth?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler;
  className?: string;
  children?: ReactNode;
}

/**
 * Botón de Vértice. CTAs en mayúsculas con tracking amplio, bordes rectos
 * (radius 0 — salvo la píldora de WhatsApp). 'champagne' y 'outline' están
 * pensados para superficies oscuras; 'ink' y 'gold' para formularios.
 *
 * @example
 * <Button variant="champagne" href="#diagnostico">Iniciar diagnóstico</Button>
 */
export function Button({ variant = 'champagne', href, fullWidth = false, disabled = false, onClick, className, children }: ButtonProps) {
  const cls = ['vs-btn', `vs-btn--${variant}`, fullWidth ? 'vs-btn--full' : '', className ?? '']
    .filter(Boolean)
    .join(' ');
  if (href && !disabled) {
    return (
      <a className={cls} href={href} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <button className={cls} disabled={disabled} onClick={onClick} type="button">
      {children}
    </button>
  );
}
