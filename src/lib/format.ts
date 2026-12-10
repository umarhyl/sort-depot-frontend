import type { KategoriSampah, MetodeSetoran, StatusSetoran } from '../types/domain';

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
  if (!isoString) return '-';
  const date = isoString instanceof Date ? isoString : new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

export function getLocalTodayYmd(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeCapacityMetrics(
  terisiKg: number,
  kapasitasMaksKg: number,
  persenTerisi?: number
) {
  const maks = Number(kapasitasMaksKg || 0);
  const terisi = Number(terisiKg || 0);
  const sisaKg = Math.max(0, Number((maks - terisi).toFixed(2)));
  const computedPct = maks > 0 ? Math.round((terisi / maks) * 1000) / 10 : 0;
  const pct =
    typeof persenTerisi === 'number' && Number.isFinite(persenTerisi) ? persenTerisi : computedPct;
  const isCritical = pct >= 95;
  const isWarning = pct >= 80;
  return { maks, terisi, sisaKg, pct, isCritical, isWarning };
}

export function getVisiblePages(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const keep = new Set<number>([1, total]);
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p += 1) {
    keep.add(p);
  }
  const sorted = Array.from(keep).sort((a, b) => a - b);
  const result: Array<number | 'ellipsis'> = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const pageNum = sorted[i];
    if (i > 0) {
      const prev = sorted[i - 1];
      if (pageNum - prev === 2) result.push(prev + 1);
      else if (pageNum - prev > 2) result.push('ellipsis');
    }
    result.push(pageNum);
  }
  return result;
}

export function buildBarcodeBars(code: string): Array<{ x: number; width: number }> {
  const bars: Array<{ x: number; width: number }> = [];
  let x = 0;
  for (let i = 0; i < code.length; i += 1) {
    const charCode = code.charCodeAt(i);
    const w1 = (charCode % 3) + 1;
    const gap = ((charCode >> 2) % 2) + 1;
    const w2 = ((charCode >> 4) % 2) + 1;
    bars.push({ x, width: w1 });
    x += w1 + gap;
    bars.push({ x, width: w2 });
    x += w2 + 2;
  }
  return bars;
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

export const METODE_LABELS: Record<MetodeSetoran, string> = {
  ANTAR_SENDIRI: 'Antar Sendiri',
  JEMPUT: 'Jemput Kurir',
};

export function formatMetodeLabel(metode: MetodeSetoran | string): string {
  return METODE_LABELS[metode as MetodeSetoran] ?? metode;
}

export function formatDateOnlyId(ymd: string | null | undefined): string {
  if (!ymd) return '-';
  const date = new Date(`${ymd}T00:00:00`);
  if (Number.isNaN(date.getTime())) return ymd;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
