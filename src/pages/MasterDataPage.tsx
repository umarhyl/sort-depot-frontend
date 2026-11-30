import { useOutletContext } from 'react-router';
import type { AppOutletContext } from '../types/domain';

export default function MasterDataPage() {
  const { role } = useOutletContext<AppOutletContext>();

  if (role !== 'PENGURUS') {
    return (
      <section className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Halaman Data Master &amp; Kapasitas hanya tersedia pada <strong>Mode Pengurus</strong>. Ganti mode di pojok kanan atas untuk mengakses.
      </section>
    );
  }

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold text-slate-900">Data Master &amp; Kapasitas</h1>
      <p className="text-sm text-slate-600">
        Pengelolaan Bank Sampah, Jenis Sampah, Warga, batas kapasitas, dan pengangkutan gudang.
      </p>
    </section>
  );
}
