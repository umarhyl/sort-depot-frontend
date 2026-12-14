import { useMemo } from 'react';
import { Link } from 'react-router';
import { BellRinging, CheckCircle, Warehouse, Warning } from '@phosphor-icons/react';
import type { ActorRole, KapasitasBankSampah } from '../../types/domain';
import { formatKategoriLabel, formatKg, formatNumber, formatPercent } from '../../lib/format';
import { Card, CardBody, CardHeader } from '../ui/Card';
import { CapacitySilo, computeCapacityMetrics } from '../ui/CapacityBar';
import { EmptyState } from '../ui/StateBlocks';

interface CapacityMonitorProps {
  slots: KapasitasBankSampah[];
  role?: ActorRole;
}

export function CapacityMonitor({ slots, role = 'PENGURUS' }: CapacityMonitorProps) {
  const { warningSlots, groupedByBank } = useMemo(() => {
    const warnings = slots.filter((slot) => {
      const { isWarning } = computeCapacityMetrics(
        slot.terisiKg,
        slot.kapasitasMaksKg,
        slot.persenTerisi
      );
      return isWarning;
    });

    const grouped = new Map<
      string,
      {
        bankId: number;
        bankNama: string;
        totalTerisi: number;
        totalMaks: number;
        items: KapasitasBankSampah[];
      }
    >();

    for (const slot of slots) {
      const key = String(slot.bankSampahId);
      const entry = grouped.get(key) ?? {
        bankId: slot.bankSampahId,
        bankNama: slot.namaBank,
        totalTerisi: 0,
        totalMaks: 0,
        items: [],
      };
      entry.totalTerisi += Number(slot.terisiKg || 0);
      entry.totalMaks += Number(slot.kapasitasMaksKg || 0);
      entry.items.push(slot);
      grouped.set(key, entry);
    }

    for (const entry of grouped.values()) {
      entry.items.sort((a, b) => {
        const aPct = computeCapacityMetrics(a.terisiKg, a.kapasitasMaksKg, a.persenTerisi).pct;
        const bPct = computeCapacityMetrics(b.terisiKg, b.kapasitasMaksKg, b.persenTerisi).pct;
        return bPct - aPct;
      });
    }

    return {
      warningSlots: warnings,
      groupedByBank: Array.from(grouped.values()),
    };
  }, [slots]);

  return (
    <div id="capacity-section">
      <Card>
        <CardHeader
        title="Denah Silo & Kapasitas Gudang"
        action={
          <div className="flex items-center gap-3 text-xs text-ink-muted">
            {warningSlots.length === 0 && slots.length > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-moss-text">
                <CheckCircle className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
                Semua silo aman
              </span>
            )}
            <span className="font-mono tabular-nums-strict">
              {slots.length} slot aktif
            </span>
          </div>
        }
      />

      <CardBody className="space-y-5">
        {warningSlots.length > 0 && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule border-l-4 border-l-copper bg-surface px-4 py-3"
          >
            <div className="flex items-center gap-2.5 text-sm font-medium text-ink">
              <BellRinging className="h-4 w-4 shrink-0 text-copper-text" weight="fill" aria-hidden="true" />
              <span>{warningSlots.length} slot gudang &gt;= 80%</span>
            </div>
            {role === 'PENGURUS' && (
              <Link
                to="/master"
                className="text-xs font-semibold text-copper-text transition-colors hover:underline"
              >
                Kelola Kapasitas &rarr;
              </Link>
            )}
          </div>
        )}

        {slots.length === 0 ? (
          <EmptyState
            title="Belum ada slot kapasitas pada filter ini"
            description="Reset filter bank sampah atau tambahkan slot kapasitas di menu Kelola Master."
          />
        ) : (
          <div className="space-y-6">
            {groupedByBank.map((group) => (
              <div key={group.bankId} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule/80 pb-2">
                  <div className="flex items-center gap-2">
                    <Warehouse className="h-4 w-4 text-ink-muted" weight="duotone" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-ink">{group.bankNama}</h3>
                  </div>
                  <span className="font-mono text-xs text-ink-muted tabular-nums-strict">
                    {formatKg(group.totalTerisi)} / {formatKg(group.totalMaks)}
                  </span>
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {group.items.map((slot) => {
                    const terisi = Number(slot.terisiKg || 0);
                    const maks = Number(slot.kapasitasMaksKg || 0);
                    const { pct, sisaKg, isWarning, isCritical } = computeCapacityMetrics(
                      terisi,
                      maks,
                      slot.persenTerisi
                    );
                    const kategoriLabel = formatKategoriLabel(slot.kategori);
                    const showKategori =
                      kategoriLabel.toLowerCase() !== slot.namaJenis.trim().toLowerCase();

                    return (
                      <div
                        key={slot.id}
                        className={`flex items-center gap-3.5 rounded-2xl border bg-surface p-3.5 transition-colors ${
                          isCritical
                            ? 'border-terracotta-border'
                            : isWarning
                              ? 'border-copper-border'
                              : 'border-rule'
                        }`}
                      >
                        <CapacitySilo
                          terisiKg={terisi}
                          kapasitasMaksKg={maks}
                          persenTerisi={slot.persenTerisi}
                        />

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-ink">
                              {slot.namaJenis}
                            </p>
                            {showKategori && (
                              <span className="shrink-0 text-[11px] text-ink-muted">
                                {kategoriLabel}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-display text-lg font-extrabold tracking-tight tabular-nums-strict ${
                                isCritical
                                  ? 'text-terracotta-text'
                                  : isWarning
                                    ? 'text-copper-text'
                                    : 'text-ink'
                              }`}
                            >
                              {formatPercent(pct)}
                            </span>

                            {isWarning && (
                              <span
                                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                                  isCritical ? 'text-terracotta-text' : 'text-copper-text'
                                }`}
                              >
                                <Warning className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
                                <span>{isCritical ? 'Penuh' : 'Perlu Angkut'}</span>
                              </span>
                            )}
                          </div>

                          <p className="font-mono text-xs text-ink-muted tabular-nums-strict">
                            {formatNumber(terisi)} / {formatKg(maks)} · Sisa {formatKg(sisaKg)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
        </CardBody>
      </Card>
    </div>
  );
}
