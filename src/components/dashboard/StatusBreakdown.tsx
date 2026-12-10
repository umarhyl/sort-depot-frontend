import { Card, CardBody, CardHeader } from '../ui/Card';
import { StatusBadge } from '../ui/Badge';
import { EmptyState } from '../ui/StateBlocks';
import { formatKg, formatNumber, formatPercent, formatStatusLabel } from '../../lib/format';
import { STATUS_OPTIONS, type DashboardStatusItem, type StatusSetoran } from '../../types/domain';

interface StatusBreakdownProps {
  items: DashboardStatusItem[];
  totalSetoran: number;
}

const barColorByStatus: Record<StatusSetoran, string> = {
  DIAJUKAN: 'bg-copper',
  DISETUJUI: 'bg-steel',
  SELESAI: 'bg-moss',
  DITOLAK: 'bg-terracotta',
  DIBATALKAN: 'bg-ink-muted',
};

export function StatusBreakdown({ items, totalSetoran }: StatusBreakdownProps) {
  const byStatus = new Map<StatusSetoran, DashboardStatusItem>();
  for (const item of items) {
    byStatus.set(item.status, item);
  }

  const ordered = STATUS_OPTIONS.map((status) => ({
    status,
    jumlah: byStatus.get(status)?.jumlah ?? 0,
    totalBeratKg: byStatus.get(status)?.totalBeratKg ?? 0,
  }));

  const sumCount = ordered.reduce((acc, row) => acc + row.jumlah, 0);
  const denominator = totalSetoran > 0 ? totalSetoran : sumCount;

  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Sebaran status transaksi saat ini"
        description="Agregasi seluruh halaman setoran sesuai filter aktif."
      />
      <CardBody className="flex-1">
        {denominator === 0 ? (
          <EmptyState
            title="Belum ada setoran pada filter ini"
            description="Reset filter bank sampah atau status untuk melihat distribusi transaksi."
          />
        ) : (
          <div className="space-y-4">
            <div
              className="flex h-3 w-full overflow-hidden rounded-full border border-rule bg-inset"
              aria-label="Proporsi status setoran"
            >
              {ordered.map((row) => {
                if (row.jumlah <= 0) return null;
                const widthPct = (row.jumlah / denominator) * 100;
                return (
                  <div
                    key={row.status}
                    className={`${barColorByStatus[row.status]} transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]`}
                    style={{ width: `${widthPct}%` }}
                    title={`${formatStatusLabel(row.status)}: ${row.jumlah} setoran`}
                  />
                );
              })}
            </div>

            <div className="divide-y divide-dashed divide-rule">
              {ordered.map((row) => {
                const share = denominator > 0 ? (row.jumlah / denominator) * 100 : 0;
                return (
                  <div
                    key={row.status}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0.5 last:pb-0"
                  >
                    <div className="flex items-center gap-2.5">
                      <StatusBadge status={row.status} />
                      <span className="font-mono text-xs text-ink-muted tabular-nums-strict">
                        {formatPercent(share)}
                      </span>
                    </div>
                    <div className="text-right font-mono tabular-nums-strict">
                      <p className="text-sm font-semibold text-ink">
                        {formatNumber(row.jumlah, 0)}{' '}
                        <span className="font-sans text-xs font-normal text-ink-muted">setoran</span>
                      </p>
                      <p className="text-[11px] text-ink-muted">{formatKg(row.totalBeratKg)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}
