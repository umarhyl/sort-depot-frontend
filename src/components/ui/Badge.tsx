import type { ReactNode } from 'react';
import type { KategoriSampah, StatusSetoran } from '../../types/domain';
import { formatKategoriLabel, formatStatusLabel } from '../../lib/format';

export type BadgeTone = 'emerald' | 'sky' | 'amber' | 'rose' | 'slate' | 'teal' | 'indigo';

const toneClasses: Record<BadgeTone, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  sky: 'bg-sky-50 text-sky-700 border-sky-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  teal: 'bg-teal-50 text-teal-700 border-teal-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

const dotClasses: Record<BadgeTone, string> = {
  emerald: 'bg-emerald-500',
  sky: 'bg-sky-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
  slate: 'bg-slate-400',
  teal: 'bg-teal-500',
  indigo: 'bg-indigo-500',
};

interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = 'slate', dot = false, className = '', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${toneClasses[tone]} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotClasses[tone]}`} aria-hidden="true" />}
      {children}
    </span>
  );
}

const statusToneMap: Record<StatusSetoran, BadgeTone> = {
  DIAJUKAN: 'amber',
  DISETUJUI: 'sky',
  SELESAI: 'emerald',
  DITOLAK: 'rose',
  DIBATALKAN: 'slate',
};

export function StatusBadge({ status, className }: { status: StatusSetoran; className?: string }) {
  return (
    <Badge tone={statusToneMap[status] ?? 'slate'} dot className={className}>
      {formatStatusLabel(status)}
    </Badge>
  );
}

const kategoriToneMap: Record<KategoriSampah, BadgeTone> = {
  PLASTIK: 'sky',
  KERTAS: 'amber',
  LOGAM: 'slate',
  KACA: 'teal',
  MINYAK_JELANTAH: 'rose',
  ELEKTRONIK: 'indigo',
};

export function KategoriBadge({ kategori, className }: { kategori: KategoriSampah; className?: string }) {
  return (
    <Badge tone={kategoriToneMap[kategori] ?? 'slate'} className={className}>
      {formatKategoriLabel(kategori)}
    </Badge>
  );
}
