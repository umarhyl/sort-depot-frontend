import { Warning } from '@phosphor-icons/react';
import { computeCapacityMetrics, formatKg, formatPercent } from '../../lib/format';

export { computeCapacityMetrics };

interface CapacityBarProps {
  terisiKg: number;
  kapasitasMaksKg: number;
  persenTerisi?: number;
  showNumbers?: boolean;
  compact?: boolean;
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

  const clampedScale = Math.min(1, Math.max(0, pct / 100));
  const barColor = isCritical ? 'bg-terracotta' : isWarning ? 'bg-copper' : 'bg-moss';

  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-semibold text-ink tabular-nums-strict">
          {formatPercent(pct)}
        </span>
        {isWarning ? (
          <span
            className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${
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
        className={`relative w-full overflow-hidden rounded-full border border-rule bg-inset ${
          compact ? 'h-2' : 'h-2.5'
        }`}
        role="progressbar"
        aria-label="Persentase keterisian kapasitas gudang"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full w-full origin-left transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${barColor} ${
            isWarning ? 'sd-bar-warning' : ''
          }`}
          style={{ transform: `scaleX(${clampedScale})` }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[80%] w-px bg-rule-strong/70"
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

/** Vertical warehouse silo gauge using GPU scaleY transform + 80% threshold marker. */
export function CapacitySilo({
  terisiKg,
  kapasitasMaksKg,
  persenTerisi,
}: {
  terisiKg: number;
  kapasitasMaksKg: number;
  persenTerisi?: number;
}) {
  const { pct, isCritical, isWarning } = computeCapacityMetrics(
    terisiKg,
    kapasitasMaksKg,
    persenTerisi
  );
  const clampedScale = Math.min(1, Math.max(0, pct / 100));
  const barColor = isCritical ? 'bg-terracotta' : isWarning ? 'bg-copper' : 'bg-moss';

  return (
    <div
      className="relative h-16 w-8 shrink-0 overflow-hidden rounded-xl border border-rule-strong/50 bg-inset/80"
      role="progressbar"
      aria-label="Level silo kapasitas gudang"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`absolute inset-0 origin-bottom transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${barColor} ${
          isWarning ? 'sd-bar-warning' : ''
        }`}
        style={{ transform: `scaleY(${clampedScale})` }}
      />
      {/* 80% horizontal warning level */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[80%] border-t border-dashed border-ink/45 dark:border-white/45"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[50%] border-t border-rule/60"
      />
    </div>
  );
}
