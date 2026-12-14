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
    <div className="rounded-2xl border border-rule bg-surface px-4 py-3">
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
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 font-mono text-xs text-ink-secondary transition-colors hover:bg-inset hover:text-ink"
          >
            {autoRefresh ? (
              <Pause className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
            )}
            <span>{autoRefresh ? `Auto ${secondsToNextSync}d` : 'Jeda'}</span>
          </button>

          {lastUpdated && (
            <span className="hidden font-mono text-xs text-ink-muted sm:inline">
              {lastUpdated.toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </span>
          )}

          <Button
            type="button"
            variant="outline"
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
