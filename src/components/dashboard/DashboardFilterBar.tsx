import {
  ArrowClockwise,
  ArrowCounterClockwise,
  Broadcast,
  Funnel,
  Pause,
  Play,
} from '@phosphor-icons/react';
import { Button } from '../ui/Button';
import { Card, CardBody } from '../ui/Card';
import { Select } from '../ui/FormControls';
import { formatDateTime, formatStatusLabel } from '../../lib/format';
import { STATUS_OPTIONS, type StatusSetoran } from '../../types/domain';

export interface BankOptionItem {
  id: number;
  nama: string;
  aktif?: boolean;
}

interface DashboardFilterBarProps {
  bankSampahId: string;
  status: StatusSetoran | '';
  bankOptions: BankOptionItem[];
  onBankChange: (value: string) => void;
  onStatusChange: (value: StatusSetoran | '') => void;
  onReset: () => void;
  onManualRefresh: () => void;
  refreshing: boolean;
  lastUpdatedAt: string | null;
  secondsUntilRefresh: number;
  autoRefreshPaused: boolean;
  onToggleAutoRefresh: () => void;
}

export function DashboardFilterBar({
  bankSampahId,
  status,
  bankOptions,
  onBankChange,
  onStatusChange,
  onReset,
  onManualRefresh,
  refreshing,
  lastUpdatedAt,
  secondsUntilRefresh,
  autoRefreshPaused,
  onToggleAutoRefresh,
}: DashboardFilterBarProps) {
  const hasFilter = Boolean(bankSampahId || status);

  return (
    <Card>
      <CardBody className="py-3.5">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
            <Funnel className="h-4 w-4 text-moss-text" weight="duotone" aria-hidden="true" />
            <span>Saring:</span>
          </div>

          <div className="w-full sm:w-56">
            <Select
              aria-label="Filter Bank Sampah"
              value={bankSampahId}
              onChange={(e) => onBankChange(e.target.value)}
            >
              <option value="">Semua Bank Sampah</option>
              {bankOptions.map((bank) => (
                <option key={bank.id} value={String(bank.id)}>
                  {bank.nama}
                  {bank.aktif === false ? ' (Nonaktif)' : ''}
                </option>
              ))}
            </Select>
          </div>

          <div className="w-full sm:w-44">
            <Select
              aria-label="Filter Status Setoran"
              value={status}
              onChange={(e) => onStatusChange(e.target.value as StatusSetoran | '')}
            >
              <option value="">Semua Status</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {formatStatusLabel(opt)}
                </option>
              ))}
            </Select>
          </div>

          {hasFilter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              icon={<ArrowCounterClockwise className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Reset
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-dashed border-rule pt-3 lg:justify-end lg:border-t-0 lg:pt-0">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-ink-muted">
            <button
              type="button"
              onClick={onToggleAutoRefresh}
              aria-pressed={autoRefreshPaused}
              title={
                autoRefreshPaused
                  ? 'Lanjutkan pembaruan otomatis tiap 15 detik'
                  : 'Jeda pembaruan otomatis 15 detik'
              }
              className={`inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                autoRefreshPaused
                  ? 'border-rule-strong bg-inset text-ink-secondary hover:bg-surface'
                  : 'border-moss-border bg-moss-tint text-moss-ink hover:opacity-90'
              }`}
            >
              {autoRefreshPaused ? (
                <Play className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
              ) : (
                <Broadcast className="h-3.5 w-3.5 shrink-0" weight="duotone" aria-hidden="true" />
              )}
              <span className="font-mono tabular-nums-strict">
                {autoRefreshPaused
                  ? 'Auto-refresh dijeda'
                  : refreshing
                    ? 'Menyinkronkan...'
                    : `Sync ${secondsUntilRefresh} dtk`}
              </span>
              {!autoRefreshPaused && (
                <Pause className="ml-0.5 h-3 w-3 shrink-0" weight="bold" aria-hidden="true" />
              )}
            </button>

            <span className="font-mono text-[11px] tabular-nums-strict">
              Terakhir:{' '}
              <strong className="font-semibold text-ink">
                {lastUpdatedAt ? formatDateTime(lastUpdatedAt) : 'Belum dimuat'}
              </strong>
            </span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onManualRefresh}
            loading={refreshing}
            icon={<ArrowClockwise className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Perbarui
          </Button>
        </div>
        </div>
      </CardBody>
    </Card>
  );
}
