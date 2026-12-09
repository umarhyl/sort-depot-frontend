import { Link } from 'react-router';
import { Buildings, Truck, Warehouse, Warning } from '@phosphor-icons/react';
import { Card, CardBody, CardHeader } from '../ui/Card';
import { Badge, KategoriBadge } from '../ui/Badge';
import { CapacityBar } from '../ui/CapacityBar';
import { EmptyState } from '../ui/StateBlocks';
import { formatKg, formatPercent } from '../../lib/format';
import type { ActorRole, KapasitasBankSampah } from '../../types/domain';

interface CapacityMonitorProps {
  items: KapasitasBankSampah[];
  role: ActorRole;
}

interface BankGroup {
  bankSampahId: number;
  namaBank: string;
  slots: KapasitasBankSampah[];
  totalTerisi: number;
  totalMaks: number;
  warningCount: number;
}

export function CapacityMonitor({ items, role }: CapacityMonitorProps) {
  const warningItems = items.filter((item) => item.persenTerisi >= 80);

  const groupedMap = new Map<number, BankGroup>();
  for (const item of items) {
    const existing = groupedMap.get(item.bankSampahId);
    if (existing) {
      existing.slots.push(item);
      existing.totalTerisi += item.terisiKg;
      existing.totalMaks += item.kapasitasMaksKg;
      if (item.persenTerisi >= 80) existing.warningCount += 1;
    } else {
      groupedMap.set(item.bankSampahId, {
        bankSampahId: item.bankSampahId,
        namaBank: item.namaBank,
        slots: [item],
        totalTerisi: item.terisiKg,
        totalMaks: item.kapasitasMaksKg,
        warningCount: item.persenTerisi >= 80 ? 1 : 0,
      });
    }
  }

  const groups = Array.from(groupedMap.values())
    .map((group) => ({
      ...group,
      slots: [...group.slots].sort((a, b) => b.persenTerisi - a.persenTerisi),
    }))
    .sort((a, b) => b.warningCount - a.warningCount);

  return (
    <div className="space-y-4">
      {warningItems.length > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-copper-border bg-copper-tint px-4 py-3.5 sm:px-5"
        >
          <div className="flex items-start gap-3">
            <div
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-copper-border bg-surface text-copper-text"
              aria-hidden="true"
            >
              <Warning className="h-4 w-4" weight="fill" />
            </div>
            <div className="space-y-1">
              <p className="font-display text-sm font-bold text-copper-ink">
                {warningItems.length} slot gudang mendekati batas tampung (&gt;=80%)
              </p>
              <p className="text-xs leading-relaxed text-copper-ink">
                Jadwalkan pengangkutan pengepul agar verifikasi setoran tidak gagal:{' '}
                {warningItems
                  .slice(0, 3)
                  .map(
                    (slot) =>
                      `${slot.namaJenis} di ${slot.namaBank} (${formatPercent(slot.persenTerisi)}, sisa ${formatKg(slot.sisaKg)})`
                  )
                  .join('; ')}
                {warningItems.length > 3 ? `, dan ${warningItems.length - 3} slot lainnya.` : '.'}
              </p>
            </div>
          </div>

          {role === 'PENGURUS' && (
            <Link
              to="/master?tab=kapasitas"
              className="inline-flex min-h-[44px] sm:min-h-[36px] items-center gap-1.5 rounded-md border border-copper bg-copper px-3.5 text-xs font-semibold text-white transition-colors hover:bg-copper-hover"
            >
              <Truck className="h-4 w-4" weight="bold" aria-hidden="true" />
              Catat Pengangkutan
            </Link>
          )}
        </div>
      )}

      <Card>
        <CardHeader
          title="Slot gudang mana yang mendekati batas?"
          description="Diurutkan dari keterisian tertinggi per bank sampah. Peringatan aktif saat terisi >=80%."
          action={
            role === 'PENGURUS' ? (
              <Link
                to="/master?tab=kapasitas"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-rule-strong bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:bg-inset"
              >
                <Warehouse className="h-3.5 w-3.5 text-moss-text" weight="duotone" aria-hidden="true" />
                Kelola Kapasitas
              </Link>
            ) : undefined
          }
        />
        <CardBody>
          {groups.length === 0 ? (
            <EmptyState
              icon={<Warehouse className="h-5 w-5" weight="duotone" />}
              title="Belum ada slot kapasitas pada filter ini"
              description="Pilih bank sampah lain atau tambahkan slot kapasitas pada menu Master & Gudang."
            />
          ) : (
            <div className="space-y-5">
              {groups.map((group) => {
                const avgUtil =
                  group.totalMaks > 0
                    ? Math.round((group.totalTerisi / group.totalMaks) * 1000) / 10
                    : 0;
                return (
                  <div
                    key={group.bankSampahId}
                    className="rounded-lg border border-rule bg-inset/45 p-4"
                  >
                    <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-rule pb-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-rule bg-surface text-moss-text"
                          aria-hidden="true"
                        >
                          <Buildings className="h-4 w-4" weight="duotone" />
                        </div>
                        <div>
                          <h3 className="font-display text-sm font-bold text-ink">
                            {group.namaBank}
                          </h3>
                          <p className="font-mono text-[11px] text-ink-muted tabular-nums-strict">
                            Terisi {formatKg(group.totalTerisi)} dari {formatKg(group.totalMaks)} (
                            {formatPercent(avgUtil)})
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="neutral">{group.slots.length} jenis</Badge>
                        {group.warningCount > 0 && (
                          <Badge tone="copper" dot>
                            {group.warningCount} slot &gt;=80%
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                      {group.slots.map((slot) => {
                        const isWarning = slot.persenTerisi >= 80;
                        const isCritical = slot.persenTerisi >= 95;
                        return (
                          <div
                            key={slot.id}
                            className={`rounded-md border bg-surface p-3.5 ${
                              isCritical
                                ? 'border-terracotta-border'
                                : isWarning
                                  ? 'border-copper-border'
                                  : 'border-rule'
                            }`}
                          >
                            <div className="mb-2.5 flex items-start justify-between gap-2">
                              <p className="text-xs font-bold leading-snug text-ink">
                                {slot.namaJenis}
                              </p>
                              <KategoriBadge kategori={slot.kategori} />
                            </div>
                            <CapacityBar
                              terisiKg={slot.terisiKg}
                              kapasitasMaksKg={slot.kapasitasMaksKg}
                              persenTerisi={slot.persenTerisi}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
