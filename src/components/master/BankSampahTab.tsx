import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Building2,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  createBankSampah,
  deleteBankSampah,
  extractApiError,
  fetchBankSampahList,
  updateBankSampah,
  type BankSampahPayload,
} from '../../lib/fe2Api';
import type { BankSampah } from '../../types/domain';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardBody, CardHeader } from '../ui/Card';
import { FormField, Input, Select, Textarea } from '../ui/FormControls';
import { ConfirmDialog, Modal } from '../ui/Modal';
import { EmptyState, ErrorState, TableSkeleton } from '../ui/StateBlocks';

export interface MasterTabNotify {
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
}

interface BankFormState {
  nama: string;
  kecamatan: string;
  alamat: string;
  aktif: boolean;
}

const initialForm: BankFormState = {
  nama: '',
  kecamatan: '',
  alamat: '',
  aktif: true,
};

export function BankSampahTab({ notify }: { notify: MasterTabNotify }) {
  const [items, setItems] = useState<BankSampah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'AKTIF' | 'NONAKTIF'>('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<BankSampah | null>(null);
  const [form, setForm] = useState<BankFormState>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof BankFormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BankSampah | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchBankSampahList();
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
      if (statusFilter === 'AKTIF' && !item.aktif) return false;
      if (statusFilter === 'NONAKTIF' && item.aktif) return false;
      if (!q) return true;
      return (
        item.nama.toLowerCase().includes(q) ||
        item.kecamatan.toLowerCase().includes(q) ||
        item.alamat.toLowerCase().includes(q)
      );
    });
  }, [items, search, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setFieldErrors({});
    setSubmitError(null);
    setModalOpen(true);
  };

  const openEdit = (item: BankSampah) => {
    setEditing(item);
    setForm({
      nama: item.nama,
      kecamatan: item.kecamatan,
      alamat: item.alamat,
      aktif: item.aktif,
    });
    setFieldErrors({});
    setSubmitError(null);
    setModalOpen(true);
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof BankFormState, string>> = {};
    if (!form.nama.trim()) errors.nama = 'Nama bank sampah wajib diisi.';
    if (!form.kecamatan.trim()) errors.kecamatan = 'Kecamatan wajib diisi.';
    if (!form.alamat.trim()) errors.alamat = 'Alamat lengkap wajib diisi.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    const payload: BankSampahPayload = {
      nama: form.nama.trim(),
      kecamatan: form.kecamatan.trim(),
      alamat: form.alamat.trim(),
      aktif: form.aktif,
    };

    setSubmitting(true);
    try {
      if (editing) {
        await updateBankSampah(editing.id, payload);
        notify.success('Bank sampah diperbarui', `${payload.nama} berhasil disimpan.`);
      } else {
        await createBankSampah(payload);
        notify.success('Bank sampah ditambahkan', `${payload.nama} berhasil didaftarkan.`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      const apiErr = extractApiError(err);
      setSubmitError(apiErr.message);
      notify.error('Gagal menyimpan bank sampah', apiErr.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAktif = async (item: BankSampah) => {
    setTogglingId(item.id);
    try {
      await updateBankSampah(item.id, {
        nama: item.nama,
        kecamatan: item.kecamatan,
        alamat: item.alamat,
        aktif: !item.aktif,
      });
      notify.success(
        'Status bank sampah diubah',
        `${item.nama} kini ${!item.aktif ? 'Aktif' : 'Nonaktif'}.`
      );
      await loadData();
    } catch (err) {
      const apiErr = extractApiError(err);
      notify.error('Gagal mengubah status', apiErr.message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteBankSampah(deleteTarget.id);
      notify.success('Bank sampah dihapus', `${deleteTarget.nama} telah dihapus.`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      const apiErr = extractApiError(err);
      notify.error('Tidak dapat menghapus bank sampah', apiErr.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Daftar Bank Sampah"
        description="Kelola lokasi bank sampah aktif maupun nonaktif. Bank nonaktif otomatis tidak dapat menerima setoran baru."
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
              Tambah Bank Sampah
            </Button>
          </>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, kecamatan, atau alamat..."
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-40">
            <Select
              aria-label="Filter status aktif bank sampah"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'AKTIF' | 'NONAKTIF')}
            >
              <option value="ALL">Semua Status</option>
              <option value="AKTIF">Aktif</option>
              <option value="NONAKTIF">Nonaktif</option>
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
            title="Gagal memuat data Bank Sampah"
            message={error.message}
            code={error.code}
            onRetry={() => void loadData()}
            retrying={loading}
          />
        </CardBody>
      ) : loading ? (
        <TableSkeleton rows={4} columns={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Building2 className="h-5 w-5" />}
          title={items.length === 0 ? 'Belum ada data Bank Sampah' : 'Tidak ada hasil yang cocok'}
          description={
            items.length === 0
              ? 'Tambahkan bank sampah pertama agar dapat menerima setoran dan mengatur kapasitas gudang.'
              : 'Coba ubah kata kunci pencarian atau filter status.'
          }
          action={
            items.length === 0 ? (
              <Button size="sm" onClick={openCreate} icon={<Plus className="h-3.5 w-3.5" />}>
                Tambah Bank Sampah
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200/80 text-left text-sm">
            <thead className="bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Nama Bank Sampah</th>
                <th className="px-5 py-3">Kecamatan</th>
                <th className="px-5 py-3">Alamat</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                    {item.nama}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">{item.kecamatan}</td>
                  <td className="max-w-xs truncate px-5 py-3.5 text-slate-600" title={item.alamat}>
                    {item.alamat}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <Badge tone={item.aktif ? 'emerald' : 'slate'} dot>
                      {item.aktif ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        loading={togglingId === item.id}
                        onClick={() => void handleToggleAktif(item)}
                        icon={<Power className="h-3.5 w-3.5" />}
                        title={item.aktif ? 'Nonaktifkan bank sampah' : 'Aktifkan bank sampah'}
                      >
                        {item.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(item)}
                        icon={<Pencil className="h-3.5 w-3.5" />}
                        aria-label={`Edit ${item.nama}`}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        onClick={() => setDeleteTarget(item)}
                        icon={<Trash2 className="h-3.5 w-3.5" />}
                        aria-label={`Hapus ${item.nama}`}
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

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={editing ? 'Edit Bank Sampah' : 'Tambah Bank Sampah Baru'}
        description="Pastikan nama bank sampah unik dan alamat operasional ditulis dengan jelas."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={submitting}>
              Batal
            </Button>
            <Button type="submit" form="bank-sampah-form" loading={submitting}>
              {editing ? 'Simpan Perubahan' : 'Simpan Bank Sampah'}
            </Button>
          </>
        }
      >
        <form id="bank-sampah-form" onSubmit={handleSubmit} className="space-y-4">
          {submitError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {submitError}
            </div>
          )}

          <FormField label="Nama Bank Sampah" htmlFor="bank-nama" required error={fieldErrors.nama}>
            <Input
              id="bank-nama"
              value={form.nama}
              onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
              placeholder="Contoh: Bank Sampah Sukolilo"
              hasError={Boolean(fieldErrors.nama)}
            />
          </FormField>

          <FormField label="Kecamatan" htmlFor="bank-kecamatan" required error={fieldErrors.kecamatan}>
            <Input
              id="bank-kecamatan"
              value={form.kecamatan}
              onChange={(e) => setForm((prev) => ({ ...prev, kecamatan: e.target.value }))}
              placeholder="Contoh: Sukolilo"
              hasError={Boolean(fieldErrors.kecamatan)}
            />
          </FormField>

          <FormField label="Alamat Lengkap" htmlFor="bank-alamat" required error={fieldErrors.alamat}>
            <Textarea
              id="bank-alamat"
              value={form.alamat}
              onChange={(e) => setForm((prev) => ({ ...prev, alamat: e.target.value }))}
              placeholder="Contoh: Jl. Keputih Tegal No. 12, Surabaya"
              hasError={Boolean(fieldErrors.alamat)}
            />
          </FormField>

          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
            <input
              type="checkbox"
              checked={form.aktif}
              onChange={(e) => setForm((prev) => ({ ...prev, aktif: e.target.checked }))}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-600"
            />
            <span className="text-xs leading-relaxed text-slate-600">
              <strong className="block font-semibold text-slate-800">Status Operasional Aktif</strong>
              Jika dinonaktifkan, bank sampah ini tidak dapat dipilih pada pengajuan atau persetujuan setoran.
            </span>
          </label>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
        title="Hapus Bank Sampah?"
        confirmLabel="Ya, Hapus"
        message={
          <>
            Anda akan menghapus <strong>{deleteTarget?.nama}</strong>. Penghapusan akan ditolak oleh
            server jika bank sampah masih memiliki data setoran atau kapasitas terkait.
          </>
        }
      />
    </Card>
  );
}
