import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, Truck } from 'lucide-react';
import { angkutKapasitas, extractApiError } from '../../lib/fe2Api';
import { formatKg, formatPercent } from '../../lib/format';
import type { KapasitasBankSampah } from '../../types/domain';
import type { MasterTabNotify } from './BankSampahTab';
import { Button } from '../ui/Button';
import { CapacityBar } from '../ui/CapacityBar';
import { FormField, Input } from '../ui/FormControls';
import { Modal } from '../ui/Modal';

interface AngkutModalProps {
  slot: KapasitasBankSampah | null;
  onClose: () => void;
  onSuccess: () => void;
  notify: MasterTabNotify;
}

export function AngkutModal({ slot, onClose, onSuccess, notify }: AngkutModalProps) {
  const [beratAngkutKg, setBeratAngkutKg] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirmStep, setConfirmStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (slot) {
      setBeratAngkutKg('');
      setValidationError(null);
      setApiError(null);
      setConfirmStep(false);
    }
  }, [slot]);

  if (!slot) return null;

  const parsedBerat = Number(beratAngkutKg);
  const isValidAmount =
    beratAngkutKg.trim() !== '' &&
    Number.isFinite(parsedBerat) &&
    parsedBerat > 0 &&
    parsedBerat <= slot.terisiKg;

  const previewTerisiSetelah = isValidAmount
    ? Math.max(0, Number((slot.terisiKg - parsedBerat).toFixed(2)))
    : slot.terisiKg;

  const validateAmount = (): boolean => {
    if (!beratAngkutKg.trim() || !Number.isFinite(parsedBerat)) {
      setValidationError('Masukkan berat sampah yang diangkut dalam kilogram.');
      return false;
    }
    if (parsedBerat <= 0) {
      setValidationError('Berat angkut harus lebih besar dari 0 kg.');
      return false;
    }
    if (parsedBerat > slot.terisiKg) {
      setValidationError(
        `Berat angkut (${formatKg(parsedBerat)}) tidak boleh melebihi kapasitas terisi saat ini (${formatKg(slot.terisiKg)}).`
      );
      return false;
    }
    setValidationError(null);
    return true;
  };

  const handleReviewStep = (e: FormEvent) => {
    e.preventDefault();
    setApiError(null);
    if (!validateAmount()) return;
    setConfirmStep(true);
  };

  const handleConfirmSubmit = async () => {
    setApiError(null);
    if (!validateAmount()) {
      setConfirmStep(false);
      return;
    }

    setSubmitting(true);
    try {
      const updated = await angkutKapasitas(slot.id, { beratAngkutKg: parsedBerat });
      notify.success(
        'Pengangkutan gudang berhasil dicatat',
        `${formatKg(parsedBerat)} ${slot.namaJenis} di ${slot.namaBank} diangkut. Terisi kini ${formatKg(updated.terisiKg)} (${formatPercent(updated.persenTerisi)}).`
      );
      onClose();
      onSuccess();
    } catch (err) {
      const errInfo = extractApiError(err);
      setApiError(errInfo.message);
      setConfirmStep(false);
      notify.error('Gagal mencatat pengangkutan', errInfo.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(slot)}
      onClose={() => !submitting && onClose()}
      title="Angkut / Kosongkan Kapasitas Gudang"
      description={`${slot.namaBank} — ${slot.namaJenis}`}
      size="md"
      footer={
        confirmStep ? (
          <>
            <Button
              variant="outline"
              onClick={() => setConfirmStep(false)}
              disabled={submitting}
            >
              Kembali Ubah
            </Button>
            <Button
              variant="primary"
              onClick={() => void handleConfirmSubmit()}
              loading={submitting}
              icon={<CheckCircle2 className="h-4 w-4" />}
            >
              Ya, Catat Pengangkutan
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Batal
            </Button>
            <Button
              type="submit"
              form="angkut-form"
              variant="primary"
              disabled={slot.terisiKg <= 0}
              icon={<Truck className="h-4 w-4" />}
            >
              Lanjut Konfirmasi
            </Button>
          </>
        )
      }
    >
      <div className="space-y-4">
        {/* Current Slot Status */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 grid grid-cols-3 gap-3 text-xs tabular-nums-strict">
            <div>
              <p className="text-slate-500">Terisi Saat Ini</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900">{formatKg(slot.terisiKg)}</p>
            </div>
            <div>
              <p className="text-slate-500">Kapasitas Maks</p>
              <p className="mt-0.5 text-sm font-bold text-slate-900">
                {formatKg(slot.kapasitasMaksKg)}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Sisa Tersedia</p>
              <p className="mt-0.5 text-sm font-bold text-brand-700">{formatKg(slot.sisaKg)}</p>
            </div>
          </div>
          <CapacityBar
            terisiKg={slot.terisiKg}
            kapasitasMaksKg={slot.kapasitasMaksKg}
            persenTerisi={slot.persenTerisi}
            showNumbers={false}
            compact
          />
        </div>

        {apiError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {apiError}
          </div>
        )}

        {!confirmStep ? (
          <form id="angkut-form" onSubmit={handleReviewStep} className="space-y-4">
            <FormField
              label="Berat Sampah Diangkut (kg)"
              htmlFor="berat-angkut-kg"
              required
              hint={`Masukkan nilai antara 0,01 kg hingga ${formatKg(slot.terisiKg)}.`}
              error={validationError ?? undefined}
            >
              <Input
                id="berat-angkut-kg"
                type="number"
                step="0.01"
                min={0.01}
                max={slot.terisiKg}
                value={beratAngkutKg}
                onChange={(e) => {
                  setBeratAngkutKg(e.target.value);
                  setValidationError(null);
                }}
                placeholder={`Maksimal ${slot.terisiKg}`}
                hasError={Boolean(validationError)}
              />
            </FormField>

            {slot.terisiKg > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500">Isi cepat:</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setBeratAngkutKg(String(Number((slot.terisiKg / 2).toFixed(2))));
                    setValidationError(null);
                  }}
                >
                  50% ({formatKg(Number((slot.terisiKg / 2).toFixed(2)))})
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setBeratAngkutKg(String(slot.terisiKg));
                    setValidationError(null);
                  }}
                >
                  Kosongkan Semua ({formatKg(slot.terisiKg)})
                </Button>
              </div>
            )}

            {isValidAmount && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900 tabular-nums-strict">
                Estimasi setelah diangkut: terisi menjadi{' '}
                <strong>{formatKg(previewTerisiSetelah)}</strong> dari{' '}
                <strong>{formatKg(slot.kapasitasMaksKg)}</strong> (perubahan final diproses oleh
                backend).
              </div>
            )}
          </form>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="space-y-1.5 text-xs text-amber-950">
                <p className="font-semibold">Konfirmasi Pengangkutan Sampah ke Pengepul</p>
                <p className="leading-relaxed text-amber-900">
                  Anda akan mengirim perintah pengangkutan sebesar{' '}
                  <strong>{formatKg(parsedBerat)}</strong> untuk{' '}
                  <strong>{slot.namaJenis}</strong> di <strong>{slot.namaBank}</strong> ke endpoint{' '}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                    POST /api/kapasitas/{slot.id}/angkut
                  </code>
                  .
                </p>
                <p className="text-amber-800 tabular-nums-strict">
                  Perkiraan kapasitas terisi: <strong>{formatKg(slot.terisiKg)}</strong> →{' '}
                  <strong>{formatKg(previewTerisiSetelah)}</strong>.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
