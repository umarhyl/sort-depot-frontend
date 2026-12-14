import type { ReactNode } from 'react';
import type { KategoriSampah, StatusSetoran } from '../../types/domain';
import { formatKategoriLabel, formatStatusLabel } from '../../lib/format';

export type BadgeTone = 'moss' | 'steel' | 'copper' | 'terracotta' | 'neutral';

const toneClasses: Record<BadgeTone, string> = {
  moss: 'bg-moss-tint text-moss-ink border-moss-border',
  steel: 'bg-steel-tint text-steel-ink border-steel-border',
  copper: 'bg-copper-tint text-copper-ink border-copper-border',
  terracotta: 'bg-terracotta-tint text-terracotta-ink border-terracotta-border',
  neutral: 'bg-inset text-ink-secondary border-rule',
};

const dotClasses: Record<BadgeTone, string> = {
  moss: 'bg-moss-text',
  steel: 'bg-steel-text',
  copper: 'bg-copper-text',
  terracotta: 'bg-terracotta-text',
  neutral: 'bg-ink-muted',
};

interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', dot = false, className = '', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${toneClasses[tone]} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClasses[tone]}`} aria-hidden="true" />}
      {children}
    </span>
  );
}

const statusToneMap: Record<StatusSetoran, BadgeTone> = {
  DIAJUKAN: 'copper',
  DISETUJUI: 'steel',
  SELESAI: 'moss',
  DITOLAK: 'terracotta',
  DIBATALKAN: 'neutral',
};

export function StatusBadge({ status, className }: { status: StatusSetoran; className?: string }) {
  return (
    <Badge tone={statusToneMap[status] ?? 'neutral'} dot className={className}>
      {formatStatusLabel(status)}
    </Badge>
  );
}

const kategoriToneMap: Record<KategoriSampah, BadgeTone> = {
  PLASTIK: 'steel',
  KERTAS: 'copper',
  LOGAM: 'neutral',
  KACA: 'moss',
  MINYAK_JELANTAH: 'terracotta',
  ELEKTRONIK: 'neutral',
};

export function KategoriBadge({ kategori, className }: { kategori: KategoriSampah; className?: string }) {
  return (
    <Badge tone={kategoriToneMap[kategori] ?? 'neutral'} className={className}>
      {formatKategoriLabel(kategori)}
    </Badge>
  );
}
