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
      className={`rounded-[1.5rem] border border-rule/80 bg-surface shadow-[0_6px_24px_-12px_rgba(41,71,53,0.1)] dark:shadow-none ${className}`}
    >
      <div className={`flex h-full flex-col rounded-[calc(1.5rem-1px)] ${innerClassName}`}>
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
