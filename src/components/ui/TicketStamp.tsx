import { buildBarcodeBars, formatStatusLabel } from '../../lib/format';
import type { StatusSetoran } from '../../types/domain';

const stampToneByStatus: Record<StatusSetoran, string> = {
  DIAJUKAN: 'border-copper-border bg-copper-tint/80 text-copper-ink',
  DISETUJUI: 'border-steel-border bg-steel-tint/80 text-steel-ink',
  SELESAI: 'border-moss-border bg-moss-tint/80 text-moss-ink',
  DITOLAK: 'border-terracotta-border bg-terracotta-tint/80 text-terracotta-ink',
  DIBATALKAN: 'border-rule-strong bg-inset text-ink-secondary',
};

export function TicketStamp({ status }: { status: StatusSetoran }) {
  return (
    <span
      className={`sd-stamp-in inline-flex items-center rounded border-2 border-double px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-widest ${
        stampToneByStatus[status] ?? stampToneByStatus.DIBATALKAN
      }`}
    >
      {formatStatusLabel(status)}
    </span>
  );
}

export function TicketBarcode({ code }: { code: string }) {
  const bars = buildBarcodeBars(code);
  const last = bars[bars.length - 1];
  const totalWidth = last ? last.x + last.width : 60;

  return (
    <svg
      viewBox={`0 0 ${totalWidth} 20`}
      width={Math.min(180, Math.max(96, totalWidth))}
      height="20"
      aria-hidden="true"
      className="h-5 w-auto text-ink-muted/75"
    >
      {bars.map((bar, idx) => (
        <rect key={idx} x={bar.x} y={0} width={bar.width} height={20} fill="currentColor" />
      ))}
    </svg>
  );
}
