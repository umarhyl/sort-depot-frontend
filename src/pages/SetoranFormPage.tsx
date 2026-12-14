import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router';
import {
  ArrowLeft,
  Buildings,
  Package,
  Plus,
  Receipt,
  Trash,
  Truck,
  Warning,
} from '@phosphor-icons/react';
import { Button } from '../components/ui/Button';
import { CapacityBar } from '../components/ui/CapacityBar';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { FormField, Input, Select, Textarea } from '../components/ui/FormControls';
import { ErrorState, SkeletonBlock } from '../components/ui/StateBlocks';
import { extractApiError } from '../lib/api';
import {
  calcSubtotalPoin,
  formatDateOnlyId,
  formatKategoriLabel,
  formatKg,
  formatMetodeLabel,
  formatPoin,
  getLocalTodayYmd,
} from '../lib/format';
import {
  createSetoran,
  fetchSetoranDetail,
  fetchSetoranFormOptions,
  updateSetoran,
} from '../lib/setoranApi';
import type {
  AppOutletContext,
  MetodeSetoran,
  SetoranFormBankOption,
  SetoranFormJenisOption,
  SetoranFormWargaOption,
  StatusSetoran,
} from '../types/domain';

interface ItemRowState {
  key: number;
  jenisSampahId: string;
  beratKg: string;
}

const METODE_CARDS: Array<{
  value: MetodeSetoran;
  label: string;
  desc: string;
  icon: typeof Package;
}> = [
  {
    value: 'ANTAR_SENDIRI',
    label: 'Antar Sendiri',
    desc: 'Warga membawa sampah langsung ke lokasi bank sampah',
    icon: Package,
  },
  {
    value: 'JEMPUT',
    label: 'Jemput Kurir',
    desc: 'Petugas menjemput sampah ke alamat terdaftar warga',
    icon: Truck,
  },
];

export default function SetoranFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { role, user } = useOutletContext<AppOutletContext>();
  const errorBannerRef = useRef<HTMLDivElement | null>(null);
  const bankAbortRef = useRef<AbortController | null>(null);

  const [wargaList, setWargaList] = useState<SetoranFormWargaOption[]>([]);
  const [bankList, setBankList] = useState<SetoranFormBankOption[]>([]);
  const [jenisList, setJenisList] = useState<SetoranFormJenisOption[]>([]);

  const [wargaId, setWargaId] = useState('');
  const [bankSampahId, setBankSampahId] = useState('');
  const [metode, setMetode] = useState<MetodeSetoran>('ANTAR_SENDIRI');
  const [jadwalTanggal, setJadwalTanggal] = useState(() => getLocalTodayYmd());
  const [catatan, setCatatan] = useState('');
  const [items, setItems] = useState<ItemRowState[]>([{ key: 1, jenisSampahId: '', beratKg: '' }]);
  const [nextKey, setNextKey] = useState(2);

  const [editStatus, setEditStatus] = useState<StatusSetoran | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [jenisLoading, setJenisLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<{ message: string; code?: string } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (submitError) {
      errorBannerRef.current?.focus();
    }
  }, [submitError]);

  useEffect(() => {
    return () => {
      bankAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function init() {
      setInitialLoading(true);
      setLoadError(null);
      try {
        if (isEdit && id) {
          const [baseOptions, detail] = await Promise.all([
            fetchSetoranFormOptions(undefined, controller.signal),
            fetchSetoranDetail(id, controller.signal),
          ]);
          if (controller.signal.aborted) return;

          setWargaList(baseOptions.warga);
          setBankList(baseOptions.bankSampah);
          setEditStatus(detail.status);
          setWargaId(String(detail.warga.id));
          setBankSampahId(String(detail.bankSampah.id));
          setMetode(detail.metode);
          setJadwalTanggal(detail.jadwalTanggal);
          setCatatan(detail.catatan ?? '');

          const bankOpts = await fetchSetoranFormOptions(detail.bankSampah.id, controller.signal);
          if (controller.signal.aborted) return;
          setJenisList(bankOpts.jenisSampah);

          const mappedRows = detail.detailSetoran.map((d, idx) => ({
            key: idx + 1,
            jenisSampahId: String(d.jenisSampahId),
            beratKg: String(d.beratKg),
          }));
          setItems(
            mappedRows.length > 0 ? mappedRows : [{ key: 1, jenisSampahId: '', beratKg: '' }]
          );
          setNextKey(mappedRows.length + 2);
        } else {
          const baseOptions = await fetchSetoranFormOptions(undefined, controller.signal);
          if (controller.signal.aborted) return;
          setWargaList(baseOptions.warga);
          setBankList(baseOptions.bankSampah);
          if (role === 'WARGA') {
            const ownId = user.wargaId ?? baseOptions.warga[0]?.id;
            if (ownId) setWargaId(String(ownId));
          }
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        const parsed = extractApiError(err);
        setLoadError({ message: parsed.message, code: parsed.code });
      } finally {
        if (!controller.signal.aborted) setInitialLoading(false);
      }
    }

    void init();
    return () => {
      controller.abort();
    };
  }, [id, isEdit, role, user.wargaId]);

  const handleBankChange = async (newBankId: string) => {
    bankAbortRef.current?.abort();
    setBankSampahId(newBankId);
    setSubmitError(null);
    if (!newBankId) {
      bankAbortRef.current = null;
      setJenisLoading(false);
      setJenisList([]);
      setItems((prev) => prev.map((row) => ({ ...row, jenisSampahId: '' })));
      return;
    }

    const controller = new AbortController();
    bankAbortRef.current = controller;
    setJenisLoading(true);
    try {
      const opts = await fetchSetoranFormOptions(newBankId, controller.signal);
      if (bankAbortRef.current !== controller) return;
      setJenisList(opts.jenisSampah);
      const validIds = new Set(opts.jenisSampah.map((j) => String(j.id)));
      setItems((prev) =>
        prev.map((row) =>
          validIds.has(row.jenisSampahId) ? row : { ...row, jenisSampahId: '' }
        )
      );
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setSubmitError(extractApiError(err).message);
    } finally {
      if (bankAbortRef.current === controller) {
        setJenisLoading(false);
      }
    }
  };

  const jenisMap = useMemo(() => new Map(jenisList.map((j) => [String(j.id), j])), [jenisList]);
  const selectedWarga = useMemo(
    () => wargaList.find((w) => String(w.id) === wargaId) ?? null,
    [wargaList, wargaId]
  );
  const selectedBank = useMemo(
    () => bankList.find((b) => String(b.id) === bankSampahId) ?? null,
    [bankList, bankSampahId]
  );

  const duplicateJenisIds = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of items) {
      if (row.jenisSampahId) {
        counts.set(row.jenisSampahId, (counts.get(row.jenisSampahId) ?? 0) + 1);
      }
    }
    return new Set([...counts.entries()].filter(([, c]) => c > 1).map(([k]) => k));
  }, [items]);

  const summary = useMemo(() => {
    let totalBeratKg = 0;
    let totalPoin = 0;
    let overCapacityCount = 0;
    const validLines: Array<{ key: number; nama: string; beratKg: number; subtotal: number }> = [];

    for (const row of items) {
      const berat = Number(row.beratKg || 0);
      const jenis = jenisMap.get(row.jenisSampahId);
      if (berat > 0 && jenis) {
        const subtotal = calcSubtotalPoin(berat, jenis.poinPerKg);
        totalBeratKg += berat;
        totalPoin += subtotal;
        if (berat > jenis.sisaKg) overCapacityCount += 1;
        validLines.push({ key: row.key, nama: jenis.nama, beratKg: berat, subtotal });
      }
    }

    return {
      totalBeratKg: Number(totalBeratKg.toFixed(2)),
      totalPoin,
      overCapacityCount,
      validLines,
    };
  }, [items, jenisMap]);

  const addItemRow = () => {
    setItems((prev) => [...prev, { key: nextKey, jenisSampahId: '', beratKg: '' }]);
    setNextKey((k) => k + 1);
  };

  const removeItemRow = (key: number) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((row) => row.key !== key) : prev));
  };

  const updateItemRow = (key: number, patch: Partial<ItemRowState>) => {
    setItems((prev) => prev.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!wargaId || !bankSampahId || !jadwalTanggal) {
      setSubmitError('Warga, bank sampah tujuan, dan jadwal tanggal wajib diisi.');
      return;
    }
    if (duplicateJenisIds.size > 0) {
      setSubmitError('Tidak boleh memilih jenis sampah yang sama lebih dari satu kali.');
      return;
    }

    const parsedItems: Array<{ jenisSampahId: number; beratKg: number }> = [];
    for (let i = 0; i < items.length; i += 1) {
      const row = items[i];
      const berat = Number(row.beratKg);
      if (!row.jenisSampahId || !Number.isFinite(berat) || berat <= 0 || Number(berat.toFixed(2)) !== berat) {
        setSubmitError(
          `Baris item #${i + 1} wajib memilih jenis sampah dan berat positif dengan maksimal dua desimal.`
        );
        return;
      }
      parsedItems.push({ jenisSampahId: Number(row.jenisSampahId), beratKg: berat });
    }

    setSubmitting(true);
    try {
      const payload = {
        wargaId: Number(wargaId),
        bankSampahId: Number(bankSampahId),
        metode,
        jadwalTanggal,
        catatan: catatan.trim() || null,
        items: parsedItems,
      };

      const saved =
        isEdit && id
          ? await updateSetoran(id, payload)
          : await createSetoran(payload);

      navigate(`/setoran/${saved.id}`);
    } catch (err) {
      setSubmitError(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (initialLoading) {
    return (
      <div role="status" aria-busy="true" className="grid gap-6 lg:grid-cols-12">
        <span className="sr-only">Memuat opsi formulir setoran...</span>
        <div className="space-y-4 lg:col-span-8">
          <SkeletonBlock className="h-64 w-full" />
          <SkeletonBlock className="h-56 w-full" />
        </div>
        <div className="lg:col-span-4">
          <SkeletonBlock className="h-72 w-full" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <Link
          to="/setoran"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Daftar Setoran
        </Link>
        <ErrorState message={loadError.message} code={loadError.code} />
      </div>
    );
  }

  if (isEdit && editStatus && editStatus !== 'DIAJUKAN') {
    return (
      <Card className="mx-auto max-w-lg">
        <CardBody className="space-y-3 text-center">
          <h2 className="font-display text-lg font-bold text-ink">Setoran Sudah Terkunci</h2>
          <p className="text-sm text-ink-secondary">
            Setoran berstatus <strong>{editStatus}</strong> tidak dapat diubah lagi.
          </p>
          <div className="pt-2">
            <Link
              to={`/setoran/${id}`}
              className="inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-2 rounded-md border border-rule-strong bg-surface px-4 text-sm font-semibold text-ink hover:bg-inset"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Rincian Tiket
            </Link>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={isEdit && id ? `/setoran/${id}` : '/setoran'}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-ink-secondary transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isEdit ? `Kembali ke Tiket #${id}` : 'Kembali ke Daftar Setoran'}
        </Link>
        {isEdit && (
          <span className="font-mono text-xs font-semibold text-steel-text">
            Mode Ubah Tiket #{id}
          </span>
        )}
      </div>

      {submitError && (
        <div
          ref={errorBannerRef}
          tabIndex={-1}
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-terracotta-border bg-terracotta-tint px-4 py-3 text-sm text-terracotta-ink"
        >
          <Warning className="mt-0.5 h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <CardHeader
              title="1. Informasi Pengajuan"
              description="Pilih penyetor, bank sampah aktif tujuan, metode penyerahan, dan jadwal."
            />
            <CardBody className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {role === 'WARGA' ? (
                  <FormField label="Warga Penyetor" htmlFor="wargaIdReadonly">
                    <div
                      id="wargaIdReadonly"
                      className="flex min-h-[42px] items-center justify-between rounded-lg border border-rule bg-inset/70 px-3 py-2 text-sm text-ink"
                    >
                      <span className="truncate font-semibold">
                        {selectedWarga?.nama ?? user.warga?.nama ?? user.nama}
                      </span>
                      <span className="ml-2 shrink-0 font-mono text-xs text-ink-muted">
                        {selectedWarga?.noTelepon ?? user.warga?.noTelepon ?? ''}
                      </span>
                    </div>
                  </FormField>
                ) : (
                  <FormField label="Warga Penyetor" htmlFor="wargaId" required>
                    <Select
                      id="wargaId"
                      value={wargaId}
                      onChange={(e) => setWargaId(e.target.value)}
                      required
                    >
                      <option value="">Pilih warga penyetor</option>
                      {wargaList.map((w) => (
                        <option key={w.id} value={String(w.id)}>
                          {w.nama} ({w.noTelepon})
                        </option>
                      ))}
                    </Select>
                  </FormField>
                )}

                <FormField label="Bank Sampah Tujuan" htmlFor="bankSampahId" required>
                  <Select
                    id="bankSampahId"
                    value={bankSampahId}
                    onChange={(e) => void handleBankChange(e.target.value)}
                    required
                  >
                    <option value="">Pilih bank sampah aktif</option>
                    {bankList.map((b) => (
                      <option key={b.id} value={String(b.id)}>
                        {b.nama} ({b.kecamatan})
                      </option>
                    ))}
                  </Select>
                </FormField>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold text-ink-secondary">
                  Metode Setoran <span className="text-terracotta-text">*</span>
                </legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {METODE_CARDS.map((option) => {
                    const Icon = option.icon;
                    const selected = metode === option.value;
                    return (
                      <label
                        key={option.value}
                        className={`flex min-h-[68px] items-start gap-3 rounded-md border p-3.5 transition-colors ${
                          selected
                            ? 'border-moss bg-moss-tint/60'
                            : 'border-rule-strong bg-surface hover:bg-inset/50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="metode"
                          value={option.value}
                          checked={selected}
                          onChange={() => setMetode(option.value)}
                          className="mt-1 h-4 w-4 accent-[#1B5E42]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                selected ? 'text-moss-text' : 'text-ink-muted'
                              }`}
                              weight="duotone"
                              aria-hidden="true"
                            />
                            <span className="text-sm font-semibold text-ink">{option.label}</span>
                          </div>
                          <p className="mt-0.5 text-xs text-ink-muted">{option.desc}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Jadwal Tanggal" htmlFor="jadwalTanggal" required>
                  <Input
                    id="jadwalTanggal"
                    type="date"
                    value={jadwalTanggal}
                    onChange={(e) => setJadwalTanggal(e.target.value)}
                    required
                  />
                </FormField>

                <FormField label="Catatan Tambahan (Opsional)" htmlFor="catatan">
                  <Textarea
                    id="catatan"
                    rows={2}
                    className="!min-h-[44px]"
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Keterangan kondisi sampah atau akses penjemputan"
                  />
                </FormField>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="2. Rincian Sampah Terpilah"
              description="Setiap jenis sampah hanya boleh muncul sekali dalam satu pengajuan."
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addItemRow}
                  disabled={!bankSampahId}
                  icon={<Plus className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
                >
                  Tambah Item
                </Button>
              }
            />
            <CardBody className="space-y-3.5">
              {!bankSampahId ? (
                <div className="flex items-center gap-3 rounded-md border border-dashed border-rule-strong bg-inset/50 px-4 py-5 text-xs text-ink-secondary">
                  <Buildings className="h-5 w-5 shrink-0 text-ink-muted" weight="duotone" aria-hidden="true" />
                  <span>
                    Pilih <strong>Bank Sampah Tujuan</strong> terlebih dahulu untuk memuat daftar
                    jenis sampah yang diterima beserta sisa kapasitas gudangnya.
                  </span>
                </div>
              ) : jenisLoading ? (
                <div role="status" aria-busy="true">
                  <span className="sr-only">Memuat jenis sampah untuk bank yang dipilih...</span>
                  <SkeletonBlock className="h-24 w-full" />
                </div>
              ) : (
                items.map((row, idx) => {
                  const selectedJenis = jenisMap.get(row.jenisSampahId);
                  const beratNum = Number(row.beratKg || 0);
                  const subtotal =
                    selectedJenis && beratNum > 0
                      ? calcSubtotalPoin(beratNum, selectedJenis.poinPerKg)
                      : 0;
                  const isDup = Boolean(
                    row.jenisSampahId && duplicateJenisIds.has(row.jenisSampahId)
                  );
                  const overCapacity = Boolean(selectedJenis && beratNum > selectedJenis.sisaKg);

                  return (
                    <div
                      key={row.key}
                      className={`rounded-md border p-4 ${
                        isDup
                          ? 'border-terracotta-border bg-terracotta-tint/50'
                          : overCapacity
                            ? 'border-copper-border bg-copper-tint/50'
                            : 'border-rule bg-inset/35'
                      }`}
                    >
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-ink-secondary">
                          Item #{idx + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={items.length <= 1}
                          onClick={() => removeItemRow(row.key)}
                          aria-label={`Hapus item #${idx + 1}`}
                          className="text-terracotta-text hover:bg-terracotta-tint"
                          icon={<Trash className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          Hapus
                        </Button>
                      </div>

                      <div className="grid items-start gap-3 sm:grid-cols-12">
                        <div className="sm:col-span-6">
                          <FormField
                            label="Jenis Sampah"
                            htmlFor={`jenis-${row.key}`}
                            error={
                              isDup ? 'Jenis sampah ini dipilih lebih dari satu kali.' : undefined
                            }
                            required
                          >
                            <Select
                              id={`jenis-${row.key}`}
                              value={row.jenisSampahId}
                              hasError={isDup}
                              onChange={(e) =>
                                updateItemRow(row.key, { jenisSampahId: e.target.value })
                              }
                              required
                            >
                              <option value="">Pilih jenis sampah</option>
                              {jenisList.map((j) => (
                                <option key={j.id} value={String(j.id)}>
                                  {j.nama} ({formatKategoriLabel(j.kategori)}) - {j.poinPerKg} poin/kg
                                </option>
                              ))}
                            </Select>
                          </FormField>
                        </div>

                        <div className="sm:col-span-3">
                          <FormField label="Berat (kg)" htmlFor={`berat-${row.key}`} required>
                            <Input
                              id={`berat-${row.key}`}
                              type="number"
                              step="0.01"
                              min="0.01"
                              value={row.beratKg}
                              onChange={(e) => updateItemRow(row.key, { beratKg: e.target.value })}
                              placeholder="0.0"
                              required
                            />
                          </FormField>
                        </div>

                        <div className="sm:col-span-3">
                          <span className="mb-1.5 block text-xs font-semibold text-ink-secondary">
                            Subtotal Poin
                          </span>
                          <div className="flex min-h-[44px] sm:min-h-[40px] items-center rounded-md border border-rule bg-surface px-3 font-mono text-sm font-semibold text-moss-text tabular-nums-strict">
                            {formatPoin(subtotal)}
                          </div>
                        </div>
                      </div>

                      {selectedJenis && (
                        <div className="mt-3 rounded-md border border-rule bg-surface p-3">
                          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                            <span>Kapasitas gudang ({selectedJenis.nama})</span>
                            <span className="font-mono font-semibold text-ink tabular-nums-strict">
                              Sisa {formatKg(selectedJenis.sisaKg)}
                            </span>
                          </div>
                          <CapacityBar
                            terisiKg={selectedJenis.terisiKg}
                            kapasitasMaksKg={selectedJenis.kapasitasMaksKg}
                            compact
                            showNumbers={false}
                          />
                        </div>
                      )}

                      {overCapacity && selectedJenis && (
                        <p className="mt-2.5 flex items-start gap-1.5 text-xs font-medium text-copper-ink">
                          <Warning
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-copper-text"
                            weight="fill"
                            aria-hidden="true"
                          />
                          <span>
                            Berat diajukan ({formatKg(beratNum)}) melebihi sisa kapasitas gudang (
                            {formatKg(selectedJenis.sisaKg)}). Pengajuan masih dapat dikirim, tetapi
                            tahap Setujui akan ditolak sebelum gudang diangkut.
                          </span>
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </CardBody>
          </Card>
        </div>

        {/* Right Column: Sticky Weigh-Slip Receipt */}
        <aside className="lg:sticky lg:top-24 lg:col-span-4">
          <Card innerClassName="overflow-hidden border-rule-strong">
            <div className="sd-ticket-notch border-b border-dashed border-rule bg-inset/70 px-5 py-4">
              <div className="flex items-center gap-2 text-ink">
                <Receipt className="h-4 w-4 text-moss-text" weight="duotone" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold">Tiket Timbang (Estimasi)</h2>
              </div>
              <p className="mt-0.5 text-xs text-ink-muted">
                Pembulatan poin identik dengan perhitungan backend
              </p>
            </div>

            <CardBody className="space-y-4">
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Warga</dt>
                  <dd className="text-right font-semibold text-ink">
                    {selectedWarga ? selectedWarga.nama : 'Belum dipilih'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Bank Tujuan</dt>
                  <dd className="text-right font-semibold text-ink">
                    {selectedBank ? selectedBank.nama : 'Belum dipilih'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ink-muted">Jadwal &amp; Metode</dt>
                  <dd className="text-right font-medium text-ink-secondary">
                    {formatDateOnlyId(jadwalTanggal)}, {formatMetodeLabel(metode)}
                  </dd>
                </div>
              </dl>

              <div className="border-t border-dashed border-rule pt-3">
                <p className="mb-2 text-xs font-semibold text-ink-secondary">
                  Item Terisi ({summary.validLines.length})
                </p>
                {summary.validLines.length === 0 ? (
                  <p className="text-xs text-ink-muted">Isi minimal satu jenis sampah dan beratnya.</p>
                ) : (
                  <ul className="space-y-1.5 text-xs">
                    {summary.validLines.map((line) => (
                      <li key={line.key} className="flex items-center justify-between gap-2">
                        <span className="truncate text-ink-secondary">
                          {line.nama} ({formatKg(line.beratKg)})
                        </span>
                        <span className="shrink-0 font-mono font-semibold text-ink tabular-nums-strict">
                          {formatPoin(line.subtotal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-2 rounded-md border border-dashed border-rule bg-inset/60 p-3.5">
                <div className="flex items-center justify-between text-xs text-ink-secondary">
                  <span>Estimasi Total Berat</span>
                  <span
                    key={summary.totalBeratKg}
                    className="sd-pop inline-block font-mono font-semibold text-ink tabular-nums-strict"
                  >
                    {formatKg(summary.totalBeratKg)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-ink">Estimasi Total Poin</span>
                  <span
                    key={summary.totalPoin}
                    className="sd-pop inline-block font-mono text-lg font-semibold text-moss-text tabular-nums-strict"
                  >
                    {formatPoin(summary.totalPoin)}
                  </span>
                </div>
              </div>

              {summary.overCapacityCount > 0 && (
                <div className="flex items-start gap-2 rounded-md border border-copper-border bg-copper-tint px-3 py-2.5 text-xs text-copper-ink">
                  <Warning className="mt-0.5 h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
                  <span>
                    {summary.overCapacityCount} item melebihi sisa kapasitas gudang saat ini.
                  </span>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-1">
                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  loading={submitting}
                  disabled={!bankSampahId || jenisLoading}
                >
                  {isEdit ? 'Simpan Perubahan Setoran' : 'Kirim Pengajuan Setoran'}
                </Button>
                <Link
                  to={isEdit && id ? `/setoran/${id}` : '/setoran'}
                  className="inline-flex min-h-[44px] sm:min-h-[40px] w-full items-center justify-center rounded-full border border-rule-strong bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:bg-inset"
                >
                  Batal
                </Link>
              </div>
            </CardBody>
          </Card>
        </aside>
      </form>
    </section>
  );
}
