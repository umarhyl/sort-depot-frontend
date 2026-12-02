import { Card, CardBody, CardHeader } from '../ui/Card';
import { KategoriBadge } from '../ui/Badge';
import { EmptyState } from '../ui/StateBlocks';
import { formatKg, formatPercent, formatPoin } from '../../lib/format';
import type { DashboardKategoriItem, KategoriSampah } from '../../types/domain';

interface CategoryChartProps {
  items: DashboardKategoriItem[];
}

const barColorByKategori: Record<KategoriSampah, string> = {
  PLASTIK: 'bg-sky-500',
  KERTAS: 'bg-amber-500',
  LOGAM: 'bg-slate-600',
  KACA: 'bg-teal-500',
  MINYAK_JELANTAH: 'bg-rose-500',
  ELEKTRONIK: 'bg-indigo-500',
};

export function CategoryChart({ items }: CategoryChartProps) {
  const sorted = [...items].sort((a, b) => b.totalBeratKg - a.totalBeratKg);
  const totalBerat = sorted.reduce((acc, row) => acc + row.totalBeratKg, 0);
  const maxBerat = sorted.reduce((max, row) => Math.max(max, row.totalBeratKg), 0);

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Rekap Berat per Kategori Sampah"
        description="Akumulasi bobot (kg) dan total poin berdasarkan kategori"
      />
      <CardBody className="flex-1">
        {sorted.length === 0 || totalBerat === 0 ? (
          <EmptyState
            title="Belum ada data kategori sampah"
            description="Data berat per kategori akan muncul otomatis setelah ada setoran yang cocok dengan filter."
          />
        ) : (
          <div className="space-y-4">
            {sorted.map((row) => {
              const widthPct = maxBerat > 0 ? Math.max(4, (row.totalBeratKg / maxBerat) * 100) : 0;
              const sharePct = totalBerat > 0 ? (row.totalBeratKg / totalBerat) * 100 : 0;
              return (
                <div key={row.kategori} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <KategoriBadge kategori={row.kategori} />
                      <span className="text-[11px] font-medium text-slate-400 tabular-nums-strict">
                        {formatPercent(sharePct)} dari total
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2.5 tabular-nums-strict">
                      <span className="text-sm font-semibold text-slate-900">
                        {formatKg(row.totalBeratKg)}
                      </span>
                      <span className="text-xs text-slate-500">{formatPoin(row.totalPoin)}</span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        barColorByKategori[row.kategori] ?? 'bg-brand-600'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardBody>
    </Card>
  );
}
