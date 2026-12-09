import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { CircleNotch } from '@phosphor-icons/react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'warning';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-moss text-white border border-moss hover:bg-moss-hover active:bg-moss-hover',
  secondary:
    'bg-ink text-canvas border border-ink hover:opacity-90 active:opacity-80',
  outline:
    'bg-surface text-ink border border-rule-strong hover:bg-inset active:bg-inset',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-inset hover:text-ink active:bg-inset',
  danger:
    'bg-terracotta text-white border border-terracotta hover:bg-terracotta-hover active:bg-terracotta-hover',
  warning:
    'bg-copper text-white border border-copper hover:bg-copper-hover active:bg-copper-hover',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] sm:min-h-[36px] px-3 text-xs gap-1.5 rounded-md',
  md: 'min-h-[44px] sm:min-h-[40px] px-4 text-sm gap-2 rounded-md',
  lg: 'min-h-[46px] px-5 text-sm gap-2 rounded-md',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center whitespace-nowrap font-semibold transition-colors duration-150 disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <CircleNotch className="h-4 w-4 shrink-0 animate-spin" weight="bold" aria-hidden="true" />
      ) : (
        icon
      )}
      {children}
    </button>
  );
}
