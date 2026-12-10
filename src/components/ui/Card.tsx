import type { ReactNode } from 'react';

interface CardProps {
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}

/** Double-Bezel machined card shell: outer tray + concentric inner surface. */
export function Card({ className = '', innerClassName = '', children }: CardProps) {
  return (
    <div
      className={`rounded-[1.25rem] bg-ink/[0.035] p-1.5 ring-1 ring-rule/75 backdrop-blur-md dark:bg-white/[0.04] ${className}`}
    >
      <div
        className={`flex h-full flex-col rounded-[calc(1.25rem-0.375rem)] border border-rule/70 bg-surface/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-sm dark:bg-surface/85 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ${innerClassName}`}
      >
        {children}
      </div>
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

export function CardBody({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`p-4 sm:p-5 ${className}`}>{children}</div>;
}
