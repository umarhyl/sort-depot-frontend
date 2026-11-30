import { useOutletContext, useParams } from 'react-router';
import type { AppOutletContext } from '../types/domain';

export default function SetoranDetailPage() {
  const { id } = useParams();
  const { role } = useOutletContext<AppOutletContext>();

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold text-slate-900">Detail Setoran #{id}</h1>
      <p className="text-sm text-slate-600">
        Rincian item sampah, tombol aksi transisi status (mode aktif: <strong>{role}</strong>), dan timeline riwayat log setoran.
      </p>
    </section>
  );
}
