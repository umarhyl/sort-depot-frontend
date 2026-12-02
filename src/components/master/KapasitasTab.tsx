import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Warehouse,
} from 'lucide-react';
import {
  createKapasitas,
  extractApiError,
  fetchBankSampahList,
  fetchJenisSampahList,
  fetchKapasitasList,
  updateKapasitas,
} from '../../lib/fe2Api';
import { formatKg, formatNumber, formatPercent } from '../../lib/format';
import type {
  BankSampah,
  JenisSampah,
  KapasitasBankSampah,
} from '../../types/domain';
import type { MasterTabNotify } from './BankSampahTab';
import { Badge, KategoriBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CapacityBar } from '../ui/CapacityBar';
import { Card, CardBody, CardHeader } from '../ui/Card';
import { FormField, Input, Select } from '../ui/FormControls';
import { Modal } from '../ui/Modal';
import { EmptyState, ErrorState, TableSkeleton } from '../ui/StateBlocks';

interface CreateCapForm {
  bankSampahId: string;
  jenisSampahId: string;
  kapasitasMaksKg: string;
}

export function KapasitasTab({
  notify,
  renderTransportAction,
  refreshSignal = 0,
}: {
  notify: MasterTabNotify;
  renderTransportAction?: (slot: KapasitasBankSampah, onSuccess: () => void) => React.ReactNode;
  refreshSignal?: number;
}) {
  const [items, setItems] = useState<KapasitasBankSampah[]>([]);
  const [banks, setBanks] = useState<BankSampah[]>([]);
  const [jenisList, setJenisList] = useState<JenisSampah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const [bankFilter, setBankFilter] = useState<string>('');
  const [onlyWarning, setOnlyWarning] = useState(false);
  const [search, setSearch] = useState('');

  // Create Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateCapForm>({
    bankSampahId: '',
    jenisSampahId: '',
    kapasitasMaksKg: '',
  });
  const [createErrors, setCreateErrors] = useState<Partial<Record<keyof CreateCapForm, string>>>({});
  const [createSubmitError, setCreateSubmitError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Edit Maks Modal
  const [editTarget, setEditTarget] = useState<KapasitasBankSampah | null>(null);
  const [editMaksKg, setEditMaksKg] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [kapasitasData, bankData, jenisData] = await Promise.all([
        fetchKapasitasList(bankFilter || undefined),
        fetchBankSampahList().catch(() => [] as BankSampah[]),
        fetchJenisSampahList().catch(() => [] as JenisSampah[]),
      ]);
      setItems(kapasitasData);
      if (bankData.length > 0) setBanks(bankData);
      if (jenisData.length > 0) setJenisList(jenisData);
      setError(null);
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [bankFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData, refreshSignal]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .filter((item) => {
        if (onlyWarning && item.persenTerisi < 80) return false;
        if (!q) return true;
        return (
          item.namaBank.toLowerCase().includes(q) ||
          item.namaJenis.toLowerCase().includes(q) ||
          item.kategori.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.persenTerisi - a.persenTerisi);
  }, [items, onlyWarning, search]);

  const warningCount = useMemo(
    () => items.filter((item) => item.persenTerisi >= 80).length,
    [items]
  );

  const totalTerisiAll = useMemo(
    () => items.reduce((sum, item) => sum + item.terisiKg, 0),
    [items]
  );

  const totalMaksAll = useMemo(
    () => items.reduce((sum, item) => sum + item.kapasitasMaksKg, 0),
    [items]
  );

  const openCreate = () => {
    setCreateForm({
      bankSampahId: banks[0] ? String(banks[0].id) : '',
      jenisSampahId: jenisList[0] ? String(jenisList[0].id) : '',
      kapasitasMaksKg: '',
    });
    setCreateErrors({});
    setCreateSubmitError(null);
    setCreateOpen(true);
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCreateSubmitError(null);

    const errs: Partial<Record<keyof CreateCapForm, string>> = {};
    if (!createForm.bankSampahId) errs.bankSampahId = 'Pilih bank sampah.';
    if (!createForm.jenisSampahId) errs.jenisSampahId = 'Pilih jenis sampah.';
    const maksNum = Number(createForm.kapasitasMaksKg);
    if (!createForm.kapasitasMaksKg.trim() || !Number.isFinite(maksNum) || maksNum <= 0) {
      errs.kapasitasMaksKg = 'Kapasitas maksimum harus lebih besar dari 0 kg.';
    }
    setCreateErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCreating(true);
    try {
      await createKapasitas({
        bankSampahId: Number(createForm.bankSampahId),
        jenisSampahId: Number(createForm.jenisSampahId),
        kapasitasMaksKg: maksNum,
      });
      notify.success('Slot kapasitas ditambahkan', 'Konfigurasi kapasitas gudang berhasil disimpan.');
      setCreateOpen(false);
      await loadData();
    } catch (err) {
      const apiErr = extractApiError(err);
      setCreateSubmitError(apiErr.message);
      notify.error('Gagal menambah slot kapasitas', apiErr.message);
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (slot: KapasitasBankSampah) => {
    setEditTarget(slot);
    setEditMaksKg(String(slot.kapasitasMaksKg));
    setEditError(null);
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setEditError(null);

    const maksNum = Number(editMaksKg);
    if (!editMaksKg.trim() || !Number.isFinite(maksNum) || maksNum <= 0) {
      setEditError('Kapasitas maksimum harus berupa angka lebih besar dari 0.');
      return;
    }
    if (maksNum < editTarget.terisiKg) {
      setEditError(
        `Kapasitas maksimum tidak boleh lebih kecil dari kapasitas terisi saat ini (${formatKg(editTarget.terisiKg)}).`
      );
      return;
    }

    setUpdating(true);
    try {
      await updateKapasitas(editTarget.id, { kapasitasMaksKg: maksNum });
      notify.success(
        'Kapasitas maksimum diperbarui',
        `${editTarget.namaJenis} di ${editTarget.namaBank} kini berkapasitas ${formatKg(maksNum)}.`
      );
      setEditTarget(null);
      await loadData();
    } catch (err) {
      const apiErr = extractApiError(err);
      setEditError(apiErr.message);
      notify.error('Gagal memperbarui kapasitas', apiErr.message);
    } finally {
      setUpdating(false);
    }
  };

  const bankOptions = useMemo(() => {
    if (banks.length > 0) return banks.map((b) => ({ id: b.id, nama: b.nama }));
    const seen = new Map<number, { id: number; nama: string }>();
    for (const item of items) {
      if (!seen.has(item.bankSampahId)) {
        seen.set(item.bankSampahId, { id: item.bankSampahId, nama: item.namaBank });
      }
    }
    return Array.from(seen.values());
  }, [banks, items]);

  return (
    <div className="space-y-4">
      {/* Compact Capacity KPI Strip */}
      {!error && !loading && items.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-card">
            <p className="text-xs font-medium text-slate-500">Total Slot Terdaftar</p>
            <p className="mt-1 font-display text-xl font-bold text-slate-900 tabular-nums-strict">
              {formatNumber(items.length, 0)} slot
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 shadow-card">
            <p className="text-xs font-medium text-slate-500">Total Terisi / Kapasitas</p>
            <p className="mt-1 font-display text-xl font-bold text-slate-900 tabular-nums-strict">
              {formatKg(totalTerisiAll)}{' '}
              <span className="text-sm font-normal text-slate-500">/ {formatKg(totalMaksAll)}</span>
            </p>
          </div>
          <div
            className={`rounded-xl border px-4 py-3.5 shadow-card ${
              warningCount > 0
                ? 'border-amber-200 bg-amber-50/70'
                : 'border-emerald-200 bg-emerald-50/60'
            }`}
          >
            <p className="text-xs font-medium text-slate-600">Status Peringatan (≥80%)</p>
            <p
              className={`mt-1 font-display text-xl font-bold tabular-nums-strict ${
                warningCount > 0 ? 'text-amber-900' : 'text-emerald-800'
              }`}
            >
              {warningCount > 0 ? `${warningCount} slot perlu angkut` : 'Semua slot aman'}
            </p>
          </div>
        </div>
      )}

      <Card>
        <CardHeader
          title="Kapasitas Gudang & Pengangkutan"
          description="Atur batas kapasitas maksimum per bank & jenis sampah, serta catat pengangkutan ke pengepul untuk mengurangi terisiKg."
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
                Tambah Slot Kapasitas
              </Button>
            </>
          }
        />

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-5 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari bank atau jenis..."
                className="pl-9"
              />
            </div>

            <div className="w-full sm:w-52">
              <Select
                aria-label="Filter Bank Sampah"
                value={bankFilter}
                onChange={(e) => setBankFilter(e.target.value)}
              >
                <option value="">Semua Bank Sampah</option>
                {bankOptions.map((bank) => (
                  <option key={bank.id} value={String(bank.id)}>
                    {bank.nama}
                  </option>
                ))}
              </Select>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={onlyWarning}
                onChange={(e) => setOnlyWarning(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              />
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              Hanya ≥80%
            </label>
          </div>

          <span className="text-xs text-slate-500 tabular-nums-strict">
            Menampilkan {filtered.length} dari {items.length} slot
          </span>
        </div>

        {error ? (
          <CardBody>
            <ErrorState
              title="Gagal memuat data Kapasitas Gudang"
              message={error.message}
              code={error.code}
              onRetry={() => void loadData()}
              retrying={loading}
            />
          </CardBody>
        ) : loading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Warehouse className="h-5 w-5" />}
            title={items.length === 0 ? 'Belum ada data Kapasitas Gudang' : 'Tidak ada slot yang cocok'}
            description={
              items.length === 0
                ? 'Tambahkan konfigurasi kapasitas agar bank sampah dapat menerima jenis sampah terkait.'
                : 'Coba matikan filter peringatan ≥80% atau ubah bank sampah yang dipilih.'
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/80 text-left text-sm">
              <thead className="bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Bank Sampah</th>
                  <th className="px-5 py-3">Jenis Sampah</th>
                  <th className="px-5 py-3 text-right">Terisi / Maks</th>
                  <th className="px-5 py-3 text-right">Sisa</th>
                  <th className="min-w-[200px] px-5 py-3">Keterisian</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((slot) => {
                  const isWarning = slot.persenTerisi >= 80;
                  return (
                    <tr
                      key={slot.id}
                      className={`transition-colors ${
                        isWarning ? 'bg-amber-50/35 hover:bg-amber-50/60' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900">
                        {slot.namaBank}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <span className="font-medium text-slate-800">{slot.namaJenis}</span>
                          <KategoriBadge kategori={slot.kategori} />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right tabular-nums-strict">
                        <span className="font-semibold text-slate-900">
                          {formatKg(slot.terisiKg)}
                        </span>
                        <span className="text-xs text-slate-500">
                          {' '}
                          / {formatKg(slot.kapasitasMaksKg)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right tabular-nums-strict">
                        <Badge tone={isWarning ? 'amber' : 'emerald'}>
                          {formatKg(slot.sisaKg)}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <CapacityBar
                          terisiKg={slot.terisiKg}
                          kapasitasMaksKg={slot.kapasitasMaksKg}
                          persenTerisi={slot.persenTerisi}
                          showNumbers={false}
                          compact
                        />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEdit(slot)}
                            icon={<Pencil className="h-3.5 w-3.5" />}
                          >
                            Atur Maks
                          </Button>
                          {renderTransportAction?.(slot, () => void loadData())}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Create Capacity Modal */}
      <Modal
        open={createOpen}
        onClose={() => !creating && setCreateOpen(false)}
        title="Tambah Slot Kapasitas Gudang"
        description="Pasangkan bank sampah dengan jenis sampah beserta kapasitas maksimum penyimpanannya."
        footer={
          <>
            <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={creating}>
              Batal
            </Button>
            <Button type="submit" form="create-kapasitas-form" loading={creating}>
              Simpan Slot Kapasitas
            </Button>
          </>
        }
      >
        <form id="create-kapasitas-form" onSubmit={handleCreateSubmit} className="space-y-4">
          {createSubmitError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {createSubmitError}
            </div>
          )}

          <FormField
            label="Bank Sampah"
            htmlFor="cap-bank"
            required
            error={createErrors.bankSampahId}
          >
            <Select
              id="cap-bank"
              value={createForm.bankSampahId}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, bankSampahId: e.target.value }))}
              hasError={Boolean(createErrors.bankSampahId)}
            >
              <option value="">Pilih Bank Sampah</option>
              {banks.map((bank) => (
                <option key={bank.id} value={String(bank.id)}>
                  {bank.nama}
                  {!bank.aktif ? ' (Nonaktif)' : ''}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            label="Jenis Sampah"
            htmlFor="cap-jenis"
            required
            error={createErrors.jenisSampahId}
          >
            <Select
              id="cap-jenis"
              value={createForm.jenisSampahId}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, jenisSampahId: e.target.value }))
              }
              hasError={Boolean(createErrors.jenisSampahId)}
            >
              <option value="">Pilih Jenis Sampah</option>
              {jenisList.map((jenis) => (
                <option key={jenis.id} value={String(jenis.id)}>
                  {jenis.nama} ({jenis.kategori})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            label="Kapasitas Maksimum (kg)"
            htmlFor="cap-maks"
            required
            error={createErrors.kapasitasMaksKg}
          >
            <Input
              id="cap-maks"
              type="number"
              min={0.1}
              step="0.1"
              value={createForm.kapasitasMaksKg}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, kapasitasMaksKg: e.target.value }))
              }
              placeholder="Contoh: 100"
              hasError={Boolean(createErrors.kapasitasMaksKg)}
            />
          </FormField>
        </form>
      </Modal>

      {/* Edit Max Capacity Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => !updating && setEditTarget(null)}
        title="Atur Kapasitas Maksimum"
        description={
          editTarget ? `${editTarget.namaBank} — ${editTarget.namaJenis}` : undefined
        }
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setEditTarget(null)} disabled={updating}>
              Batal
            </Button>
            <Button type="submit" form="edit-kapasitas-form" loading={updating}>
              Simpan Kapasitas
            </Button>
          </>
        }
      >
        {editTarget && (
          <form id="edit-kapasitas-form" onSubmit={handleEditSubmit} className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="grid grid-cols-3 gap-2 tabular-nums-strict">
                <div>
                  <p className="text-slate-500">Terisi Saat Ini</p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {formatKg(editTarget.terisiKg)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Maks Saat Ini</p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {formatKg(editTarget.kapasitasMaksKg)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Keterisian</p>
                  <p className="mt-0.5 font-semibold text-slate-900">
                    {formatPercent(editTarget.persenTerisi)}
                  </p>
                </div>
              </div>
            </div>

            {editError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {editError}
              </div>
            )}

            <FormField
              label="Kapasitas Maksimum Baru (kg)"
              htmlFor="edit-cap-maks"
              required
              hint={`Minimal ${formatKg(editTarget.terisiKg)} (tidak boleh lebih kecil dari berat terisi saat ini).`}
            >
              <Input
                id="edit-cap-maks"
                type="number"
                min={editTarget.terisiKg}
                step="0.1"
                value={editMaksKg}
                onChange={(e) => setEditMaksKg(e.target.value)}
                hasError={Boolean(editError)}
              />
            </FormField>
          </form>
        )}
      </Modal>
    </div>
  );
}
