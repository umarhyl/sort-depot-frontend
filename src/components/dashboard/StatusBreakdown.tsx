import { Card, CardBody, CardHeader } from '../ui/Card';
import { StatusBadge } from '../ui/Badge';
import { EmptyState } from '../ui/StateBlocks';
import { formatKg, formatNumber, formatPercent } from '../../lib/format';
import { STATUS_OPTIONS, type DashboardStatusItem, type StatusSetoran } from '../../types/domain';

interface StatusBreakdownProps {
  items: DashboardStatusItem[];
  totalSetoran: number;
}

const barColorByStatus: Record<StatusSetoran, string> = {
  DIAJUKAN: 'bg-amber-500',
  DISETUJUI: 'bg-sky-500',
  SELESAI: 'bg-emerald-600',
  DITOLAK: 'bg-rose-500',
  DIBATALKAN: 'bg-slate-400',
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
        title="Rekap Setoran per Status"
        description="Distribusi seluruh transaksi terfilter lintas halaman"
      />
      <CardBody className="flex-1">
        {denominator === 0 ? (
          <EmptyState
            title="Belum ada setoran pada filter ini"
            description="Ubah filter bank sampah atau status untuk melihat distribusi transaksi."
          />
        ) : (
          <div className="space-y-4">
            {/* Stacked Overview Bar */}
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              {ordered.map((row) => {
                if (row.jumlah <= 0) return null;
                const widthPct = (row.jumlah / denominator) * 100;
                return (
                  <div
                    key={row.status}
                    className={`${barColorByStatus[row.status]} transition-all duration-300`}
                    style={{ width: `${widthPct}%` }}
                    title={`${row.status}: ${row.jumlah} setoran`}
                  />
                );
              })}
            </div>

            {/* Rows */}
            <div className="divide-y divide-slate-100">
              {ordered.map((row) => {
                const share = denominator > 0 ? (row.jumlah / denominator) * 100 : 0;
                return (
                  <div
                    key={row.status}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                  >
                    <div className="flex items-center gap-2.5">
                      <StatusBadge status={row.status} />
                      <span className="text-xs text-slate-500 tabular-nums-strict">
                        {formatPercent(share)}
                      </span>
                    </div>
                    <div className="text-right tabular-nums-strict">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatNumber(row.jumlah, 0)} <span className="text-xs font-normal text-slate-500">setoran</span>
                      </p>
                      <p className="text-[11px] text-slate-500">{formatKg(row.totalBeratKg)}</p>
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
