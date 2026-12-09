import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowClockwise,
  MagnifyingGlass,
  Medal,
  PencilSimple,
  Phone,
  Plus,
  Trash,
  Users,
} from '@phosphor-icons/react';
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
      errors.noTelepon = 'Format nomor telepon tidak valid (8-16 digit angka).';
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
    <Card className="overflow-hidden">
      <CardHeader
        title="Daftar Warga Penyetor"
        description="Saldo poin diperbarui otomatis oleh backend saat setoran berstatus Selesai."
        action={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadData()}
              loading={loading}
              icon={<ArrowClockwise className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Muat Ulang
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={openCreate}
              icon={<Plus className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
            >
              Tambah Warga
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-inset/50 px-4 py-3 sm:px-5">
        <div className="relative w-full sm:max-w-xs">
          <MagnifyingGlass
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            aria-label="Cari data warga"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, nomor telepon, atau alamat"
            className="pl-9"
          />
        </div>
        <span className="font-mono text-xs text-ink-muted tabular-nums-strict">
          {filtered.length}/{items.length} warga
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
        <TableSkeleton rows={5} columns={5} label="Memuat daftar warga..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" weight="duotone" />}
          title={items.length === 0 ? 'Belum ada data Warga' : 'Tidak ada hasil yang cocok'}
          description={
            items.length === 0
              ? 'Daftarkan warga penyetor pertama agar dapat dipilih pada formulir setoran.'
              : 'Ubah kata kunci pencarian.'
          }
          action={
            items.length === 0 ? (
              <Button
                size="sm"
                onClick={openCreate}
                icon={<Plus className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
              >
                Tambah Warga
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full divide-y divide-rule text-left text-sm">
              <thead className="bg-inset/70 text-xs font-semibold text-ink-secondary">
                <tr>
                  <th className="px-5 py-3">Nama Warga</th>
                  <th className="px-5 py-3">No. Telepon</th>
                  <th className="px-5 py-3">Alamat</th>
                  <th className="px-5 py-3 text-right">Saldo Poin</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-rule bg-surface">
                {filtered.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-inset/45">
                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-ink">
                      {item.nama}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-ink-secondary tabular-nums-strict">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                        {item.noTelepon}
                      </span>
                    </td>
                    <td
                      className="max-w-xs truncate px-5 py-3.5 text-ink-secondary"
                      title={item.alamat}
                    >
                      {item.alamat}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right tabular-nums-strict">
                      <Badge tone="moss" className="font-mono font-semibold">
                        <Medal className="h-3.5 w-3.5" weight="duotone" aria-hidden="true" />
                        {formatPoin(item.saldoPoin)}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(item)}
                          icon={<PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          Ubah
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-terracotta-text hover:bg-terracotta-tint"
                          onClick={() => setDeleteTarget(item)}
                          icon={<Trash className="h-3.5 w-3.5" aria-hidden="true" />}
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

          {/* Mobile Cards */}
          <div className="divide-y divide-dashed divide-rule md:hidden">
            {filtered.map((item) => (
              <div key={item.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink">{item.nama}</p>
                    <p className="font-mono text-xs text-ink-muted tabular-nums-strict">
                      {item.noTelepon}
                    </p>
                  </div>
                  <Badge tone="moss" className="font-mono font-semibold">
                    {formatPoin(item.saldoPoin)}
                  </Badge>
                </div>
                <p className="text-xs text-ink-secondary">{item.alamat}</p>
                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(item)}
                    icon={<PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Ubah
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-terracotta-text hover:bg-terracotta-tint"
                    onClick={() => setDeleteTarget(item)}
                    icon={<Trash className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Hapus
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={editing ? 'Ubah Data Warga' : 'Tambah Warga Baru'}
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
            <div
              role="alert"
              className="rounded-md border border-terracotta-border bg-terracotta-tint px-3.5 py-2.5 text-xs font-medium text-terracotta-ink"
            >
              {submitError}
            </div>
          )}

          <FormField label="Nama Lengkap" htmlFor="warga-nama" required error={fieldErrors.nama}>
            <Input
              id="warga-nama"
              value={form.nama}
              onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
              placeholder="Nama lengkap warga"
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
              placeholder="Nomor telepon aktif (8-16 digit)"
              hasError={Boolean(fieldErrors.noTelepon)}
            />
          </FormField>

          <FormField label="Alamat" htmlFor="warga-alamat" required error={fieldErrors.alamat}>
            <Textarea
              id="warga-alamat"
              value={form.alamat}
              onChange={(e) => setForm((prev) => ({ ...prev, alamat: e.target.value }))}
              placeholder="Alamat tempat tinggal warga"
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
            Anda akan menghapus data warga <strong>{deleteTarget?.nama}</strong>. Penghapusan
            ditolak oleh backend jika warga masih memiliki riwayat setoran.
          </>
        }
      />
    </Card>
  );
}
