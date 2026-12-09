import type { ReactNode } from 'react';
import { ArrowClockwise, Tray, WarningCircle } from '@phosphor-icons/react';
import { Button } from './Button';

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-inset ${className}`} aria-hidden="true" />;
}

export function TableSkeleton({
  rows = 5,
  columns = 5,
  label = 'Memuat data tabel...',
}: {
  rows?: number;
  columns?: number;
  label?: string;
}) {
  return (
    <div role="status" aria-busy="true" className="divide-y divide-rule">
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="grid gap-4 px-5 py-4"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: columns }).map((__, colIdx) => (
            <SkeletonBlock key={colIdx} className="h-4 w-full max-w-[160px]" />
          ))}
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-md border border-rule bg-inset text-ink-secondary"
        aria-hidden="true"
      >
        {icon ?? <Tray className="h-5 w-5" weight="duotone" />}
      </div>
      <h3 className="font-display text-sm font-bold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  code?: string;
  onRetry?: () => void;
  retrying?: boolean;
}

export function ErrorState({
  title = 'Gagal memuat data',
  message,
  code,
  onRetry,
  retrying = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-lg border border-terracotta-border bg-terracotta-tint px-6 py-10 text-center"
    >
      <div
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-md border border-terracotta-border bg-surface text-terracotta-text"
        aria-hidden="true"
      >
        <WarningCircle className="h-5 w-5" weight="duotone" />
      </div>
      <h3 className="font-display text-sm font-bold text-terracotta-ink">{title}</h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-terracotta-ink">{message}</p>
      {code && (
        <span className="mt-2 rounded border border-terracotta-border bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-terracotta-text">
          {code}
        </span>
      )}
      {onRetry && (
        <div className="mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            loading={retrying}
            icon={<ArrowClockwise className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Coba Muat Ulang
          </Button>
        </div>
      )}
    </div>
  );
}
