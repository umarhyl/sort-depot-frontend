import { Warning } from '@phosphor-icons/react';
import { formatKg, formatPercent } from '../../lib/format';

interface CapacityBarProps {
  terisiKg: number;
  kapasitasMaksKg: number;
  persenTerisi?: number;
  showNumbers?: boolean;
  compact?: boolean;
}

export function computeCapacityMetrics(
  terisiKg: number,
  kapasitasMaksKg: number,
  persenTerisi?: number
) {
  const maks = Number(kapasitasMaksKg || 0);
  const terisi = Number(terisiKg || 0);
  const sisaKg = Math.max(0, Number((maks - terisi).toFixed(2)));
  const computedPct = maks > 0 ? Math.round((terisi / maks) * 1000) / 10 : 0;
  const pct =
    typeof persenTerisi === 'number' && Number.isFinite(persenTerisi) ? persenTerisi : computedPct;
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
  const barColor = isCritical ? 'bg-terracotta' : isWarning ? 'bg-copper' : 'bg-moss';

  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-semibold text-ink tabular-nums-strict">
          {formatPercent(pct)}
        </span>
        {isWarning ? (
          <span
            className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-semibold ${
              isCritical
                ? 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
                : 'border-copper-border bg-copper-tint text-copper-ink'
            }`}
          >
            <Warning className="h-3 w-3 shrink-0" weight="fill" aria-hidden="true" />
            {isCritical ? 'Hampir Penuh' : 'Perlu Angkut (>=80%)'}
          </span>
        ) : (
          <span className="font-mono text-[11px] text-ink-muted tabular-nums-strict">
            Sisa {formatKg(sisaKg)}
          </span>
        )}
      </div>

      <div
        className={`w-full overflow-hidden rounded-sm border border-rule bg-inset ${
          compact ? 'h-2' : 'h-2.5'
        }`}
        role="progressbar"
        aria-label="Persentase keterisian kapasitas gudang"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full transition-[width] duration-200 ${barColor}`}
          style={{ width: `${clampedWidth}%` }}
        />
      </div>

      {showNumbers && (
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-muted tabular-nums-strict">
          <span>
            Terisi <strong className="font-semibold text-ink">{formatKg(terisi)}</strong> /{' '}
            {formatKg(maks)}
          </span>
          <span>
            Sisa{' '}
            <strong
              className={
                isCritical
                  ? 'font-semibold text-terracotta-text'
                  : isWarning
                    ? 'font-semibold text-copper-text'
                    : 'font-semibold text-ink'
              }
            >
              {formatKg(sisaKg)}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}
