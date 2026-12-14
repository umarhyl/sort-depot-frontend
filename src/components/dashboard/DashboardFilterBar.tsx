import { ArrowsClockwise, Pause, Play, X } from '@phosphor-icons/react';
import type { BankSampah, StatusSetoran } from '../../types/domain';
import { Button } from '../ui/Button';
import { Select } from '../ui/FormControls';

interface DashboardFilterBarProps {
  banks: BankSampah[];
  bankId: string;
  status: '' | StatusSetoran;
  onBankChange: (bankId: string) => void;
  onStatusChange: (status: '' | StatusSetoran) => void;
  onReset: () => void;
  onRefresh: () => void;
  refreshing: boolean;
  lastUpdated: Date | null;
  autoRefresh: boolean;
  onToggleAutoRefresh: () => void;
  secondsToNextSync: number;
}

export function DashboardFilterBar({
  banks,
  bankId,
  status,
  onBankChange,
  onStatusChange,
  onReset,
  onRefresh,
  refreshing,
  lastUpdated,
  autoRefresh,
  onToggleAutoRefresh,
  secondsToNextSync,
}: DashboardFilterBarProps) {
  const hasActiveFilter = Boolean(bankId || status);

  return (
    <div className="relative z-10 rounded-[1.5rem] border border-rule/85 bg-surface px-4 py-3.5 shadow-[0_10px_28px_-16px_rgba(41,71,53,0.14)] dark:shadow-none sm:px-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid flex-1 gap-2.5 sm:grid-cols-2 lg:max-w-xl">
          <div>
            <label htmlFor="dash-bank-filter" className="sr-only">
              Filter Bank Sampah
            </label>
            <Select
              id="dash-bank-filter"
              value={bankId}
              onChange={(e) => onBankChange(e.target.value)}
            >
              <option value="">Semua Bank Sampah</option>
              {banks.map((bank) => (
                <option key={bank.id} value={String(bank.id)}>
                  {bank.nama}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label htmlFor="dash-status-filter" className="sr-only">
              Filter Status Setoran
            </label>
            <Select
              id="dash-status-filter"
              value={status}
              onChange={(e) => onStatusChange(e.target.value as '' | StatusSetoran)}
            >
              <option value="">Semua Status</option>
              <option value="DIAJUKAN">Diajukan (Menunggu)</option>
              <option value="DISETUJUI">Disetujui</option>
              <option value="SELESAI">Selesai</option>
              <option value="DITOLAK">Ditolak</option>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasActiveFilter && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReset}
              icon={<X className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
            >
              Reset
            </Button>
          )}

          <button
            type="button"
            onClick={onToggleAutoRefresh}
            aria-pressed={autoRefresh}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
              autoRefresh
                ? 'border-moss-border bg-moss-tint text-moss-ink'
                : 'border-rule bg-inset/60 text-ink-secondary hover:bg-inset'
            }`}
          >
            {autoRefresh ? (
              <Pause className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
            )}
            <span>
              {autoRefresh ? `Sync ${secondsToNextSync}d` : 'Sync Jeda'}
            </span>
          </button>

          {lastUpdated && (
            <span className="hidden font-mono text-[11px] text-ink-muted sm:inline">
              Terakhir{' '}
              {lastUpdated.toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </span>
          )}

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onRefresh}
            loading={refreshing}
            icon={<ArrowsClockwise className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
          >
            Perbarui
          </Button>
        </div>
      </div>
    </div>
  );
}
