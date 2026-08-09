import { useId } from 'react';
import type { ChangeEventHandler } from 'react';

export interface FormFieldProps {
  /** Etiqueta del campo, en mayúsculas por CSS ("Tu nombre"). */
  label: string;
  /** 'light' (formulario sobre claro) o 'dark' (formulario sobre carbón). */
  tone?: 'light' | 'dark';
  /** Renderiza <textarea> en lugar de <input>. */
  multiline?: boolean;
  type?: 'text' | 'email' | 'tel' | 'url';
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  name?: string;
  onChange?: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  className?: string;
}

/**
 * Campo de formulario de Vértice: etiqueta pequeña en mayúsculas y campo de
 * bordes rectos que se enciende dorado (claro) o champagne (oscuro) al foco.
 *
 * @example
 * <FormField label="Tu WhatsApp" type="tel" placeholder="+57 300 000 0000" tone="dark" />
 */
export function FormField({ label, tone = 'light', multiline = false, type = 'text', placeholder, value, defaultValue, name, onChange, className }: FormFieldProps) {
  const id = useId();
  const cls = ['vs-field', tone === 'dark' ? 'vs-field--dark' : '', className ?? ''].filter(Boolean).join(' ');
  return (
    <div className={cls}>
      <label htmlFor={id}>{label}</label>
      {multiline ? (
        <textarea id={id} placeholder={placeholder} value={value} defaultValue={defaultValue} name={name} onChange={onChange} />
      ) : (
        <input id={id} type={type} placeholder={placeholder} value={value} defaultValue={defaultValue} name={name} onChange={onChange} />
      )}
    </div>
  );
}
