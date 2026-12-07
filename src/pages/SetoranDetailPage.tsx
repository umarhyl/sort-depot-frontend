import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  Clock,
  Edit3,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Badge, KategoriBadge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { FormField, Textarea } from '../components/ui/FormControls';
import { ConfirmDialog, Modal } from '../components/ui/Modal';
import { ErrorState, SkeletonBlock } from '../components/ui/StateBlocks';
import { ToastViewport, useToast } from '../components/ui/Toast';
import { ApiError } from '../lib/api';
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

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [reasonAction, setReasonAction] = useState<'reject' | 'cancel' | null>(null);
  const [alasan, setAlasan] = useState('');
  const [alasanError, setAlasanError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchSetoranDetail(id);
      setDetail(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setLoadError({ message: err.message, code: err.code });
      } else {
        setLoadError({ message: 'Gagal memuat detail setoran.' });
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const handleTransition = async (action: 'approve' | 'reject' | 'complete' | 'cancel', reason?: string) => {
    if (!detail) return;
    setActionLoading(true);
    setActionError(null);
    try {
      const updated = await transitionSetoran(detail.id, action, role, reason);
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
        setActionError({
          code: 'REQUEST_FAILED',
          message: 'Terjadi kesalahan saat memproses aksi.',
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
      setActionError({
        code: err instanceof ApiError ? err.code : 'REQUEST_FAILED',
        message: err instanceof ApiError ? err.message : 'Gagal menghapus setoran.',
        details: [],
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-8 w-64" />
        <SkeletonBlock className="h-40 w-full" />
        <SkeletonBlock className="h-64 w-full" />
      </div>
    );
  }

  if (loadError || !detail) {
    return (
      <div className="space-y-4">
        <Link to="/setoran" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" />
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

  return (
    <div className="space-y-5">
      <ToastViewport toasts={toast.toasts} onDismiss={toast.dismiss} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/setoran"
            className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Daftar Setoran
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-xl font-bold tracking-tight text-slate-900">
              {detail.kodeSetoran}
            </h1>
            <StatusBadge status={detail.status} />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Jadwal: <strong className="text-slate-700">{formatDateOnlyId(detail.jadwalTanggal)}</strong> ·{' '}
            Metode: <strong className="text-slate-700">{formatMetodeLabel(detail.metode)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isDiajukan && (
            <>
              <Link to={`/setoran/${detail.id}/edit`}>
                <Button variant="outline" size="sm" disabled={actionLoading} icon={<Edit3 className="h-3.5 w-3.5" />}>
                  Edit
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                disabled={actionLoading}
                onClick={() => setDeleteOpen(true)}
                className="text-rose-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                icon={<Trash2 className="h-3.5 w-3.5" />}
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
                    icon={<CheckCircle2 className="h-3.5 w-3.5" />}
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
                    icon={<XCircle className="h-3.5 w-3.5" />}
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
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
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
                icon={<Ban className="h-3.5 w-3.5" />}
              >
                Batalkan
              </Button>
            </>
          )}
        </div>
      </div>

      {!isPengurus && (isDiajukan || isDisetujui) && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-800">
          Anda sedang menggunakan <strong>Mode Warga</strong>. Aksi verifikasi (Setujui, Tolak, Selesaikan, Batalkan) tersedia pada <strong>Mode Pengurus</strong>.
        </div>
      )}

      {detail.alasanStatus && (detail.status === 'DITOLAK' || detail.status === 'DIBATALKAN') && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <div className="text-xs font-semibold uppercase tracking-wide text-rose-700">
            Alasan {formatStatusLabel(detail.status)}
          </div>
          <p className="mt-1">{detail.alasanStatus}</p>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-900"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <div className="font-semibold">
                  Aksi gagal ({actionError.code})
                </div>
                <p className="mt-0.5 text-rose-800">{actionError.message}</p>
                {actionError.details.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-rose-800">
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
                icon={<RefreshCw className="h-3.5 w-3.5" />}
              >
                Muat Ulang Data
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader title="Data Warga Penyetor" />
          <CardBody className="space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Nama</span>
              <span className="font-semibold text-slate-900">{detail.warga.nama}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">No. Telepon</span>
              <span className="text-slate-800">{detail.warga.noTelepon}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Saldo Poin Terkini</span>
              <span className="font-bold text-brand-700">{formatPoin(detail.warga.saldoPoin)}</span>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Bank Sampah &amp; Catatan" />
          <CardBody className="space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Bank Sampah</span>
              <span className="font-semibold text-slate-900">{detail.bankSampah.nama}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Kecamatan / Status</span>
              <span className="flex items-center gap-2 text-slate-800">
                {detail.bankSampah.kecamatan}
                <Badge tone={detail.bankSampah.aktif ? 'emerald' : 'slate'}>
                  {detail.bankSampah.aktif ? 'Aktif' : 'Nonaktif'}
                </Badge>
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Catatan</span>
              <span className="text-right text-slate-700">{detail.catatan || '-'}</span>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader title="Rincian Item Sampah" description="Tarif poin terkunci saat pengajuan dibuat" />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Jenis Sampah</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3 text-right">Berat</th>
                <th className="px-4 py-3 text-right">Tarif Snapshot</th>
                <th className="px-4 py-3 text-right">Subtotal Poin</th>
                <th className="px-4 py-3 text-right">Sisa Kapasitas Gudang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {detail.detailSetoran.map((item) => {
                const overCap = isDiajukan && item.beratKg > item.sisaKapasitasKg;
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{item.namaJenis}</td>
                    <td className="px-4 py-3">
                      <KategoriBadge kategori={item.kategori} />
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">
                      {formatKg(item.beratKg)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {formatPoin(item.poinPerKgSnapshot)}/kg
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">
                      {formatPoin(item.subtotalPoin)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={overCap ? 'font-semibold text-rose-600' : 'text-slate-600'}>
                        {formatKg(item.sisaKapasitasKg)}
                      </span>
                      {overCap && (
                        <div className="text-[11px] font-medium text-rose-600">Kapasitas kurang</div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="border-t border-slate-200 bg-slate-50/70 font-semibold text-slate-900">
              <tr>
                <td colSpan={2} className="px-4 py-3">
                  Total Setoran
                </td>
                <td className="px-4 py-3 text-right">{formatKg(detail.totalBeratKg)}</td>
                <td className="px-4 py-3" />
                <td className="px-4 py-3 text-right text-brand-700">{formatPoin(detail.totalPoin)}</td>
                <td className="px-4 py-3" />
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Riwayat Log Setoran" description="Catatan perubahan status secara kronologis" />
        <CardBody>
          {detail.logSetoran.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada catatan log.</p>
          ) : (
            <ol className="space-y-4">
              {detail.logSetoran.map((log) => (
                <li key={log.id} className="flex items-start gap-3 border-l-2 border-brand-200 pl-3.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-900">{log.aksi}</span>
                      {log.statusSebelumnya && (
                        <>
                          <StatusBadge status={log.statusSebelumnya} />
                          <span className="text-slate-400">→</span>
                        </>
                      )}
                      <StatusBadge status={log.statusBaru} />
                      <span className="text-slate-500">oleh <strong>{log.aktor}</strong></span>
                      <span className="text-slate-400">· {formatDateTime(log.createdAt)}</span>
                    </div>
                    {log.keterangan && <p className="text-xs text-slate-600">{log.keterangan}</p>}
                  </div>
                </li>
              ))}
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
            Setoran <strong>{detail.kodeSetoran}</strong> akan dihapus permanen. Tindakan ini hanya tersedia selama status masih <strong>Diajukan</strong>.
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
            <Button variant="outline" size="sm" onClick={() => setReasonAction(null)} disabled={actionLoading}>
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
            placeholder="Tuliskan alasan..."
          />
        </FormField>
      </Modal>
    </div>
  );
}
