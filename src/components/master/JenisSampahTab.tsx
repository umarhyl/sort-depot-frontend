import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, Recycle, RefreshCw, Search, Trash2 } from 'lucide-react';
import {
  createJenisSampah,
  deleteJenisSampah,
  extractApiError,
  fetchJenisSampahList,
  updateJenisSampah,
  type JenisSampahPayload,
} from '../../lib/fe2Api';
import { formatKategoriLabel, formatNumber } from '../../lib/format';
import {
  KATEGORI_OPTIONS,
  type JenisSampah,
  type KategoriSampah,
} from '../../types/domain';
import type { MasterTabNotify } from './BankSampahTab';
import { KategoriBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardBody, CardHeader } from '../ui/Card';
import { FormField, Input, Select } from '../ui/FormControls';
import { ConfirmDialog, Modal } from '../ui/Modal';
import { EmptyState, ErrorState, TableSkeleton } from '../ui/StateBlocks';

interface JenisFormState {
  nama: string;
  kategori: KategoriSampah;
  poinPerKg: string;
}

const initialForm: JenisFormState = {
  nama: '',
  kategori: 'PLASTIK',
  poinPerKg: '',
};

export function JenisSampahTab({ notify }: { notify: MasterTabNotify }) {
  const [items, setItems] = useState<JenisSampah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const [search, setSearch] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState<KategoriSampah | 'ALL'>('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<JenisSampah | null>(null);
  const [form, setForm] = useState<JenisFormState>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof JenisFormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<JenisSampah | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchJenisSampahList();
      setItems(data);
      setError(null);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (kategoriFilter !== 'ALL' && item.kategori !== kategoriFilter) return false;
      if (!q) return true;
      return (
        item.nama.toLowerCase().includes(q) ||
        formatKategoriLabel(item.kategori).toLowerCase().includes(q)
      );
    });
  }, [items, search, kategoriFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setFieldErrors({});
    setSubmitError(null);
    setModalOpen(true);
  };

  const openEdit = (item: JenisSampah) => {
    setEditing(item);
    setForm({
      nama: item.nama,
      kategori: item.kategori,
      poinPerKg: String(item.poinPerKg),
    });
    setFieldErrors({});
    setSubmitError(null);
    setModalOpen(true);
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof JenisFormState, string>> = {};
    if (!form.nama.trim()) errors.nama = 'Nama jenis sampah wajib diisi.';
    const poinNum = Number(form.poinPerKg);
    if (!form.poinPerKg.trim() || !Number.isFinite(poinNum) || !Number.isInteger(poinNum) || poinNum <= 0) {
      errors.poinPerKg = 'Tarif poin per kg harus berupa bilangan bulat lebih dari 0.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    const payload: JenisSampahPayload = {
      nama: form.nama.trim(),
      kategori: form.kategori,
      poinPerKg: Number(form.poinPerKg),
    };

    setSubmitting(true);
    try {
      if (editing) {
        await updateJenisSampah(editing.id, payload);
        notify.success('Jenis sampah diperbarui', `${payload.nama} berhasil disimpan.`);
      } else {
        await createJenisSampah(payload);
        notify.success('Jenis sampah ditambahkan', `${payload.nama} berhasil didaftarkan.`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      const apiErr = extractApiError(err);
      setSubmitError(apiErr.message);
      notify.error('Gagal menyimpan jenis sampah', apiErr.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteJenisSampah(deleteTarget.id);
      notify.success('Jenis sampah dihapus', `${deleteTarget.nama} telah dihapus.`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      const apiErr = extractApiError(err);
      notify.error('Tidak dapat menghapus jenis sampah', apiErr.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Daftar Jenis Sampah & Tarif Poin"
        description="Tarif poin/kg akan dikunci sebagai snapshot pada saat warga mengajukan setoran baru."
        action={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadData()}
              loading={loading}
              icon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Muat Ulang
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={openCreate}
              icon={<Plus className="h-3.5 w-3.5" />}
            >
              Tambah Jenis Sampah
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari jenis atau kategori sampah..."
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-44">
            <Select
              aria-label="Filter kategori sampah"
              value={kategoriFilter}
              onChange={(e) => setKategoriFilter(e.target.value as KategoriSampah | 'ALL')}
            >
              <option value="ALL">Semua Kategori</option>
              {KATEGORI_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {formatKategoriLabel(opt)}
                </option>
              ))}
            </Select>
          </div>
          <span className="whitespace-nowrap text-xs text-slate-500 tabular-nums-strict">
            {filtered.length} dari {items.length} data
          </span>
        </div>
      </div>

      {error ? (
        <CardBody>
          <ErrorState
            title="Gagal memuat data Jenis Sampah"
            message={error.message}
            code={error.code}
            onRetry={() => void loadData()}
            retrying={loading}
          />
        </CardBody>
      ) : loading ? (
        <TableSkeleton rows={5} columns={4} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Recycle className="h-5 w-5" />}
          title={items.length === 0 ? 'Belum ada data Jenis Sampah' : 'Tidak ada hasil yang cocok'}
          description={
            items.length === 0
              ? 'Daftarkan jenis sampah dan tarif poin per kg sebagai katalog penerimaan bank sampah.'
              : 'Coba ubah kata kunci pencarian atau kategori filter.'
          }
          action={
            items.length === 0 ? (
              <Button size="sm" onClick={openCreate} icon={<Plus className="h-3.5 w-3.5" />}>
                Tambah Jenis Sampah
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200/80 text-left text-sm">
            <thead className="bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Nama Jenis Sampah</th>
                <th className="px-5 py-3">Kategori</th>
                <th className="px-5 py-3 text-right">Tarif Poin / kg</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                    {item.nama}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <KategoriBadge kategori={item.kategori} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-brand-700 tabular-nums-strict">
                    {formatNumber(item.poinPerKg, 0)}{' '}
                    <span className="text-xs font-normal text-slate-500">poin/kg</span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(item)}
                        icon={<Pencil className="h-3.5 w-3.5" />}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => setDeleteTarget(item)}
                        icon={<Trash2 className="h-3.5 w-3.5" />}
                      >
                        Hapus
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={editing ? 'Edit Jenis Sampah' : 'Tambah Jenis Sampah Baru'}
        description="Perubahan tarif poin hanya berlaku untuk pengajuan setoran baru."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={submitting}>
              Batal
            </Button>
            <Button type="submit" form="jenis-sampah-form" loading={submitting}>
              {editing ? 'Simpan Perubahan' : 'Simpan Jenis Sampah'}
            </Button>
          </>
        }
      >
        <form id="jenis-sampah-form" onSubmit={handleSubmit} className="space-y-4">
          {submitError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {submitError}
            </div>
          )}

          <FormField label="Nama Jenis Sampah" htmlFor="jenis-nama" required error={fieldErrors.nama}>
            <Input
              id="jenis-nama"
              value={form.nama}
              onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
              placeholder="Contoh: Botol Plastik PET"
              hasError={Boolean(fieldErrors.nama)}
            />
          </FormField>

          <FormField label="Kategori Sampah" htmlFor="jenis-kategori" required>
            <Select
              id="jenis-kategori"
              value={form.kategori}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, kategori: e.target.value as KategoriSampah }))
              }
            >
              {KATEGORI_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {formatKategoriLabel(opt)}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            label="Tarif Poin per Kilogram"
            htmlFor="jenis-poin"
            required
            hint="Gunakan bilangan bulat positif. Rumus subtotal: Math.round(beratKg * poinPerKg)."
            error={fieldErrors.poinPerKg}
          >
            <Input
              id="jenis-poin"
              type="number"
              min={1}
              step={1}
              value={form.poinPerKg}
              onChange={(e) => setForm((prev) => ({ ...prev, poinPerKg: e.target.value }))}
              placeholder="Contoh: 300"
              hasError={Boolean(fieldErrors.poinPerKg)}
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
        title="Hapus Jenis Sampah?"
        confirmLabel="Ya, Hapus"
        message={
          <>
            Anda akan menghapus <strong>{deleteTarget?.nama}</strong>. Penghapusan akan ditolak
            jika jenis sampah masih terdaftar di kapasitas gudang atau detail setoran.
          </>
        }
      />
    </Card>
  );
}
