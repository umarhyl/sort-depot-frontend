import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  Buildings,
  CalendarBlank,
  Check,
  CheckCircle,
  Clock,
  Coins,
  Copy,
  PencilSimple,
  Prohibit,
  ShieldCheck,
  Trash,
  Truck,
  User,
  Warning,
  XCircle,
} from '@phosphor-icons/react';
import { Badge, KategoriBadge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { FormField, Textarea } from '../components/ui/FormControls';
import { ConfirmDialog, Modal } from '../components/ui/Modal';
import { ErrorState, SkeletonBlock } from '../components/ui/StateBlocks';
import { TicketBarcode, TicketStamp } from '../components/ui/TicketStamp';
import { ToastViewport, useToast } from '../components/ui/Toast';
import { ApiError, extractApiError } from '../lib/api';
import {
  formatDateOnlyId,
  formatDateTime,
  formatKg,
  formatMetodeLabel,
  formatPoin,
  formatStatusLabel,
} from '../lib/format';
import { deleteSetoran, fetchSetoranDetail, transitionSetoran } from '../lib/setoranApi';
import type {
  AppOutletContext,
  CapacityExceededDetail,
  SetoranDetail,
} from '../types/domain';

interface ActionErrorState {
  code: string;
  message: string;
  details: CapacityExceededDetail[];
}

function formatAuditSummary(aktor: string, aksi: string): string {
  const normalized = aksi.toUpperCase();
  if (normalized === 'CREATE') return `${aktor} mengajukan setoran`;
  if (normalized === 'APPROVE') return `${aktor} menyetujui setoran`;
  if (normalized === 'COMPLETE') return `${aktor} menyelesaikan setoran`;
  if (normalized === 'REJECT') return `${aktor} menolak setoran`;
  if (normalized === 'CANCEL') return `${aktor} membatalkan setoran`;
  if (normalized === 'UPDATE') return `${aktor} memperbarui setoran`;
  return `${aktor} memperbarui status setoran`;
}

export default function SetoranDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useOutletContext<AppOutletContext>();
  const toast = useToast();

  const [detail, setDetail] = useState<SetoranDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<{ message: string; code?: string } | null>(null);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<ActionErrorState | null>(null);
  const [copied, setCopied] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [reasonAction, setReasonAction] = useState<'reject' | 'cancel' | null>(null);
  const [alasan, setAlasan] = useState('');
  const [alasanError, setAlasanError] = useState<string | null>(null);
  const detailAbortRef = useRef<AbortController | null>(null);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    detailAbortRef.current?.abort();
    const controller = new AbortController();
    detailAbortRef.current = controller;

    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchSetoranDetail(id, controller.signal);
      if (detailAbortRef.current !== controller) return;
      setDetail(data);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      const parsed = extractApiError(err);
      setLoadError({ message: parsed.message, code: parsed.code });
    } finally {
      if (detailAbortRef.current === controller) {
        setLoading(false);
      }
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
    return () => {
      detailAbortRef.current?.abort();
    };
  }, [loadDetail]);

  const handleCopyCode = async (kode: string) => {
    try {
      await navigator.clipboard.writeText(kode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API tidak tersedia
    }
  };

  const handleTransition = async (
    action: 'approve' | 'reject' | 'complete' | 'cancel',
    reason?: string
  ) => {
    if (!detail) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const updated = await transitionSetoran(detail.id, action, reason);
      setDetail(updated);
      setReasonAction(null);
      setAlasan('');
      setAlasanError(null);

      const labelMap = {
        approve: 'Setoran disetujui dan kapasitas gudang direservasi.',
        reject: 'Setoran ditolak.',
        complete: 'Setoran selesai dan saldo poin warga telah ditambahkan.',
        cancel: 'Setoran dibatalkan dan kapasitas gudang dikembalikan.',
      };
      toast.success('Status diperbarui', labelMap[action]);
    } catch (err) {
      if (err instanceof ApiError) {
        const parsedDetails = Array.isArray(err.details)
          ? (err.details as CapacityExceededDetail[]).filter(
              (d) => d && typeof d.namaJenis === 'string'
            )
          : [];
        setActionError({
          code: err.code,
          message: err.message,
          details: parsedDetails,
        });
      } else {
        const parsed = extractApiError(err);
        setActionError({
          code: parsed.code ?? 'REQUEST_FAILED',
          message: parsed.message,
          details: [],
        });
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitReason = () => {
    if (!reasonAction) return;
    const trimmed = alasan.trim();
    if (!trimmed) {
      setAlasanError('Alasan wajib diisi.');
      return;
    }
    void handleTransition(reasonAction, trimmed);
  };

  const handleDelete = async () => {
    if (!detail) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await deleteSetoran(detail.id);
      navigate('/setoran');
    } catch (err) {
      setDeleteOpen(false);
      const parsed = extractApiError(err);
      setActionError({
        code: parsed.code ?? 'REQUEST_FAILED',
        message: parsed.message,
        details: [],
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div role="status" aria-busy="true" className="space-y-4">
        <span className="sr-only">Memuat rincian tiket setoran...</span>
        <SkeletonBlock className="h-28 w-full" />
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonBlock className="h-36 w-full" />
          <SkeletonBlock className="h-36 w-full" />
        </div>
        <SkeletonBlock className="h-64 w-full" />
      </div>
    );
  }

  if (loadError || !detail) {
    return (
      <div className="space-y-4">
        <Link
          to="/setoran"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Daftar Setoran
        </Link>
        <ErrorState
          message={loadError?.message ?? 'Setoran tidak ditemukan.'}
          code={loadError?.code}
          onRetry={loadDetail}
        />
      </div>
    );
  }

  const isDiajukan = detail.status === 'DIAJUKAN';
  const isDisetujui = detail.status === 'DISETUJUI';
  const isPengurus = role === 'PENGURUS';

  const lifecycleSteps = [
    {
      key: 'DIAJUKAN',
      label: 'Pengajuan',
      sub: 'Menunggu verifikasi',
      done: true,
      active: detail.status === 'DIAJUKAN',
      tone: 'copper' as const,
      icon: Clock,
    },
    {
      key: detail.status === 'DITOLAK' ? 'DITOLAK' : 'DISETUJUI',
      label: detail.status === 'DITOLAK' ? 'Ditolak' : 'Disetujui',
      sub:
        detail.status === 'DITOLAK'
          ? 'Pengajuan tidak lolos'
          : 'Kapasitas gudang direservasi',
      done: detail.status !== 'DIAJUKAN',
      active: detail.status === 'DISETUJUI' || detail.status === 'DITOLAK',
      tone: detail.status === 'DITOLAK' ? ('terracotta' as const) : ('steel' as const),
      icon: detail.status === 'DITOLAK' ? XCircle : ShieldCheck,
    },
    {
      key: detail.status === 'DIBATALKAN' ? 'DIBATALKAN' : 'SELESAI',
      label: detail.status === 'DIBATALKAN' ? 'Dibatalkan' : 'Selesai',
      sub:
        detail.status === 'DIBATALKAN'
          ? 'Kapasitas dikembalikan'
          : 'Sampah diterima & poin masuk',
      done: detail.status === 'SELESAI' || detail.status === 'DIBATALKAN',
      active: detail.status === 'SELESAI' || detail.status === 'DIBATALKAN',
      tone: detail.status === 'DIBATALKAN' ? ('neutral' as const) : ('moss' as const),
      icon: detail.status === 'DIBATALKAN' ? Prohibit : CheckCircle,
    },
  ];

  return (
    <section className="space-y-5">
      <ToastViewport toasts={toast.toasts} onDismiss={toast.dismiss} />

      <div className="flex items-center justify-between gap-3">
        <Link
          to="/setoran"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-ink-secondary transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke Daftar Setoran
        </Link>
      </div>

      {/* Weigh-Ticket Header & Lifecycle */}
      <Card innerClassName="overflow-hidden">
        <div className="sd-ticket-notch flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-rule px-4 py-4 sm:px-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-rule-strong bg-inset px-2.5 py-1 font-mono text-sm font-semibold text-ink">
                {detail.kodeSetoran}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyCode(detail.kodeSetoran)}
                aria-label="Salin kode setoran"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-rule-strong bg-surface px-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-inset hover:text-ink"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-moss-text" weight="bold" aria-hidden="true" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Salin
                  </>
                )}
              </button>
              <TicketStamp key={detail.status} status={detail.status} />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarBlank className="h-3.5 w-3.5" aria-hidden="true" />
                Jadwal: <strong className="text-ink">{formatDateOnlyId(detail.jadwalTanggal)}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                Metode: <strong className="text-ink">{formatMetodeLabel(detail.metode)}</strong>
              </span>
            </div>

            <TicketBarcode code={detail.kodeSetoran} />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isDiajukan && (
              <>
                <Link
                  to={`/setoran/${detail.id}/edit`}
                  className="inline-flex min-h-[44px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-full border border-rule-strong bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-inset"
                >
                  <PencilSimple className="h-3.5 w-3.5" aria-hidden="true" />
                  Ubah
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={actionLoading}
                  onClick={() => setDeleteOpen(true)}
                  className="border-terracotta-border text-terracotta-text hover:bg-terracotta-tint"
                  icon={<Trash className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Hapus
                </Button>
                {isPengurus && (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      loading={actionLoading}
                      onClick={() => void handleTransition('approve')}
                      icon={<CheckCircle className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
                    >
                      Setujui
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={actionLoading}
                      onClick={() => {
                        setReasonAction('reject');
                        setAlasan('');
                        setAlasanError(null);
                      }}
                      icon={<XCircle className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
                    >
                      Tolak
                    </Button>
                  </>
                )}
              </>
            )}

            {isDisetujui && isPengurus && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  loading={actionLoading}
                  onClick={() => void handleTransition('complete')}
                  icon={<CheckCircle className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
                >
                  Selesaikan
                </Button>
                <Button
                  variant="warning"
                  size="sm"
                  disabled={actionLoading}
                  onClick={() => {
                    setReasonAction('cancel');
                    setAlasan('');
                    setAlasanError(null);
                  }}
                  icon={<Prohibit className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
                >
                  Batalkan
                </Button>
              </>
            )}
          </div>
        </div>

        {/* 3-Stage Lifecycle */}
        <div className="bg-inset/35 px-4 py-4 sm:px-6">
          <ol className="grid gap-3 sm:grid-cols-3">
            {lifecycleSteps.map((step, index) => {
              const Icon = step.icon;
              const accentBorder = !step.done
                ? 'border-l-rule'
                : step.tone === 'terracotta'
                  ? 'border-l-terracotta'
                  : step.tone === 'neutral'
                    ? 'border-l-rule-strong'
                    : step.tone === 'steel'
                      ? 'border-l-steel'
                      : step.tone === 'copper'
                        ? 'border-l-copper'
                        : 'border-l-moss';

              const iconTone = !step.done
                ? 'text-ink-muted'
                : step.tone === 'terracotta'
                  ? 'text-terracotta-text'
                  : step.tone === 'neutral'
                    ? 'text-ink-secondary'
                    : step.tone === 'steel'
                      ? 'text-steel-text'
                      : step.tone === 'copper'
                        ? 'text-copper-text'
                        : 'text-moss-text';

              return (
                <li
                  key={step.key}
                  className={`flex items-center gap-3 rounded-xl border border-rule border-l-4 bg-surface px-3.5 py-2.5 ${accentBorder} ${
                    !step.done ? 'opacity-70' : ''
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${iconTone}`}
                    weight={step.done ? 'fill' : 'regular'}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-ink">
                        {index + 1}. {step.label}
                      </span>
                      {step.active && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-moss-text">
                          <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden="true" />
                          Aktif
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-ink-muted">{step.sub}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </Card>

      {!isPengurus && (isDiajukan || isDisetujui) && (
        <div className="flex items-center gap-2.5 rounded-xl border border-rule border-l-4 border-l-moss bg-surface px-4 py-3 text-xs text-ink-secondary">
          <ShieldCheck className="h-4 w-4 shrink-0 text-moss-text" weight="fill" aria-hidden="true" />
          <span>
            Status tiket setoran diproses dan diverifikasi oleh{' '}
            <strong className="text-ink">Pengurus Bank Sampah</strong>.
          </span>
        </div>
      )}

      {detail.alasanStatus && (detail.status === 'DITOLAK' || detail.status === 'DIBATALKAN') && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rule border-l-4 border-l-terracotta bg-surface px-4 py-3.5 text-sm text-ink">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-text" weight="fill" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold text-terracotta-text">
              Alasan {formatStatusLabel(detail.status)}
            </p>
            <p className="mt-1 text-ink-secondary">{detail.alasanStatus}</p>
          </div>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-terracotta-border bg-terracotta-tint px-4 py-3.5 text-sm text-terracotta-ink"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Warning className="mt-0.5 h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
              <div>
                <div className="font-semibold">Aksi gagal ({actionError.code})</div>
                <p className="mt-0.5 text-xs">{actionError.message}</p>
                {actionError.details.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                    {actionError.details.map((d) => (
                      <li key={d.jenisSampahId}>
                        <strong>{d.namaJenis}</strong>: diajukan {formatKg(d.dimintaKg)}, tersisa{' '}
                        {formatKg(d.sisaKg)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            {actionError.code === 'INVALID_STATUS_TRANSITION' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadDetail()}
                icon={<ArrowClockwise className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Muat Ulang Data
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Warga & Bank Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader
            title="Warga Penyetor"
            action={<User className="h-4 w-4 text-ink-muted" weight="duotone" aria-hidden="true" />}
          />
          <CardBody className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-ink-muted">Nama</span>
              <span className="font-semibold text-ink">{detail.warga.nama}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-ink-muted">No. Telepon</span>
              <span className="font-mono text-ink-secondary tabular-nums-strict">
                {detail.warga.noTelepon}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-dashed border-rule pt-2.5">
              <span className="text-ink-muted">Saldo Poin Terkini</span>
              <Badge tone="moss" className="font-mono font-semibold tabular-nums-strict">
                <Coins className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
                {formatPoin(detail.warga.saldoPoin)}
              </Badge>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Bank Sampah Tujuan"
            action={<Buildings className="h-4 w-4 text-ink-muted" weight="duotone" aria-hidden="true" />}
          />
          <CardBody className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-ink-muted">Nama Bank</span>
              <span className="font-semibold text-ink">{detail.bankSampah.nama}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-muted">Kecamatan &amp; Status</span>
              <span className="flex items-center gap-2.5 text-ink-secondary">
                <span>{detail.bankSampah.kecamatan}</span>
                <Badge tone={detail.bankSampah.aktif ? 'moss' : 'neutral'} dot>
                  {detail.bankSampah.aktif ? 'Aktif' : 'Nonaktif'}
                </Badge>
              </span>
            </div>
            <div className="flex justify-between gap-2 border-t border-dashed border-rule pt-2.5">
              <span className="text-ink-muted">Catatan</span>
              <span className="text-right text-ink-secondary">{detail.catatan || 'Tidak ada'}</span>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Item Details Table (Desktop) + Cards (Mobile) */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Rincian Item Sampah"
          description="Tarif poin per kilogram terkunci sejak pengajuan dibuat."
        />
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-rule bg-inset/70 text-xs font-semibold text-ink-secondary">
              <tr>
                <th className="px-5 py-3.5">Jenis Sampah</th>
                <th className="px-4 py-3.5">Kategori</th>
                <th className="px-4 py-3.5 text-right">Berat</th>
                <th className="px-4 py-3.5 text-right">Tarif Snapshot</th>
                <th className="px-4 py-3.5 text-right">Subtotal Poin</th>
                <th className="px-5 py-3.5 text-right">Sisa Gudang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dashed divide-rule">
              {detail.detailSetoran.map((item) => {
                const overCap = isDiajukan && item.beratKg > item.sisaKapasitasKg;
                return (
                  <tr key={item.id}>
                    <td className="px-5 py-3.5 font-semibold text-ink">{item.namaJenis}</td>
                    <td className="px-4 py-3.5">
                      <KategoriBadge kategori={item.kategori} />
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-ink tabular-nums-strict">
                      {formatKg(item.beratKg)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-ink-secondary tabular-nums-strict">
                      {formatPoin(item.poinPerKgSnapshot)}/kg
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-ink tabular-nums-strict">
                      {formatPoin(item.subtotalPoin)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums-strict">
                      <span className={overCap ? 'font-bold text-terracotta-text' : 'text-ink-secondary'}>
                        {formatKg(item.sisaKapasitasKg)}
                      </span>
                      {overCap && (
                        <div className="mt-1 inline-flex items-center gap-1 font-sans text-[11px] font-semibold text-terracotta-text">
                          <Warning className="h-3 w-3 shrink-0" weight="fill" aria-hidden="true" />
                          <span>Kapasitas kurang</span>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-rule bg-inset/70 font-semibold text-ink">
              <tr>
                <td colSpan={2} className="px-5 py-3.5">
                  Total Setoran ({detail.detailSetoran.length} jenis)
                </td>
                <td className="px-4 py-3.5 text-right font-mono tabular-nums-strict">
                  {formatKg(detail.totalBeratKg)}
                </td>
                <td className="px-4 py-3.5" />
                <td className="px-4 py-3.5 text-right font-mono text-base font-bold text-moss-text tabular-nums-strict">
                  {formatPoin(detail.totalPoin)}
                </td>
                <td className="px-5 py-3.5" />
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Mobile Item Breakdown */}
        <div className="divide-y divide-dashed divide-rule md:hidden">
          {detail.detailSetoran.map((item) => {
            const overCap = isDiajukan && item.beratKg > item.sisaKapasitasKg;
            return (
              <div key={item.id} className={`space-y-2 p-4 ${overCap ? 'bg-terracotta-tint/40' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">{item.namaJenis}</p>
                  <KategoriBadge kategori={item.kategori} />
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums-strict">
                  <div>
                    <span className="font-sans text-ink-muted">Berat: </span>
                    <strong className="text-ink">{formatKg(item.beratKg)}</strong>
                  </div>
                  <div className="text-right">
                    <span className="font-sans text-ink-muted">Subtotal: </span>
                    <strong className="text-moss-text">{formatPoin(item.subtotalPoin)}</strong>
                  </div>
                  <div>
                    <span className="font-sans text-ink-muted">Tarif: </span>
                    <span className="text-ink-secondary">{formatPoin(item.poinPerKgSnapshot)}/kg</span>
                  </div>
                  <div className="text-right">
                    <span className="font-sans text-ink-muted">Sisa gudang: </span>
                    <span className={overCap ? 'font-bold text-terracotta-text' : 'text-ink-secondary'}>
                      {formatKg(item.sisaKapasitasKg)}
                    </span>
                  </div>
                </div>
                {overCap && (
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-terracotta-text">
                    <Warning className="h-3 w-3 shrink-0" weight="fill" aria-hidden="true" />
                    <span>Melebihi sisa kapasitas gudang</span>
                  </p>
                )}
              </div>
            );
          })}
          <div className="flex items-center justify-between bg-inset/70 px-4 py-3 font-mono text-sm font-bold tabular-nums-strict">
            <span className="font-sans text-ink">Total ({formatKg(detail.totalBeratKg)})</span>
            <span className="text-moss-text">{formatPoin(detail.totalPoin)}</span>
          </div>
        </div>
      </Card>

      {/* Audit Log Timeline */}
      <Card>
        <CardHeader title="Riwayat Log Audit" />
        <CardBody>
          {detail.logSetoran.length === 0 ? (
            <p className="text-xs text-ink-muted">Belum ada catatan log.</p>
          ) : (
            <ol className="relative space-y-4 before:absolute before:bottom-3 before:left-3.5 before:top-3 before:w-px before:bg-rule">
              {detail.logSetoran.map((log) => {
                const isPengurusActor = log.aktor.toLowerCase() === 'pengurus';
                return (
                  <li key={log.id} className="relative flex items-start gap-4 pl-10">
                    <span
                      className="absolute left-0 top-0.5 flex h-7 w-7 items-center justify-center rounded-full border border-rule bg-surface"
                      aria-hidden="true"
                    >
                      {isPengurusActor ? (
                        <ShieldCheck className="h-3.5 w-3.5 text-moss-text" weight="fill" />
                      ) : (
                        <User className="h-3.5 w-3.5 text-ink-secondary" weight="fill" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1 border-b border-rule/60 pb-4 last:border-b-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-medium text-ink">
                          {formatAuditSummary(log.aktor, log.aksi)}
                        </p>
                        <span className="font-mono text-xs text-ink-muted tabular-nums-strict">
                          {formatDateTime(log.createdAt)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        {log.statusSebelumnya && (
                          <>
                            <StatusBadge status={log.statusSebelumnya} />
                            <ArrowRight className="h-3 w-3 text-ink-muted" aria-hidden="true" />
                          </>
                        )}
                        <StatusBadge status={log.statusBaru} />
                        {log.keterangan && (
                          <span className="text-xs text-ink-secondary">{log.keterangan}</span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </CardBody>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => void handleDelete()}
        title="Hapus Pengajuan Setoran?"
        message={
          <span>
            Setoran <strong>{detail.kodeSetoran}</strong> akan dihapus permanen. Tindakan ini hanya
            tersedia selama status masih <strong>Diajukan</strong>.
          </span>
        }
        confirmLabel="Ya, Hapus"
        variant="danger"
        loading={actionLoading}
      />

      <Modal
        open={reasonAction !== null}
        onClose={() => setReasonAction(null)}
        title={reasonAction === 'reject' ? 'Tolak Pengajuan Setoran' : 'Batalkan Setoran'}
        description={
          reasonAction === 'reject'
            ? 'Masukkan alasan penolakan yang jelas untuk warga.'
            : 'Kapasitas gudang yang sebelumnya direservasi akan dikembalikan.'
        }
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setReasonAction(null)}
              disabled={actionLoading}
            >
              Batal
            </Button>
            <Button
              variant={reasonAction === 'reject' ? 'danger' : 'warning'}
              size="sm"
              loading={actionLoading}
              onClick={handleSubmitReason}
            >
              {reasonAction === 'reject' ? 'Konfirmasi Tolak' : 'Konfirmasi Batalkan'}
            </Button>
          </>
        }
      >
        <FormField
          label={reasonAction === 'reject' ? 'Alasan Penolakan' : 'Alasan Pembatalan'}
          htmlFor="alasanStatus"
          error={alasanError ?? undefined}
          required
        >
          <Textarea
            id="alasanStatus"
            value={alasan}
            hasError={Boolean(alasanError)}
            onChange={(e) => {
              setAlasan(e.target.value);
              if (alasanError) setAlasanError(null);
            }}
            placeholder="Tuliskan alasan keputusan"
          />
        </FormField>
      </Modal>
    </section>
  );
}
