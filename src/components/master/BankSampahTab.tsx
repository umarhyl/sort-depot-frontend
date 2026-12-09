import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowClockwise,
  Buildings,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Power,
  Trash,
} from '@phosphor-icons/react';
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
    <Card className="overflow-hidden">
      <CardHeader
        title="Daftar Bank Sampah"
        description="Bank sampah nonaktif otomatis tidak muncul pada formulir pengajuan setoran."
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
              Tambah Bank Sampah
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
            aria-label="Cari bank sampah"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, kecamatan, atau alamat"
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
          <span className="whitespace-nowrap font-mono text-xs text-ink-muted tabular-nums-strict">
            {filtered.length}/{items.length} data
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
        <TableSkeleton rows={4} columns={5} label="Memuat data bank sampah..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Buildings className="h-5 w-5" weight="duotone" />}
          title={items.length === 0 ? 'Belum ada data Bank Sampah' : 'Tidak ada hasil yang cocok'}
          description={
            items.length === 0
              ? 'Tambahkan bank sampah pertama agar dapat menerima setoran dan mengatur kapasitas gudang.'
              : 'Ubah kata kunci pencarian atau filter status.'
          }
          action={
            items.length === 0 ? (
              <Button
                size="sm"
                onClick={openCreate}
                icon={<Plus className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
              >
                Tambah Bank Sampah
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
                  <th className="px-5 py-3">Nama Bank Sampah</th>
                  <th className="px-5 py-3">Kecamatan</th>
                  <th className="px-5 py-3">Alamat</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-rule bg-surface">
                {filtered.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-inset/45">
                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-ink">
                      {item.nama}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-ink-secondary">
                      {item.kecamatan}
                    </td>
                    <td
                      className="max-w-xs truncate px-5 py-3.5 text-ink-secondary"
                      title={item.alamat}
                    >
                      {item.alamat}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <Badge tone={item.aktif ? 'moss' : 'neutral'} dot>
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
                          icon={<Power className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          {item.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(item)}
                          icon={<PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />}
                          aria-label={`Ubah ${item.nama}`}
                        >
                          Ubah
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-terracotta-text hover:bg-terracotta-tint"
                          onClick={() => setDeleteTarget(item)}
                          icon={<Trash className="h-3.5 w-3.5" aria-hidden="true" />}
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

          {/* Mobile Cards */}
          <div className="divide-y divide-dashed divide-rule md:hidden">
            {filtered.map((item) => (
              <div key={item.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink">{item.nama}</p>
                    <p className="text-xs text-ink-muted">{item.kecamatan}</p>
                  </div>
                  <Badge tone={item.aktif ? 'moss' : 'neutral'} dot>
                    {item.aktif ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-ink-secondary">{item.alamat}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    loading={togglingId === item.id}
                    onClick={() => void handleToggleAktif(item)}
                    icon={<Power className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    {item.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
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
              </div>
            ))}
          </div>
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title={editing ? 'Ubah Bank Sampah' : 'Tambah Bank Sampah Baru'}
        description="Pastikan nama bank sampah unik dan alamat operasional ditulis lengkap."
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
            <div
              role="alert"
              className="rounded-md border border-terracotta-border bg-terracotta-tint px-3.5 py-2.5 text-xs font-medium text-terracotta-ink"
            >
              {submitError}
            </div>
          )}

          <FormField label="Nama Bank Sampah" htmlFor="bank-nama" required error={fieldErrors.nama}>
            <Input
              id="bank-nama"
              value={form.nama}
              onChange={(e) => setForm((prev) => ({ ...prev, nama: e.target.value }))}
              placeholder="Nama unik bank sampah"
              hasError={Boolean(fieldErrors.nama)}
            />
          </FormField>

          <FormField
            label="Kecamatan"
            htmlFor="bank-kecamatan"
            required
            error={fieldErrors.kecamatan}
          >
            <Input
              id="bank-kecamatan"
              value={form.kecamatan}
              onChange={(e) => setForm((prev) => ({ ...prev, kecamatan: e.target.value }))}
              placeholder="Nama kecamatan lokasi"
              hasError={Boolean(fieldErrors.kecamatan)}
            />
          </FormField>

          <FormField
            label="Alamat Lengkap"
            htmlFor="bank-alamat"
            required
            error={fieldErrors.alamat}
          >
            <Textarea
              id="bank-alamat"
              value={form.alamat}
              onChange={(e) => setForm((prev) => ({ ...prev, alamat: e.target.value }))}
              placeholder="Jalan, nomor, dan keterangan wilayah"
              hasError={Boolean(fieldErrors.alamat)}
            />
          </FormField>

          <label className="flex items-start gap-3 rounded-md border border-rule bg-inset/50 p-3">
            <input
              type="checkbox"
              checked={form.aktif}
              onChange={(e) => setForm((prev) => ({ ...prev, aktif: e.target.checked }))}
              className="mt-0.5 h-4 w-4 accent-[#1B5E42]"
            />
            <span className="text-xs leading-relaxed text-ink-secondary">
              <strong className="block font-semibold text-ink">Status Operasional Aktif</strong>
              Jika dinonaktifkan, bank sampah tidak dapat dipilih pada pengajuan atau persetujuan
              setoran.
            </span>
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
        title="Hapus Bank Sampah?"
        confirmLabel="Ya, Hapus"
        message={
          <>
            Anda akan menghapus <strong>{deleteTarget?.nama}</strong>. Penghapusan ditolak oleh
            server jika bank sampah masih memiliki data setoran atau kapasitas terkait.
          </>
        }
      />
    </Card>
  );
}
