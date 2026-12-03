import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Award, Pencil, Phone, Plus, RefreshCw, Search, Trash2, Users } from 'lucide-react';
import {
  createWarga,
  deleteWarga,
  extractApiError,
  fetchWargaList,
  updateWarga,
  type WargaPayload,
} from '../../lib/fe2Api';
import { formatPoin } from '../../lib/format';
import type { Warga } from '../../types/domain';
import type { MasterTabNotify } from './BankSampahTab';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardBody, CardHeader } from '../ui/Card';
import { FormField, Input, Textarea } from '../ui/FormControls';
import { ConfirmDialog, Modal } from '../ui/Modal';
import { EmptyState, ErrorState, TableSkeleton } from '../ui/StateBlocks';

interface WargaFormState {
  nama: string;
  noTelepon: string;
  alamat: string;
}

const initialForm: WargaFormState = {
  nama: '',
  noTelepon: '',
  alamat: '',
};

export function WargaTab({ notify }: { notify: MasterTabNotify }) {
  const [items, setItems] = useState<Warga[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Warga | null>(null);
  const [form, setForm] = useState<WargaFormState>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof WargaFormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Warga | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchWargaList();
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
    if (!q) return items;
    return items.filter(
      (item) =>
        item.nama.toLowerCase().includes(q) ||
        item.noTelepon.toLowerCase().includes(q) ||
        item.alamat.toLowerCase().includes(q)
    );
  }, [items, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setFieldErrors({});
    setSubmitError(null);
    setModalOpen(true);
  };

  const openEdit = (item: Warga) => {
    setEditing(item);
    setForm({
      nama: item.nama,
      noTelepon: item.noTelepon,
      alamat: item.alamat,
    });
    setFieldErrors({});
    setSubmitError(null);
    setModalOpen(true);
  };

  const validate = (): boolean => {
    const errors: Partial<Record<keyof WargaFormState, string>> = {};
    if (!form.nama.trim()) errors.nama = 'Nama warga wajib diisi.';
    const cleanPhone = form.noTelepon.trim();
    if (!cleanPhone) {
      errors.noTelepon = 'Nomor telepon wajib diisi.';
    } else if (!/^[0-9+\-\s]{8,16}$/.test(cleanPhone)) {
      errors.noTelepon = 'Format nomor telepon tidak valid (8–16 digit angka).';
    }
    if (!form.alamat.trim()) errors.alamat = 'Alamat warga wajib diisi.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    const payload: WargaPayload = {
      nama: form.nama.trim(),
      noTelepon: form.noTelepon.trim(),
      alamat: form.alamat.trim(),
    };

    setSubmitting(true);
    try {
      if (editing) {
        await updateWarga(editing.id, payload);
        notify.success('Data warga diperbarui', `${payload.nama} berhasil disimpan.`);
      } else {
        await createWarga(payload);
        notify.success('Warga ditambahkan', `${payload.nama} berhasil didaftarkan.`);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      const apiErr = extractApiError(err);
      setSubmitError(apiErr.message);
      notify.error('Gagal menyimpan data warga', apiErr.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteWarga(deleteTarget.id);
      notify.success('Data warga dihapus', `${deleteTarget.nama} telah dihapus.`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      const apiErr = extractApiError(err);
      notify.error('Tidak dapat menghapus warga', apiErr.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Daftar Warga Penyetor"
        description="Saldo poin warga diperbarui secara otomatis oleh backend setiap setoran berstatus SELESAI."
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
              Tambah Warga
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
            placeholder="Cari nama, nomor telepon, atau alamat..."
            className="pl-9"
          />
        </div>
        <span className="text-xs text-slate-500 tabular-nums-strict">
          {filtered.length} dari {items.length} warga terdaftar
        </span>
      </div>

      {error ? (
        <CardBody>
          <ErrorState
            title="Gagal memuat data Warga"
            message={error.message}
            code={error.code}
            onRetry={() => void loadData()}
            retrying={loading}
          />
        </CardBody>
      ) : loading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title={items.length === 0 ? 'Belum ada data Warga' : 'Tidak ada hasil yang cocok'}
          description={
            items.length === 0
              ? 'Daftarkan warga penyetor pertama agar dapat dipilih pada formulir pengajuan setoran.'
              : 'Coba ubah kata kunci pencarian Anda.'
          }
          action={
            items.length === 0 ? (
              <Button size="sm" onClick={openCreate} icon={<Plus className="h-3.5 w-3.5" />}>
                Tambah Warga
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200/80 text-left text-sm">
            <thead className="bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Nama Warga</th>
                <th className="px-5 py-3">No. Telepon</th>
                <th className="px-5 py-3">Alamat</th>
                <th className="px-5 py-3 text-right">Saldo Poin</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                    {item.nama}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-slate-600 tabular-nums-strict">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {item.noTelepon}
                    </span>
                  </td>
                  <td className="max-w-xs truncate px-5 py-3.5 text-slate-600" title={item.alamat}>
                    {item.alamat}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right tabular-nums-strict">
                    <Badge tone="emerald">
                      <Award className="h-3 w-3" aria-hidden="true" />
                      {formatPoin(item.saldoPoin)}
                    </Badge>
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
        title={editing ? 'Edit Data Warga' : 'Tambah Warga Baru'}
        description="Nomor telepon bersifat unik per warga. Saldo poin dikelola otomatis oleh transaksi setoran."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={submitting}>
              Batal
            </Button>
            <Button type="submit" form="warga-form" loading={submitting}>
              {editing ? 'Simpan Perubahan' : 'Simpan Warga'}
            </Button>
          </>
        }
      >
        <form id="warga-form" onSubmit={handleSubmit} className="space-y-4">
          {submitError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {submitError}
            </div>
          )}

          <FormField label="Nama Lengkap" htmlFor="warga-nama" required error={fieldErrors.nama}>
            <Input
              id="warga-nama"
              value={form.nama}
              onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
              placeholder="Contoh: Budi Santoso"
              hasError={Boolean(fieldErrors.nama)}
            />
          </FormField>

          <FormField
            label="Nomor Telepon"
            htmlFor="warga-telp"
            required
            hint="Nomor telepon harus unik dan belum digunakan warga lain."
            error={fieldErrors.noTelepon}
          >
            <Input
              id="warga-telp"
              value={form.noTelepon}
              onChange={(e) => setForm((prev) => ({ ...prev, noTelepon: e.target.value }))}
              placeholder="Contoh: 081234567001"
              hasError={Boolean(fieldErrors.noTelepon)}
            />
          </FormField>

          <FormField label="Alamat" htmlFor="warga-alamat" required error={fieldErrors.alamat}>
            <Textarea
              id="warga-alamat"
              value={form.alamat}
              onChange={(e) => setForm((prev) => ({ ...prev, alamat: e.target.value }))}
              placeholder="Contoh: Keputih Gang 3 No. 10"
              hasError={Boolean(fieldErrors.alamat)}
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
        title="Hapus Data Warga?"
        confirmLabel="Ya, Hapus"
        message={
          <>
            Anda akan menghapus data warga <strong>{deleteTarget?.nama}</strong>. Penghapusan akan
            ditolak oleh backend jika warga masih memiliki riwayat setoran.
          </>
        }
      />
    </Card>
  );
}
