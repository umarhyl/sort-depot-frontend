import { AlertTriangle } from 'lucide-react';
import { formatKg, formatPercent } from '../../lib/format';

interface CapacityBarProps {
  terisiKg: number;
  kapasitasMaksKg: number;
  persenTerisi?: number;
  showNumbers?: boolean;
  compact?: boolean;
}

export function computeCapacityMetrics(terisiKg: number, kapasitasMaksKg: number, persenTerisi?: number) {
  const maks = Number(kapasitasMaksKg || 0);
  const terisi = Number(terisiKg || 0);
  const sisaKg = Math.max(0, Number((maks - terisi).toFixed(2)));
  const computedPct = maks > 0 ? Math.round((terisi / maks) * 1000) / 10 : 0;
  const pct = typeof persenTerisi === 'number' && Number.isFinite(persenTerisi) ? persenTerisi : computedPct;
  const isCritical = pct >= 95;
  const isWarning = pct >= 80;
  return { maks, terisi, sisaKg, pct, isCritical, isWarning };
}

export function CapacityBar({
  terisiKg,
  kapasitasMaksKg,
  persenTerisi,
  showNumbers = true,
  compact = false,
}: CapacityBarProps) {
  const { maks, terisi, sisaKg, pct, isCritical, isWarning } = computeCapacityMetrics(
    terisiKg,
    kapasitasMaksKg,
    persenTerisi
  );

  const clampedWidth = Math.min(100, Math.max(0, pct));
  const barColor = isCritical
    ? 'bg-rose-600'
    : isWarning
    ? 'bg-amber-500'
    : 'bg-brand-600';

  const trackColor = isCritical
    ? 'bg-rose-100'
    : isWarning
    ? 'bg-amber-100'
    : 'bg-slate-100';

  return (
    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="tabular-nums-strict font-semibold text-slate-800">
          {formatPercent(pct)}
        </span>
        {isWarning ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              isCritical ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
            }`}
          >
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            {isCritical ? 'Hampir Penuh' : 'Peringatan ≥80%'}
          </span>
        ) : (
          <span className="text-[11px] text-slate-500">Sisa {formatKg(sisaKg)}</span>
        )}
      </div>

      <div
        className={`w-full overflow-hidden rounded-full ${trackColor} ${compact ? 'h-1.5' : 'h-2'}`}
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${clampedWidth}%` }}
        />
      </div>

      {showNumbers && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums-strict">
          <span>
            Terisi <strong className="font-medium text-slate-700">{formatKg(terisi)}</strong> / {formatKg(maks)}
          </span>
          <span>
            Sisa <strong className={isWarning ? 'font-semibold text-amber-800' : 'font-medium text-slate-700'}>{formatKg(sisaKg)}</strong>
          </span>
        </div>
      )}
    </div>
  );
}
