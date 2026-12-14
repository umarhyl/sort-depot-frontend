import { useMemo } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  BellRinging,
  CheckCircle,
  ClockCountdown,
  Scales,
  Warehouse,
} from '@phosphor-icons/react';
import type { KapasitasBankSampah } from '../../types/domain';
import { formatKg, formatPercent } from '../../lib/format';
import { Card, CardBody, CardHeader } from '../ui/Card';
import { KategoriBadge } from '../ui/Badge';
import { CapacitySilo, computeCapacityMetrics } from '../ui/CapacityBar';
import { EmptyState } from '../ui/StateBlocks';

interface CapacityMonitorProps {
  slots: KapasitasBankSampah[];
}

export function CapacityMonitor({ slots }: CapacityMonitorProps) {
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
      { bankId: number; bankNama: string; items: KapasitasBankSampah[] }
    >();
    for (const slot of slots) {
      const key = String(slot.bankSampahId);
      const entry = grouped.get(key) ?? {
        bankId: slot.bankSampahId,
        bankNama: slot.namaBank,
        items: [],
      };
      entry.items.push(slot);
      grouped.set(key, entry);
    }

    return {
      warningSlots: warnings,
      groupedByBank: Array.from(grouped.values()),
    };
  }, [slots]);

  return (
    <section
      id="capacity-section"
      aria-label="Denah Silo dan Kapasitas Gudang"
      className="space-y-4"
    >
      {warningSlots.length > 0 && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-[#F0CFA0] bg-[#FCECD0] px-4 py-3.5 text-[#7A3A08] dark:border-copper-border dark:bg-copper-tint dark:text-copper-ink sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <BellRinging className="mt-0.5 h-5 w-5 shrink-0" weight="fill" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-bold">
                {warningSlots.length} slot gudang mencapai ambang batas angkut (&gt;=80%)
              </p>
              <p className="mt-0.5 text-xs opacity-90">
                Segera jadwalkan pengangkutan atau alihkan setoran ke bank sampah lain sebelum silo penuh.
              </p>
            </div>
          </div>
          <Link
            to="/master"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-current/25 bg-white/75 px-3.5 py-1.5 text-xs font-bold transition-colors hover:bg-white dark:bg-surface/80 sm:self-center"
          >
            Kelola Kapasitas
            <ArrowRight className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
          </Link>
        </div>
      )}

      <Card>
        <CardHeader
          title="Denah Silo & Kapasitas Gudang"
          description="Pemantauan volume terisi per jenis sampah. Slot >=80% ditandai prioritas angkut."
          action={
            <div className="flex items-center gap-2">
              {warningSlots.length === 0 && slots.length > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-moss-border bg-moss-tint px-3 py-1 text-xs font-semibold text-moss-ink">
                  <CheckCircle className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
                  Semua Silo Aman
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-inset/70 px-3 py-1 font-mono text-xs font-semibold text-ink-secondary">
                <Scales className="h-3.5 w-3.5 text-moss" weight="bold" aria-hidden="true" />
                {slots.length} Slot Aktif
              </span>
            </div>
          }
        />

        <CardBody className="space-y-6">
          {groupedByBank.length === 0 ? (
            <EmptyState
              icon={<Warehouse className="h-7 w-7" />}
              title="Belum ada slot kapasitas terdaftar"
              description="Tambahkan slot kapasitas bank sampah di halaman Master Data untuk mulai memantau silo."
            />
          ) : (
            groupedByBank.map((group) => (
              <div key={group.bankId} className="space-y-3">
                <div className="flex items-center justify-between border-b border-rule/70 pb-2">
                  <div className="flex items-center gap-2">
                    <Warehouse className="h-4 w-4 text-moss" weight="bold" aria-hidden="true" />
                    <h3 className="font-display text-sm font-bold text-ink">
                      {group.bankNama}
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-ink-muted">
                    {group.items.length} jenis sampah
                  </span>
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {group.items.map((slot) => {
                    const { maks, terisi, sisaKg, pct, isCritical, isWarning } =
                      computeCapacityMetrics(
                        slot.terisiKg,
                        slot.kapasitasMaksKg,
                        slot.persenTerisi
                      );

                    const cardStyle = isCritical
                      ? 'border-terracotta-border bg-terracotta-tint/60'
                      : isWarning
                        ? 'border-[#DFA974] bg-[#FDF5E7] dark:border-copper-border dark:bg-copper-tint/60'
                        : 'border-rule bg-inset/35';

                    return (
                      <div
                        key={slot.id}
                        className={`flex items-center gap-3.5 rounded-2xl border p-3.5 transition-colors ${cardStyle}`}
                      >
                        <CapacitySilo
                          terisiKg={slot.terisiKg}
                          kapasitasMaksKg={slot.kapasitasMaksKg}
                          persenTerisi={slot.persenTerisi}
                        />

                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="truncate font-display text-sm font-bold text-ink">
                            {slot.namaJenis}
                          </p>
                          <p
                            className={`font-mono text-xl font-bold tabular-nums-strict ${
                              isCritical
                                ? 'text-terracotta-text'
                                : isWarning
                                  ? 'text-copper-text'
                                  : 'text-ink'
                            }`}
                          >
                            {formatPercent(pct)}
                          </p>
                          <p className="font-mono text-[11px] text-ink-muted tabular-nums-strict">
                            {formatKg(terisi)} / {formatKg(maks)}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
                          <KategoriBadge kategori={slot.kategori} />
                          <span className="font-mono text-[11px] font-medium text-ink-secondary tabular-nums-strict">
                            Sisa {formatKg(sisaKg)}
                          </span>
                          {isWarning && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                isCritical
                                  ? 'bg-terracotta text-white'
                                  : 'bg-copper text-white'
                              }`}
                            >
                              <ClockCountdown className="h-3 w-3" weight="bold" aria-hidden="true" />
                              {isCritical ? 'Penuh' : 'Angkut'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </CardBody>
      </Card>
    </section>
  );
}
