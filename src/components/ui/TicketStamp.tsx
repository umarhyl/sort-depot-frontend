import { buildBarcodeBars } from '../../lib/format';
import type { StatusSetoran } from '../../types/domain';
import { StatusBadge } from './Badge';

export function TicketStamp({ status }: { status: StatusSetoran }) {
  return (
    <StatusBadge
      status={status}
      className="sd-stamp-in font-display text-xs font-bold tracking-wide"
    />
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
