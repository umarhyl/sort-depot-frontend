import type { KategoriSampah, StatusSetoran } from '../types/domain';

// Rumus pembulatan poin identik dengan backend (src/lib/format.ts)
export function calcSubtotalPoin(beratKg: number | string, poinPerKg: number): number {
  return Math.round(Number(beratKg || 0) * Number(poinPerKg || 0));
}

export function formatKg(value: number | string | null | undefined): string {
  return `${Number(value || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg`;
}

export function formatPoin(value: number | string | null | undefined): string {
  return `${Number(value || 0).toLocaleString('id-ID')} poin`;
}

export function formatNumber(value: number | string | null | undefined, maxDecimals = 2): string {
  return Number(value || 0).toLocaleString('id-ID', { maximumFractionDigits: maxDecimals });
}

export function formatPercent(value: number | string | null | undefined): string {
  const num = Number(value || 0);
  const clamped = Number.isFinite(num) ? Math.max(0, num) : 0;
  return `${clamped.toLocaleString('id-ID', { maximumFractionDigits: 1 })}%`;
}

export function formatDateTime(isoString: string | Date | null | undefined): string {
  if (!isoString) return '—';
  const date = isoString instanceof Date ? isoString : new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

export function formatTimeOnly(isoString: string | Date | null | undefined): string {
  if (!isoString) return '—';
  const date = isoString instanceof Date ? isoString : new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

export const KATEGORI_LABELS: Record<KategoriSampah, string> = {
  PLASTIK: 'Plastik',
  KERTAS: 'Kertas',
  LOGAM: 'Logam',
  KACA: 'Kaca',
  MINYAK_JELANTAH: 'Minyak Jelantah',
  ELEKTRONIK: 'Elektronik',
};

export const STATUS_LABELS: Record<StatusSetoran, string> = {
  DIAJUKAN: 'Diajukan',
  DISETUJUI: 'Disetujui',
  SELESAI: 'Selesai',
  DITOLAK: 'Ditolak',
  DIBATALKAN: 'Dibatalkan',
};

export function formatKategoriLabel(kategori: KategoriSampah | string): string {
  return KATEGORI_LABELS[kategori as KategoriSampah] ?? kategori;
}

export function formatStatusLabel(status: StatusSetoran | string): string {
  return STATUS_LABELS[status as StatusSetoran] ?? status;
}
