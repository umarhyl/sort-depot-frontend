import type { ReactNode } from 'react';
import {
  CheckCircle,
  Circle,
  Clock,
  Cpu,
  Drop,
  Newspaper,
  Nut,
  Prohibit,
  Recycle,
  SealCheck,
  Warning,
  Wine,
  XCircle,
} from '@phosphor-icons/react';
import type { KategoriSampah, StatusSetoran } from '../../types/domain';
import { formatKategoriLabel, formatStatusLabel } from '../../lib/format';

export type BadgeTone = 'moss' | 'steel' | 'copper' | 'terracotta' | 'neutral';

const toneTextClasses: Record<BadgeTone, string> = {
  moss: 'text-moss-text',
  steel: 'text-steel-text',
  copper: 'text-copper-text',
  terracotta: 'text-terracotta-text',
  neutral: 'text-ink-secondary',
};

function renderToneIcon(tone: BadgeTone) {
  switch (tone) {
    case 'moss':
      return <CheckCircle className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />;
    case 'steel':
      return <Circle className="h-3 w-3 shrink-0" weight="fill" aria-hidden="true" />;
    case 'copper':
      return <Warning className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />;
    case 'terracotta':
      return <XCircle className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />;
    default:
      return <Prohibit className="h-3.5 w-3.5 shrink-0" weight="bold" aria-hidden="true" />;
  }
}

interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', dot = false, className = '', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${toneTextClasses[tone]} ${className}`}
    >
      {dot && renderToneIcon(tone)}
      {children}
    </span>
  );
}

export function StatusBadge({ status, className = '' }: { status: StatusSetoran; className?: string }) {
  const renderIcon = () => {
    switch (status) {
      case 'DIAJUKAN':
        return <Clock className="h-3.5 w-3.5 shrink-0 text-copper-text" weight="fill" aria-hidden="true" />;
      case 'DISETUJUI':
        return <CheckCircle className="h-3.5 w-3.5 shrink-0 text-steel-text" weight="fill" aria-hidden="true" />;
      case 'SELESAI':
        return <SealCheck className="h-3.5 w-3.5 shrink-0 text-moss-text" weight="fill" aria-hidden="true" />;
      case 'DITOLAK':
        return <XCircle className="h-3.5 w-3.5 shrink-0 text-terracotta-text" weight="fill" aria-hidden="true" />;
      case 'DIBATALKAN':
      default:
        return <Prohibit className="h-3.5 w-3.5 shrink-0 text-ink-muted" weight="bold" aria-hidden="true" />;
    }
  };

  const textClass =
    status === 'DIAJUKAN'
      ? 'text-copper-text'
      : status === 'DISETUJUI'
        ? 'text-steel-text'
        : status === 'SELESAI'
          ? 'text-moss-text'
          : status === 'DITOLAK'
            ? 'text-terracotta-text'
            : 'text-ink-muted';

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${textClass} ${className}`}
    >
      {renderIcon()}
      <span>{formatStatusLabel(status)}</span>
    </span>
  );
}

export function KategoriBadge({
  kategori,
  className = '',
}: {
  kategori: KategoriSampah;
  className?: string;
}) {
  const renderIcon = () => {
    switch (kategori) {
      case 'PLASTIK':
        return <Recycle className="h-3.5 w-3.5 shrink-0 text-moss-text" weight="duotone" aria-hidden="true" />;
      case 'KERTAS':
        return <Newspaper className="h-3.5 w-3.5 shrink-0 text-copper-text" weight="duotone" aria-hidden="true" />;
      case 'LOGAM':
        return <Nut className="h-3.5 w-3.5 shrink-0 text-ink-secondary" weight="duotone" aria-hidden="true" />;
      case 'KACA':
        return <Wine className="h-3.5 w-3.5 shrink-0 text-steel-text" weight="duotone" aria-hidden="true" />;
      case 'MINYAK_JELANTAH':
        return <Drop className="h-3.5 w-3.5 shrink-0 text-copper-text" weight="fill" aria-hidden="true" />;
      case 'ELEKTRONIK':
      default:
        return <Cpu className="h-3.5 w-3.5 shrink-0 text-ink-secondary" weight="duotone" aria-hidden="true" />;
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-ink-secondary ${className}`}
    >
      {renderIcon()}
      <span>{formatKategoriLabel(kategori)}</span>
    </span>
  );
}
