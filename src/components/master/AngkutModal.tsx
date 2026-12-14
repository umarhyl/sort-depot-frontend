import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle, Truck, Warning } from '@phosphor-icons/react';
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

  const stokKg = Number((slot.terisiKg - slot.reservasiKg).toFixed(2));
  const parsedBerat = Number(beratAngkutKg);
  const isValidAmount =
    beratAngkutKg.trim() !== '' &&
    Number.isFinite(parsedBerat) &&
    parsedBerat > 0 &&
    parsedBerat <= stokKg;

  const previewTerisiSetelah = isValidAmount
    ? Math.max(0, Number((slot.terisiKg - parsedBerat).toFixed(2)))
    : slot.terisiKg;

  const validateAmount = (): boolean => {
    if (!beratAngkutKg.trim() || !Number.isFinite(parsedBerat)) {
      setValidationError('Masukkan berat sampah yang diangkut dalam kilogram.');
      return false;
    }
    if (parsedBerat <= 0 || Number(parsedBerat.toFixed(2)) !== parsedBerat) {
      setValidationError('Berat angkut harus positif dengan maksimal dua desimal.');
      return false;
    }
    if (parsedBerat > stokKg) {
      setValidationError(
        `Berat angkut (${formatKg(parsedBerat)}) tidak boleh melebihi stok fisik (${formatKg(stokKg)}).`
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
      description={`${slot.namaBank}: ${slot.namaJenis}`}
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
              icon={<CheckCircle className="h-4 w-4" weight="bold" aria-hidden="true" />}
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
              disabled={stokKg <= 0}
              icon={<Truck className="h-4 w-4" weight="bold" aria-hidden="true" />}
            >
              Lanjut Konfirmasi
            </Button>
          </>
        )
      }
    >
      <div className="space-y-4">
        <div className="rounded-md border border-rule bg-inset/60 p-4">
          <div className="mb-3 grid grid-cols-3 gap-3 font-mono text-xs tabular-nums-strict">
            <div>
              <p className="font-sans text-ink-muted">Stok Fisik</p>
              <p className="mt-0.5 text-sm font-bold text-ink">{formatKg(stokKg)}</p>
            </div>
            <div>
              <p className="font-sans text-ink-muted">Kapasitas Maks</p>
              <p className="mt-0.5 text-sm font-bold text-ink">{formatKg(slot.kapasitasMaksKg)}</p>
            </div>
            <div>
              <p className="font-sans text-ink-muted">Sisa Tersedia</p>
              <p className="mt-0.5 text-sm font-bold text-moss-text">{formatKg(slot.sisaKg)}</p>
            </div>
          </div>
          <p className="mb-2 text-xs text-ink-muted">Direservasi {formatKg(slot.reservasiKg)}</p>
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
            className="rounded-md border border-terracotta-border bg-terracotta-tint px-3.5 py-2.5 text-xs font-medium text-terracotta-ink"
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
              hint={`Masukkan nilai antara 0,01 kg hingga ${formatKg(stokKg)}.`}
              error={validationError ?? undefined}
            >
              <Input
                id="berat-angkut-kg"
                type="number"
                step="0.01"
                min={0.01}
                max={stokKg}
                value={beratAngkutKg}
                onChange={(e) => {
                  setBeratAngkutKg(e.target.value);
                  setValidationError(null);
                }}
                placeholder={`Maksimal ${stokKg} kg`}
                hasError={Boolean(validationError)}
              />
            </FormField>

            {stokKg > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-ink-muted">Isi cepat:</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setBeratAngkutKg(String(Number((stokKg / 2).toFixed(2))));
                    setValidationError(null);
                  }}
                >
                  50% ({formatKg(Number((stokKg / 2).toFixed(2)))})
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setBeratAngkutKg(String(stokKg));
                    setValidationError(null);
                  }}
                >
                  Angkut Semua Stok ({formatKg(stokKg)})
                </Button>
              </div>
            )}

            {isValidAmount && (
              <div className="rounded-md border border-moss-border bg-moss-tint px-3.5 py-2.5 font-mono text-xs text-moss-ink tabular-nums-strict">
                Estimasi setelah diangkut: terisi menjadi{' '}
                <strong>{formatKg(previewTerisiSetelah)}</strong> dari{' '}
                <strong>{formatKg(slot.kapasitasMaksKg)}</strong>.
              </div>
            )}
          </form>
        ) : (
          <div className="rounded-md border border-copper-border bg-copper-tint p-4">
            <div className="flex items-start gap-3">
              <div
                className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded border border-copper-border bg-surface text-copper-text"
                aria-hidden="true"
              >
                <Warning className="h-4 w-4" weight="fill" />
              </div>
              <div className="space-y-1.5 text-xs text-copper-ink">
                <p className="font-bold">Konfirmasi Pengangkutan Sampah ke Pengepul</p>
                <p className="leading-relaxed">
                  Anda akan mencatat pengangkutan sebesar <strong>{formatKg(parsedBerat)}</strong>{' '}
                  untuk <strong>{slot.namaJenis}</strong> di <strong>{slot.namaBank}</strong>.
                </p>
                <p className="font-mono tabular-nums-strict">
                  Perkiraan terisi: <strong>{formatKg(slot.terisiKg)}</strong> menjadi{' '}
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
