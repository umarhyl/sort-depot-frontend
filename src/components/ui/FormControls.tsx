import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { WarningCircle } from '@phosphor-icons/react';

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export function FormField({ label, htmlFor, required, hint, error, children }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-ink-secondary">
        {label}
        {required && (
          <span className="ml-1 text-terracotta-text" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-terracotta-text">
          <WarningCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

const baseInputClasses =
  'min-h-[44px] sm:min-h-[40px] w-full rounded-xl border bg-inset/45 px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted transition-colors duration-150 hover:border-ink-muted focus:bg-surface disabled:bg-inset disabled:text-ink-muted';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export function Input({ hasError, className = '', ...props }: InputProps) {
  return (
    <input
      aria-invalid={hasError || undefined}
      className={`${baseInputClasses} ${
        hasError ? 'border-terracotta' : 'border-rule-strong'
      } ${className}`}
      {...props}
    />
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export function Select({ hasError, className = '', children, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={hasError || undefined}
      className={`${baseInputClasses} ${
        hasError ? 'border-terracotta' : 'border-rule-strong'
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export function Textarea({ hasError, className = '', ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={hasError || undefined}
      className={`${baseInputClasses} min-h-[88px] resize-y ${
        hasError ? 'border-terracotta' : 'border-rule-strong'
      } ${className}`}
      {...props}
    />
  );
}
