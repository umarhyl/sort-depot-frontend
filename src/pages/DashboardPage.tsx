import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import {
  CheckCircle,
  ClockCountdown,
  NotePencil,
  Truck,
  Warning,
  WarningCircle,
} from '@phosphor-icons/react';
import {
  extractApiError,
  fetchBankSampahList,
  fetchDashboardSummary,
} from '../lib/fe2Api';
import { formatKg, formatNumber, formatPoin } from '../lib/format';
import type {
  AppOutletContext,
  BankSampah,
  DashboardSummaryData,
  StatusSetoran,
} from '../types/domain';
import { StatusBreakdown } from '../components/dashboard/StatusBreakdown';
import { CategoryChart } from '../components/dashboard/CategoryChart';
import { CapacityMonitor } from '../components/dashboard/CapacityMonitor';
import {
  DashboardFilterBar,
  type BankOptionItem,
} from '../components/dashboard/DashboardFilterBar';
import { Button } from '../components/ui/Button';
import { Card, CardBody } from '../components/ui/Card';
import { ErrorState, SkeletonBlock } from '../components/ui/StateBlocks';

const AUTO_REFRESH_SECONDS = 15;
const AUTO_REFRESH_MS = AUTO_REFRESH_SECONDS * 1000;

export default function DashboardPage() {
  const { role } = useOutletContext<AppOutletContext>();

  const [bankSampahId, setBankSampahId] = useState<string>('');
  const [status, setStatus] = useState<StatusSetoran | ''>('');

  const [summary, setSummary] = useState<DashboardSummaryData | null>(null);
  const [masterBanks, setMasterBanks] = useState<BankSampah[]>([]);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState<number>(AUTO_REFRESH_SECONDS);
  const [autoRefreshPaused, setAutoRefreshPaused] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);

  const loadSummary = useCallback(
    async (mode: 'initial' | 'filter' | 'poll' | 'manual') => {
      if (mode === 'poll' && inFlightRef.current) {
        return;
      }

      if (mode !== 'poll') {
        abortRef.current?.abort();
      }

      const controller = new AbortController();
      abortRef.current = controller;
      inFlightRef.current = true;

      if (mode === 'initial' && !summary) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      try {
        const data = await fetchDashboardSummary(
          {
            bankSampahId: bankSampahId || undefined,
            status: status || undefined,
          },
          controller.signal
        );
        setSummary(data);
        setLastUpdatedAt(data.updatedAt || new Date().toISOString());
        setError(null);
        setSecondsUntilRefresh(AUTO_REFRESH_SECONDS);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        setError(extractApiError(err));
      } finally {
        if (abortRef.current === controller) {
          inFlightRef.current = false;
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [bankSampahId, status] // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchBankSampahList(controller.signal)
      .then((list) => setMasterBanks(list))
      .catch(() => {
        // Fallback otomatis ke daftar bank dari kapasitasBank
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    void loadSummary(summary ? 'filter' : 'initial');
    setSecondsUntilRefresh(AUTO_REFRESH_SECONDS);

    return () => {
      abortRef.current?.abort();
      inFlightRef.current = false;
    };
  }, [loadSummary]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (autoRefreshPaused) return;
    setSecondsUntilRefresh(AUTO_REFRESH_SECONDS);

    const pollInterval = window.setInterval(() => {
      void loadSummary('poll');
    }, AUTO_REFRESH_MS);

    const tickInterval = window.setInterval(() => {
      setSecondsUntilRefresh((prev) => (prev <= 1 ? AUTO_REFRESH_SECONDS : prev - 1));
    }, 1000);

    return () => {
      window.clearInterval(pollInterval);
      window.clearInterval(tickInterval);
    };
  }, [loadSummary, autoRefreshPaused]);

  const bankOptions = useMemo<BankOptionItem[]>(() => {
    if (masterBanks.length > 0) {
      return masterBanks.map((b) => ({ id: b.id, nama: b.nama, aktif: b.aktif }));
    }
    if (!summary) return [];
    const seen = new Map<number, BankOptionItem>();
    for (const slot of summary.kapasitasBank) {
      if (!seen.has(slot.bankSampahId)) {
        seen.set(slot.bankSampahId, { id: slot.bankSampahId, nama: slot.namaBank });
      }
    }
    return Array.from(seen.values());
  }, [masterBanks, summary]);

  const warningSlotCount =
    summary?.kapasitasBank.filter((slot) => slot.persenTerisi >= 80).length ?? 0;

  const handleResetFilters = () => {
    setBankSampahId('');
    setStatus('');
  };

  const pendingHref = bankSampahId
    ? `/setoran?status=DIAJUKAN&bankSampahId=${encodeURIComponent(bankSampahId)}`
    : '/setoran?status=DIAJUKAN';

  const allSetoranHref = bankSampahId
    ? `/setoran?bankSampahId=${encodeURIComponent(bankSampahId)}`
    : '/setoran';

  return (
    <section className="space-y-6">
      <DashboardFilterBar
        bankSampahId={bankSampahId}
        status={status}
        bankOptions={bankOptions}
        onBankChange={setBankSampahId}
        onStatusChange={setStatus}
        onReset={handleResetFilters}
        onManualRefresh={() => void loadSummary('manual')}
        refreshing={refreshing}
        lastUpdatedAt={lastUpdatedAt}
        secondsUntilRefresh={secondsUntilRefresh}
        autoRefreshPaused={autoRefreshPaused}
        onToggleAutoRefresh={() => setAutoRefreshPaused((prev) => !prev)}
      />

      {error && summary && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-terracotta-border bg-terracotta-tint px-4 py-3 text-xs text-terracotta-ink"
        >
          <div className="flex items-center gap-2">
            <WarningCircle className="h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
            <span>
              Gagal menyinkronkan data terbaru: <strong>{error.message}</strong>
              {error.code ? ` (${error.code})` : ''}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadSummary('manual')}
            loading={refreshing}
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {error && !summary ? (
        <ErrorState
          title="Gagal memuat Pantauan Operasional"
          message={error.message}
          code={error.code}
          onRetry={() => void loadSummary('manual')}
          retrying={loading || refreshing}
        />
      ) : loading && !summary ? (
        <div role="status" aria-busy="true" className="space-y-6">
          <span className="sr-only">Memuat ringkasan operasional dashboard...</span>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <CardBody className="space-y-3">
                <SkeletonBlock className="h-4 w-44" />
                <SkeletonBlock className="h-12 w-32" />
                <SkeletonBlock className="h-9 w-full" />
              </CardBody>
            </Card>
            <Card className="lg:col-span-5">
              <CardBody className="space-y-3">
                <SkeletonBlock className="h-4 w-40" />
                <SkeletonBlock className="h-24 w-full" />
              </CardBody>
            </Card>
          </div>
          <Card>
            <CardBody className="space-y-3">
              <SkeletonBlock className="h-5 w-60" />
              <SkeletonBlock className="h-40 w-full" />
            </CardBody>
          </Card>
        </div>
      ) : summary ? (
        <>
          {/* Focal Operational Triage + Weigh-Ledger Summary (Asymmetric 7/5 Split) */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-rule px-5 py-3.5">
                <div>
                  <h2 className="font-display text-base font-bold text-ink">
                    Tindak Lanjut Operasional
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Prioritas utama verifikasi setoran dan batas tampung gudang saat ini
                  </p>
                </div>
                <Link
                  to="/setoran/baru"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-moss px-3.5 text-xs font-semibold text-white transition-colors hover:bg-moss-hover"
                >
                  <NotePencil className="h-4 w-4" weight="bold" aria-hidden="true" />
                  Catat Setoran Baru
                </Link>
              </div>

              <div className="grid grid-cols-1 divide-y divide-dashed divide-rule sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                <div className="flex flex-col justify-between gap-4 p-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                      <ClockCountdown
                        className="h-4 w-4 text-copper-text"
                        weight="duotone"
                        aria-hidden="true"
                      />
                      <span>Antrean Menunggu Verifikasi</span>
                    </div>
                    <p className="font-mono text-4xl font-semibold tracking-tight text-ink tabular-nums-strict">
                      {formatNumber(summary.ringkasan.menungguVerifikasi, 0)}
                    </p>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {summary.ringkasan.menungguVerifikasi > 0
                        ? 'Pengajuan berstatus Diajukan yang menunggu keputusan Pengurus.'
                        : 'Tidak ada pengajuan baru yang tertunda saat ini.'}
                    </p>
                  </div>

                  <div>
                    <Link
                      to={pendingHref}
                      className="inline-flex min-h-[44px] sm:min-h-[38px] items-center justify-center rounded-md border border-rule-strong bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-inset"
                    >
                      Tinjau Antrean Verifikasi
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 p-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-ink-secondary">
                      {warningSlotCount > 0 ? (
                        <Warning
                          className="h-4 w-4 text-copper-text"
                          weight="fill"
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle
                          className="h-4 w-4 text-moss-text"
                          weight="fill"
                          aria-hidden="true"
                        />
                      )}
                      <span>Slot Gudang Mendekati Penuh</span>
                    </div>
                    <p
                      className={`font-mono text-4xl font-semibold tracking-tight tabular-nums-strict ${
                        warningSlotCount > 0 ? 'text-copper-text' : 'text-moss-text'
                      }`}
                    >
                      {formatNumber(warningSlotCount, 0)}
                    </p>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      {warningSlotCount > 0
                        ? 'Slot mencapai keterisian >=80% dan berisiko menolak persetujuan setoran.'
                        : 'Semua slot kapasitas berada di bawah ambang peringatan 80%.'}
                    </p>
                  </div>

                  <div>
                    {role === 'PENGURUS' ? (
                      <Link
                        to="/master?tab=kapasitas"
                        className={`inline-flex min-h-[44px] sm:min-h-[38px] items-center justify-center gap-1.5 rounded-md border px-3.5 text-xs font-semibold transition-colors ${
                          warningSlotCount > 0
                            ? 'border-copper bg-copper text-white hover:bg-copper-hover'
                            : 'border-rule-strong bg-surface text-ink hover:bg-inset'
                        }`}
                      >
                        <Truck className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
                        Kelola &amp; Angkut Gudang
                      </Link>
                    ) : (
                      <p className="text-xs font-medium text-ink-muted">
                        Beralih ke Mode Pengurus untuk mencatat pengangkutan gudang.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* Right Ledger Panel: Unified Weigh-Slip Totals */}
            <Card className="flex flex-col justify-between lg:col-span-5">
              <div className="border-b border-dashed border-rule bg-inset/60 px-5 py-3.5">
                <h2 className="font-display text-base font-bold text-ink">
                  Buku Timbang Terfilter
                </h2>
                <p className="text-xs text-ink-muted">
                  Akumulasi seluruh transaksi lintas halaman
                </p>
              </div>

              <dl className="flex-1 divide-y divide-dashed divide-rule px-5">
                <div className="flex items-baseline justify-between gap-3 py-4">
                  <dt className="text-xs font-semibold text-ink-secondary">Total Transaksi Setoran</dt>
                  <dd className="text-right">
                    <Link
                      to={allSetoranHref}
                      className="font-mono text-2xl font-semibold text-moss-text underline-offset-4 hover:underline tabular-nums-strict"
                    >
                      {formatNumber(summary.ringkasan.totalSetoran, 0)}
                    </Link>
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-3 py-4">
                  <dt className="text-xs font-semibold text-ink-secondary">Total Berat Terpilah</dt>
                  <dd className="font-mono text-2xl font-semibold text-ink tabular-nums-strict">
                    {formatKg(summary.ringkasan.totalBeratKg)}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-3 py-4">
                  <dt className="text-xs font-semibold text-ink-secondary">Total Poin Tercatat</dt>
                  <dd className="font-mono text-2xl font-semibold text-ink tabular-nums-strict">
                    {formatPoin(summary.ringkasan.totalPoin)}
                  </dd>
                </div>
              </dl>
            </Card>
          </div>

          {/* Warehouse Capacity Matrix */}
          <CapacityMonitor items={summary.kapasitasBank} role={role} />

          {/* Asymmetric 5/7 Analytics Split */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <StatusBreakdown
                items={summary.perStatus}
                totalSetoran={summary.ringkasan.totalSetoran}
              />
            </div>
            <div className="lg:col-span-7">
              <CategoryChart items={summary.perKategori} />
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}
