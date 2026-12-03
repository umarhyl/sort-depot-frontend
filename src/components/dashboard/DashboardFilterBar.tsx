import { Filter, RefreshCw, RotateCcw, Radio } from 'lucide-react';
import { Button } from '../ui/Button';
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
}: DashboardFilterBarProps) {
  const hasFilter = Boolean(bankSampahId || status);

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-card">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <Filter className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
            <span>Filter:</span>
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
              icon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Reset
            </Button>
          )}
        </div>

        {/* Live Telemetry & Manual Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 lg:justify-end lg:border-t-0 lg:pt-0">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800">
              <Radio
                className={`h-3 w-3 ${refreshing ? 'animate-pulse text-emerald-600' : 'text-emerald-600'}`}
                aria-hidden="true"
              />
              {refreshing ? 'Memperbarui data...' : `Auto-refresh ${secondsUntilRefresh} dtk`}
            </span>

            <span className="tabular-nums-strict">
              Pembaruan terakhir:{' '}
              <strong className="font-medium text-slate-700">
                {lastUpdatedAt ? formatDateTime(lastUpdatedAt) : '—'}
              </strong>
            </span>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onManualRefresh}
            loading={refreshing}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Perbarui
          </Button>
        </div>
      </div>
    </div>
  );
}
