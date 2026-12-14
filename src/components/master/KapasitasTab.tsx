import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowClockwise,
  PencilSimple,
  Plus,
  Warehouse,
  Warning,
} from '@phosphor-icons/react';
import {
  createKapasitas,
  extractApiError,
  fetchBankSampahList,
  fetchJenisSampahList,
  fetchKapasitasList,
  updateKapasitas,
} from '../../lib/fe2Api';
import { formatKg, formatNumber, formatPercent } from '../../lib/format';
import type { BankSampah, JenisSampah, KapasitasBankSampah } from '../../types/domain';
import type { MasterTabNotify } from './BankSampahTab';
import { Badge, KategoriBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { CapacityBar } from '../ui/CapacityBar';
import { Card, CardBody, CardHeader } from '../ui/Card';
import { FormField, Input, Select } from '../ui/FormControls';
import { Modal } from '../ui/Modal';
import { EmptyState, ErrorState, TableSkeleton } from '../ui/StateBlocks';
import { MasterFilterBar } from './MasterFilterBar';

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

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<CreateCapForm>({
    bankSampahId: '',
    jenisSampahId: '',
    kapasitasMaksKg: '',
  });
  const [createErrors, setCreateErrors] = useState<Partial<Record<keyof CreateCapForm, string>>>(
    {}
  );
  const [createSubmitError, setCreateSubmitError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [editTarget, setEditTarget] = useState<KapasitasBankSampah | null>(null);
  const [editMaksKg, setEditMaksKg] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      fetchBankSampahList(controller.signal).catch(() => [] as BankSampah[]),
      fetchJenisSampahList(controller.signal).catch(() => [] as JenisSampah[]),
    ]).then(([bankData, jenisData]) => {
      if (controller.signal.aborted) return;
      if (bankData.length > 0) setBanks(bankData);
      if (jenisData.length > 0) setJenisList(jenisData);
    });
    return () => controller.abort();
  }, []);

  const loadData = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const kapasitasData = await fetchKapasitasList(bankFilter || undefined, controller.signal);
      if (abortRef.current !== controller) return;
      setItems(kapasitasData);
      setError(null);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setError(extractApiError(err));
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
      }
    }
  }, [bankFilter]);

  useEffect(() => {
    void loadData();
    return () => {
      abortRef.current?.abort();
    };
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
      {!error && !loading && items.length > 0 && (
        <div className="grid grid-cols-1 divide-y divide-dashed divide-rule rounded-lg border border-rule bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4">
            <p className="text-xs font-semibold text-ink-muted">Total Slot Terdaftar</p>
            <p className="mt-1 font-mono text-xl font-bold text-ink tabular-nums-strict">
              {formatNumber(items.length, 0)} slot
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-semibold text-ink-muted">Total Terisi / Kapasitas</p>
            <p className="mt-1 font-mono text-xl font-bold text-ink tabular-nums-strict">
              {formatKg(totalTerisiAll)}{' '}
              <span className="text-sm font-normal text-ink-muted">/ {formatKg(totalMaksAll)}</span>
            </p>
          </div>
          <div
            className={`px-5 py-4 ${
              warningCount > 0 ? 'bg-copper-tint/70' : 'bg-moss-tint/60'
            }`}
          >
            <p className="text-xs font-semibold text-ink-secondary">Status Peringatan (&gt;=80%)</p>
            <p
              className={`mt-1 font-display text-xl font-bold tabular-nums-strict ${
                warningCount > 0 ? 'text-copper-ink' : 'text-moss-ink'
              }`}
            >
              {warningCount > 0 ? `${warningCount} slot perlu angkut` : 'Semua slot aman'}
            </p>
          </div>
        </div>
      )}

      <Card className="overflow-hidden">
        <CardHeader
          title="Kapasitas Gudang & Pengangkutan"
          description="Atur batas kapasitas maksimum per bank dan catat pengangkutan ke pengepul untuk mengosongkan slot."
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
                Tambah Slot Kapasitas
              </Button>
            </>
          }
        />

        <MasterFilterBar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Cari bank atau jenis sampah"
          searchAriaLabel="Cari bank atau jenis sampah"
          searchClassName="w-full sm:w-56"
          countLabel={`${filtered.length}/${items.length} slot`}
        >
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

          <label className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-2 rounded-md border border-rule-strong bg-surface px-3 text-xs font-semibold text-ink hover:bg-inset">
            <input
              type="checkbox"
              checked={onlyWarning}
              onChange={(e) => setOnlyWarning(e.target.checked)}
              className="h-4 w-4 accent-[#9A4208]"
            />
            <Warning className="h-3.5 w-3.5 text-copper-text" weight="fill" aria-hidden="true" />
            Hanya &gt;=80%
          </label>
        </MasterFilterBar>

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
          <TableSkeleton rows={6} columns={6} label="Memuat data kapasitas gudang..." />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Warehouse className="h-5 w-5" weight="duotone" />}
            title={
              items.length === 0 ? 'Belum ada data Kapasitas Gudang' : 'Tidak ada slot yang cocok'
            }
            description={
              items.length === 0
                ? 'Tambahkan konfigurasi kapasitas agar bank sampah dapat menerima jenis sampah terkait.'
                : 'Matikan filter peringatan >=80% atau ubah bank sampah yang dipilih.'
            }
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-rule text-left text-sm">
                <thead className="bg-inset/70 text-xs font-semibold text-ink-secondary">
                  <tr>
                    <th className="px-4 py-3">Bank Sampah</th>
                    <th className="px-3.5 py-3">Jenis Sampah</th>
                    <th className="px-3 py-3 text-right">Terisi / Maks</th>
                    <th className="px-3 py-3 text-right">Sisa</th>
                    <th className="min-w-[160px] px-3.5 py-3">Keterisian</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed divide-rule bg-surface">
                  {filtered.map((slot) => {
                    const isWarning = slot.persenTerisi >= 80;
                    return (
                      <tr
                        key={slot.id}
                        className={`transition-colors ${
                          isWarning
                            ? 'bg-copper-tint/45 hover:bg-copper-tint/70'
                            : 'hover:bg-inset/45'
                        }`}
                      >
                        <td className="px-4 py-3.5 font-semibold text-ink">
                          {slot.namaBank}
                        </td>
                        <td className="px-3.5 py-3.5">
                          <div className="flex flex-col items-start gap-1">
                            <span className="font-medium text-ink">{slot.namaJenis}</span>
                            <KategoriBadge kategori={slot.kategori} />
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-right font-mono tabular-nums-strict">
                          <span className="font-semibold text-ink">{formatKg(slot.terisiKg)}</span>
                          <span className="text-xs text-ink-muted">
                            {' '}
                            / {formatKg(slot.kapasitasMaksKg)}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-right tabular-nums-strict">
                          <Badge tone={isWarning ? 'copper' : 'moss'} className="font-mono">
                            {formatKg(slot.sisaKg)}
                          </Badge>
                        </td>
                        <td className="px-3.5 py-3.5">
                          <CapacityBar
                            terisiKg={slot.terisiKg}
                            kapasitasMaksKg={slot.kapasitasMaksKg}
                            persenTerisi={slot.persenTerisi}
                            showNumbers={false}
                            compact
                          />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEdit(slot)}
                              icon={<PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />}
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

            {/* Mobile Cards */}
            <div className="divide-y divide-dashed divide-rule md:hidden">
              {filtered.map((slot) => {
                const isWarning = slot.persenTerisi >= 80;
                return (
                  <div
                    key={slot.id}
                    className={`space-y-3 p-4 ${isWarning ? 'bg-copper-tint/40' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-ink">{slot.namaJenis}</p>
                        <p className="text-xs text-ink-muted">{slot.namaBank}</p>
                      </div>
                      <KategoriBadge kategori={slot.kategori} />
                    </div>
                    <CapacityBar
                      terisiKg={slot.terisiKg}
                      kapasitasMaksKg={slot.kapasitasMaksKg}
                      persenTerisi={slot.persenTerisi}
                    />
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEdit(slot)}
                        icon={<PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        Atur Maks
                      </Button>
                      {renderTransportAction?.(slot, () => void loadData())}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Card>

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
            <div
              role="alert"
              className="rounded-md border border-terracotta-border bg-terracotta-tint px-3.5 py-2.5 text-xs font-medium text-terracotta-ink"
            >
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
              <option value="">Pilih bank sampah</option>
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
              <option value="">Pilih jenis sampah</option>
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
              min={0.01}
              step="0.01"
              value={createForm.kapasitasMaksKg}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, kapasitasMaksKg: e.target.value }))
              }
              placeholder="Batas kapasitas dalam kg"
              hasError={Boolean(createErrors.kapasitasMaksKg)}
            />
          </FormField>
        </form>
      </Modal>

      <Modal
        open={Boolean(editTarget)}
        onClose={() => !updating && setEditTarget(null)}
        title="Atur Kapasitas Maksimum"
        description={editTarget ? `${editTarget.namaBank}: ${editTarget.namaJenis}` : undefined}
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
            <div className="rounded-md border border-rule bg-inset/60 p-3.5 text-xs">
              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums-strict">
                <div>
                  <p className="font-sans text-ink-muted">Terisi</p>
                  <p className="mt-0.5 font-semibold text-ink">{formatKg(editTarget.terisiKg)}</p>
                </div>
                <div>
                  <p className="font-sans text-ink-muted">Maks Kini</p>
                  <p className="mt-0.5 font-semibold text-ink">
                    {formatKg(editTarget.kapasitasMaksKg)}
                  </p>
                </div>
                <div>
                  <p className="font-sans text-ink-muted">Keterisian</p>
                  <p className="mt-0.5 font-semibold text-ink">
                    {formatPercent(editTarget.persenTerisi)}
                  </p>
                </div>
              </div>
            </div>

            {editError && (
              <div
                role="alert"
                className="rounded-md border border-terracotta-border bg-terracotta-tint px-3.5 py-2.5 text-xs font-medium text-terracotta-ink"
              >
                {editError}
              </div>
            )}

            <FormField
              label="Kapasitas Maksimum Baru (kg)"
              htmlFor="edit-cap-maks"
              required
              hint={`Minimal ${formatKg(editTarget.terisiKg)} (tidak boleh lebih kecil dari berat terisi).`}
            >
              <Input
                id="edit-cap-maks"
                type="number"
                min={editTarget.terisiKg}
                step="0.01"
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
