import type { ReactNode } from 'react';

interface CardProps {
  className?: string;
  children: ReactNode;
}

export function Card({ className = '', children }: CardProps) {
  return (
    <div className={`rounded-lg border border-rule bg-surface ${className}`}>
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function CardHeader({ title, description, action, className = '' }: CardHeaderProps) {
  return (
    <div
      className={`flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-rule px-4 py-3.5 sm:px-5 sm:py-4 ${className}`}
    >
      <div className="min-w-0 space-y-0.5">
        <h2 className="font-display text-base font-bold text-ink">{title}</h2>
        {description && <p className="text-xs leading-relaxed text-ink-muted">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

export function CardBody({ className = '', children }: CardProps) {
  return <div className={`p-4 sm:p-5 ${className}`}>{children}</div>;
}
