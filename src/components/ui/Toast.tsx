import { useCallback, useState } from 'react';
import { CheckCircle, Info, WarningCircle, X } from '@phosphor-icons/react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  type: ToastType;
  title: string;
  description?: string;
}

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback((type: ToastType, title: string, description?: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  return {
    toasts,
    dismiss,
    success: (title: string, description?: string) => push('success', title, description),
    error: (title: string, description?: string) => push('error', title, description),
    info: (title: string, description?: string) => push('info', title, description),
  };
}

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 lg:bottom-4"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const borderClass: Record<ToastType, string> = {
          success: 'border-moss-border',
          error: 'border-terracotta-border',
          info: 'border-steel-border',
        };
        const Icon =
          toast.type === 'success'
            ? CheckCircle
            : toast.type === 'error'
              ? WarningCircle
              : Info;
        const iconColor =
          toast.type === 'success'
            ? 'text-moss-text'
            : toast.type === 'error'
              ? 'text-terracotta-text'
              : 'text-steel-text';

        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 rounded-lg border bg-surface p-3.5 shadow-overlay ${borderClass[toast.type]}`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} weight="fill" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-ink">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-inset hover:text-ink"
              aria-label="Tutup notifikasi"
            >
              <X className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
