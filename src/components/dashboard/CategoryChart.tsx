import { Card, CardBody, CardHeader } from '../ui/Card';
import { KategoriBadge } from '../ui/Badge';
import { EmptyState } from '../ui/StateBlocks';
import { formatKg, formatPercent, formatPoin } from '../../lib/format';
import type { DashboardKategoriItem, KategoriSampah } from '../../types/domain';

interface CategoryChartProps {
  items: DashboardKategoriItem[];
}

const barColorByKategori: Record<KategoriSampah, string> = {
  PLASTIK: 'bg-steel',
  KERTAS: 'bg-copper',
  LOGAM: 'bg-ink-secondary',
  KACA: 'bg-moss',
  MINYAK_JELANTAH: 'bg-terracotta',
  ELEKTRONIK: 'bg-ink-muted',
};

export function CategoryChart({ items }: CategoryChartProps) {
  const sorted = [...items].sort((a, b) => b.totalBeratKg - a.totalBeratKg);
  const totalBerat = sorted.reduce((acc, row) => acc + row.totalBeratKg, 0);
  const maxBerat = sorted.reduce((max, row) => Math.max(max, row.totalBeratKg), 0);

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Kategori sampah mana yang paling berat?"
        description="Perbandingan akumulasi kilogram dan poin dari seluruh setoran terfilter."
      />
      <CardBody className="flex-1">
        {sorted.length === 0 || totalBerat === 0 ? (
          <EmptyState
            title="Belum ada berat sampah tercatat"
            description="Data berat per kategori muncul otomatis setelah ada setoran yang cocok dengan filter."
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
                      <span className="font-mono text-xs text-ink-muted tabular-nums-strict">
                        {formatPercent(sharePct)}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2.5 font-mono tabular-nums-strict">
                      <span className="text-sm font-semibold text-ink">
                        {formatKg(row.totalBeratKg)}
                      </span>
                      <span className="text-xs text-ink-muted">{formatPoin(row.totalPoin)}</span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full border border-rule bg-inset">
                    <div
                      className={`h-full w-full origin-left transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                        barColorByKategori[row.kategori] ?? 'bg-moss'
                      }`}
                      style={{ transform: `scaleX(${Math.min(1, Math.max(0.04, widthPct / 100))})` }}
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
