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
