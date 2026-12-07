import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router';
import { AlertTriangle, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { FormField, Input, Select, Textarea } from '../components/ui/FormControls';
import { ErrorState, SkeletonBlock } from '../components/ui/StateBlocks';
import { ApiError } from '../lib/api';
import { calcSubtotalPoin, formatKategoriLabel, formatKg, formatMetodeLabel, formatPoin } from '../lib/format';
import {
  createSetoran,
  fetchSetoranDetail,
  fetchSetoranFormOptions,
  updateSetoran,
} from '../lib/setoranApi';
import {
  METODE_OPTIONS,
  type AppOutletContext,
  type MetodeSetoran,
  type SetoranFormBankOption,
  type SetoranFormJenisOption,
  type SetoranFormWargaOption,
  type StatusSetoran,
} from '../types/domain';

interface ItemRowState {
  key: number;
  jenisSampahId: string;
  beratKg: string;
}

function todayYmd(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function SetoranFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { role } = useOutletContext<AppOutletContext>();

  const [wargaList, setWargaList] = useState<SetoranFormWargaOption[]>([]);
  const [bankList, setBankList] = useState<SetoranFormBankOption[]>([]);
  const [jenisList, setJenisList] = useState<SetoranFormJenisOption[]>([]);

  const [wargaId, setWargaId] = useState('');
  const [bankSampahId, setBankSampahId] = useState('');
  const [metode, setMetode] = useState<MetodeSetoran>('ANTAR_SENDIRI');
  const [jadwalTanggal, setJadwalTanggal] = useState(todayYmd);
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
    let active = true;

    async function init() {
      setInitialLoading(true);
      setLoadError(null);
      try {
        if (isEdit && id) {
          const [baseOptions, detail] = await Promise.all([
            fetchSetoranFormOptions(),
            fetchSetoranDetail(id),
          ]);
          if (!active) return;

          setWargaList(baseOptions.warga);
          setBankList(baseOptions.bankSampah);
          setEditStatus(detail.status);
          setWargaId(String(detail.warga.id));
          setBankSampahId(String(detail.bankSampah.id));
          setMetode(detail.metode);
          setJadwalTanggal(detail.jadwalTanggal);
          setCatatan(detail.catatan ?? '');

          const bankOpts = await fetchSetoranFormOptions(detail.bankSampah.id);
          if (!active) return;
          setJenisList(bankOpts.jenisSampah);

          const mappedRows = detail.detailSetoran.map((d, idx) => ({
            key: idx + 1,
            jenisSampahId: String(d.jenisSampahId),
            beratKg: String(d.beratKg),
          }));
          setItems(mappedRows.length > 0 ? mappedRows : [{ key: 1, jenisSampahId: '', beratKg: '' }]);
          setNextKey(mappedRows.length + 2);
        } else {
          const baseOptions = await fetchSetoranFormOptions();
          if (!active) return;
          setWargaList(baseOptions.warga);
          setBankList(baseOptions.bankSampah);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError) {
          setLoadError({ message: err.message, code: err.code });
        } else {
          setLoadError({ message: 'Gagal memuat data formulir setoran.' });
        }
      } finally {
        if (active) setInitialLoading(false);
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleBankChange = async (newBankId: string) => {
    setBankSampahId(newBankId);
    setSubmitError(null);
    if (!newBankId) {
      setJenisList([]);
      setItems((prev) => prev.map((row) => ({ ...row, jenisSampahId: '' })));
      return;
    }

    setJenisLoading(true);
    try {
      const opts = await fetchSetoranFormOptions(newBankId);
      setJenisList(opts.jenisSampah);
      const validIds = new Set(opts.jenisSampah.map((j) => String(j.id)));
      setItems((prev) =>
        prev.map((row) =>
          validIds.has(row.jenisSampahId) ? row : { ...row, jenisSampahId: '' }
        )
      );
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Gagal memuat daftar jenis sampah bank.');
    } finally {
      setJenisLoading(false);
    }
  };

  const jenisMap = useMemo(() => new Map(jenisList.map((j) => [String(j.id), j])), [jenisList]);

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
    for (const row of items) {
      const berat = Number(row.beratKg || 0);
      const jenis = jenisMap.get(row.jenisSampahId);
      if (berat > 0 && jenis) {
        totalBeratKg += berat;
        totalPoin += calcSubtotalPoin(berat, jenis.poinPerKg);
      }
    }
    return {
      totalBeratKg: Number(totalBeratKg.toFixed(2)),
      totalPoin,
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
      if (!row.jenisSampahId || !Number.isFinite(berat) || berat <= 0) {
        setSubmitError(`Baris item #${i + 1} wajib memilih jenis sampah dan berat lebih dari 0 kg.`);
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
          ? await updateSetoran(id, payload, role)
          : await createSetoran(payload, role);

      navigate(`/setoran/${saved.id}`);
    } catch (err) {
      setSubmitError(err instanceof ApiError ? err.message : 'Gagal menyimpan pengajuan setoran.');
    } finally {
      setSubmitting(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-8 w-56" />
        <SkeletonBlock className="h-64 w-full" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <Link to="/setoran" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Setoran
        </Link>
        <ErrorState message={loadError.message} code={loadError.code} />
      </div>
    );
  }

  if (isEdit && editStatus && editStatus !== 'DIAJUKAN') {
    return (
      <Card>
        <CardBody className="space-y-3">
          <h1 className="text-lg font-bold text-slate-900">Setoran Tidak Dapat Diedit</h1>
          <p className="text-sm text-slate-600">
            Setoran dengan status <strong>{editStatus}</strong> sudah terkunci dan tidak dapat diubah lagi.
          </p>
          <Link to={`/setoran/${id}`}>
            <Button variant="outline" icon={<ArrowLeft className="h-4 w-4" />}>
              Kembali ke Detail Setoran
            </Button>
          </Link>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to={isEdit && id ? `/setoran/${id}` : '/setoran'}
            className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isEdit ? 'Kembali ke Detail Setoran' : 'Kembali ke Daftar Setoran'}
          </Link>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            {isEdit ? `Edit Setoran #${id}` : 'Ajukan Setoran Baru'}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Pilih warga penyetor, bank sampah aktif, serta rincian jenis dan berat sampah terpilah.
          </p>
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card>
          <CardHeader title="Informasi Pengajuan" description="Data utama penyetor dan jadwal setoran" />
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <FormField label="Warga Penyetor" htmlFor="wargaId" required>
              <Select
                id="wargaId"
                value={wargaId}
                onChange={(e) => setWargaId(e.target.value)}
                required
              >
                <option value="">-- Pilih Warga --</option>
                {wargaList.map((w) => (
                  <option key={w.id} value={String(w.id)}>
                    {w.nama} ({w.noTelepon} - {formatPoin(w.saldoPoin)})
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Bank Sampah Tujuan" htmlFor="bankSampahId" required>
              <Select
                id="bankSampahId"
                value={bankSampahId}
                onChange={(e) => void handleBankChange(e.target.value)}
                required
              >
                <option value="">-- Pilih Bank Sampah Aktif --</option>
                {bankList.map((b) => (
                  <option key={b.id} value={String(b.id)}>
                    {b.nama} ({b.kecamatan})
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Metode Setoran" htmlFor="metode" required>
              <Select
                id="metode"
                value={metode}
                onChange={(e) => setMetode(e.target.value as MetodeSetoran)}
              >
                {METODE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {formatMetodeLabel(opt)}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Jadwal Tanggal" htmlFor="jadwalTanggal" required>
              <Input
                id="jadwalTanggal"
                type="date"
                value={jadwalTanggal}
                onChange={(e) => setJadwalTanggal(e.target.value)}
                required
              />
            </FormField>

            <div className="sm:col-span-2">
              <FormField label="Catatan (Opsional)" htmlFor="catatan">
                <Textarea
                  id="catatan"
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Contoh: Botol sudah dicuci bersih dan dipisahkan tutupnya"
                />
              </FormField>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Rincian Jenis Sampah"
            description="Tambahkan satu atau lebih jenis sampah. Sisa kapasitas gudang ditampilkan sebagai referensi."
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addItemRow}
                disabled={!bankSampahId}
                icon={<Plus className="h-3.5 w-3.5" />}
              >
                Tambah Jenis Sampah
              </Button>
            }
          />
          <CardBody className="space-y-3">
            {!bankSampahId ? (
              <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                Pilih <strong>Bank Sampah Tujuan</strong> terlebih dahulu untuk melihat daftar jenis sampah yang diterima beserta sisa kapasitasnya.
              </p>
            ) : jenisLoading ? (
              <SkeletonBlock className="h-20 w-full" />
            ) : (
              items.map((row, idx) => {
                const selectedJenis = jenisMap.get(row.jenisSampahId);
                const beratNum = Number(row.beratKg || 0);
                const subtotal = selectedJenis && beratNum > 0 ? calcSubtotalPoin(beratNum, selectedJenis.poinPerKg) : 0;
                const isDup = Boolean(row.jenisSampahId && duplicateJenisIds.has(row.jenisSampahId));
                const overCapacity = Boolean(selectedJenis && beratNum > selectedJenis.sisaKg);

                return (
                  <div
                    key={row.key}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5"
                  >
                    <div className="grid items-start gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-5">
                        <FormField
                          label={`Jenis Sampah #${idx + 1}`}
                          error={isDup ? 'Jenis sampah ini dipilih ganda.' : undefined}
                          required
                        >
                          <Select
                            value={row.jenisSampahId}
                            hasError={isDup}
                            onChange={(e) => updateItemRow(row.key, { jenisSampahId: e.target.value })}
                            required
                          >
                            <option value="">-- Pilih Jenis Sampah --</option>
                            {jenisList.map((j) => (
                              <option key={j.id} value={String(j.id)}>
                                {j.nama} ({formatKategoriLabel(j.kategori)}) - {j.poinPerKg} poin/kg
                              </option>
                            ))}
                          </Select>
                        </FormField>
                      </div>

                      <div className="sm:col-span-3">
                        <FormField label="Berat (kg)" required>
                          <Input
                            type="number"
                            step="0.1"
                            min="0.1"
                            value={row.beratKg}
                            onChange={(e) => updateItemRow(row.key, { beratKg: e.target.value })}
                            placeholder="0.0"
                            required
                          />
                        </FormField>
                      </div>

                      <div className="sm:col-span-3">
                        <div className="space-y-1.5">
                          <span className="block text-xs font-semibold text-slate-700">
                            Kapasitas &amp; Poin
                          </span>
                          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                            <div className="font-semibold text-slate-900">{formatPoin(subtotal)}</div>
                            <div className="text-slate-500">
                              {selectedJenis ? `Sisa gudang: ${formatKg(selectedJenis.sisaKg)}` : 'Pilih jenis sampah'}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end sm:col-span-1 sm:pt-6">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={items.length <= 1}
                          onClick={() => removeItemRow(row.key)}
                          aria-label={`Hapus item #${idx + 1}`}
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {overCapacity && selectedJenis && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-700">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        Berat diajukan ({formatKg(beratNum)}) melebihi sisa kapasitas gudang saat ini ({formatKg(selectedJenis.sisaKg)}). Pengajuan akan ditolak saat proses Setujui jika kapasitas belum ditambah/diangkut.
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </CardBody>
        </Card>

        <Card className="border-brand-200 bg-brand-50/40">
          <CardBody className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <div className="text-xs font-medium text-slate-500">Estimasi Total Berat</div>
                <div className="text-lg font-bold text-slate-900">{formatKg(summary.totalBeratKg)}</div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500">Estimasi Total Poin</div>
                <div className="text-lg font-bold text-brand-700">{formatPoin(summary.totalPoin)}</div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link to={isEdit && id ? `/setoran/${id}` : '/setoran'}>
                <Button type="button" variant="outline">
                  Batal
                </Button>
              </Link>
              <Button type="submit" loading={submitting} disabled={!bankSampahId || jenisLoading}>
                {isEdit ? 'Simpan Perubahan' : 'Kirim Pengajuan'}
              </Button>
            </div>
          </CardBody>
        </Card>
      </form>
    </div>
  );
}
