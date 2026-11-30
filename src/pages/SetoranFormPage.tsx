import { useParams } from 'react-router';

export default function SetoranFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold text-slate-900">
        {isEdit ? `Edit Setoran #${id}` : 'Ajukan Setoran Baru'}
      </h1>
      <p className="text-sm text-slate-600">
        Formulir pengajuan multi-item sampah dengan dropdown dari API dan indikator sisa kapasitas.
      </p>
    </section>
  );
}
