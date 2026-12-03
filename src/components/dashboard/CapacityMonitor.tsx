import { Link } from 'react-router';
import { AlertTriangle, ArrowRight, Building2, Warehouse } from 'lucide-react';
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

  const groups = Array.from(groupedMap.values()).map((group) => ({
    ...group,
    slots: [...group.slots].sort((a, b) => b.persenTerisi - a.persenTerisi),
  }));

  return (
    <div className="space-y-4">
      {warningItems.length > 0 && (
        <div
          role="alert"
          className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/90 px-5 py-4"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-amber-950">
                Peringatan Keterisian Gudang ({warningItems.length} slot mencapai ≥80%)
              </p>
              <p className="text-xs leading-relaxed text-amber-800">
                Segera jadwalkan pengangkutan pengepul untuk mencegah penolakan verifikasi setoran:{' '}
                {warningItems
                  .slice(0, 3)
                  .map(
                    (slot) =>
                      `${slot.namaJenis} di ${slot.namaBank} (${formatPercent(slot.persenTerisi)}, sisa ${formatKg(slot.sisaKg)})`
                  )
                  .join(' • ')}
                {warningItems.length > 3 ? ` dan ${warningItems.length - 3} slot lainnya.` : '.'}
              </p>
            </div>
          </div>

          {role === 'PENGURUS' && (
            <Link
              to="/master?tab=kapasitas"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 shadow-xs transition-colors hover:bg-amber-100"
            >
              Kelola &amp; Angkut Gudang
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      <Card>
        <CardHeader
          title="Keterisian Kapasitas Gudang per Bank Sampah"
          description="Pantau pemakaian slot setiap jenis sampah. Peringatan aktif otomatis pada keterisian ≥80%."
          action={
            role === 'PENGURUS' ? (
              <Link
                to="/master?tab=kapasitas"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:text-brand-800 hover:underline"
              >
                Atur Kapasitas &amp; Angkut
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : undefined
          }
        />
        <CardBody>
          {groups.length === 0 ? (
            <EmptyState
              icon={<Warehouse className="h-5 w-5" />}
              title="Data kapasitas gudang belum tersedia"
              description="Belum ada slot kapasitas yang terdaftar untuk filter bank sampah yang dipilih."
            />
          ) : (
            <div className="space-y-6">
              {groups.map((group) => {
                const avgUtil =
                  group.totalMaks > 0
                    ? Math.round((group.totalTerisi / group.totalMaks) * 1000) / 10
                    : 0;
                return (
                  <div
                    key={group.bankSampahId}
                    className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4"
                  >
                    <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-brand-700 ring-1 ring-slate-200">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">{group.namaBank}</h3>
                          <p className="text-[11px] text-slate-500 tabular-nums-strict">
                            Total terisi {formatKg(group.totalTerisi)} dari {formatKg(group.totalMaks)} ({formatPercent(avgUtil)})
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Badge tone="slate">{group.slots.length} jenis sampah</Badge>
                        {group.warningCount > 0 && (
                          <Badge tone="amber" dot>
                            {group.warningCount} slot ≥80%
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
                            className={`rounded-lg border bg-white p-3.5 transition-colors ${
                              isCritical
                                ? 'border-rose-300 ring-1 ring-rose-100'
                                : isWarning
                                ? 'border-amber-300 ring-1 ring-amber-100'
                                : 'border-slate-200/80'
                            }`}
                          >
                            <div className="mb-2.5 flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900 leading-snug">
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
