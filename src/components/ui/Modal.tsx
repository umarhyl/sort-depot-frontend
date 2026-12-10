import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Warning, X } from '@phosphor-icons/react';
import { Button } from './Button';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  footer?: ReactNode;
}

const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
}: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="sd-backdrop-in fixed inset-0 bg-ink/55 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`sd-modal-in relative z-10 w-full ${sizeClasses[size]} rounded-[1.35rem] bg-ink/[0.06] p-1.5 shadow-overlay ring-1 ring-rule-strong/80 dark:bg-white/[0.06]`}
      >
        <div className="overflow-hidden rounded-[calc(1.35rem-0.375rem)] border border-rule/80 bg-surface">
          <div className="flex items-start justify-between gap-4 border-b border-dashed border-rule px-5 py-4">
            <div className="min-w-0 space-y-0.5">
              <h3 id={titleId} className="font-display text-base font-bold text-ink">
                {title}
              </h3>
              {description && <p className="text-xs text-ink-muted">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] shrink-0 items-center justify-center rounded-full border border-transparent text-ink-secondary transition-colors hover:border-rule hover:bg-inset hover:text-ink"
              aria-label="Tutup dialog"
            >
              <X className="h-4 w-4" weight="bold" aria-hidden="true" />
            </button>
          </div>

          <div className="max-h-[75vh] overflow-y-auto px-5 py-5">{children}</div>

          {footer && (
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-rule bg-inset/60 px-5 py-3.5">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  variant = 'danger',
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => undefined : onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
            variant === 'danger'
              ? 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
              : variant === 'warning'
                ? 'border-copper-border bg-copper-tint text-copper-ink'
                : 'border-moss-border bg-moss-tint text-moss-ink'
          }`}
          aria-hidden="true"
        >
          <Warning className="h-4 w-4" weight="fill" />
        </div>
        <div className="text-sm leading-relaxed text-ink-secondary">{message}</div>
      </div>
    </Modal>
  );
}
