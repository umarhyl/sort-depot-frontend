import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import { ClipboardText, WarningCircle } from '@phosphor-icons/react';
import { apiFetch, extractApiError } from '../lib/api';
import { fetchBankSampahList } from '../lib/fe2Api';
import type {
  ApiResponse,
  AppOutletContext,
  BankSampah,
  DashboardSummaryData,
  StatusSetoran,
} from '../types/domain';
import { formatKg, formatNumber } from '../lib/format';
import { DashboardFilterBar } from '../components/dashboard/DashboardFilterBar';
import { CapacityMonitor } from '../components/dashboard/CapacityMonitor';
import { StatusBreakdown } from '../components/dashboard/StatusBreakdown';
import { CategoryChart } from '../components/dashboard/CategoryChart';
import { Button } from '../components/ui/Button';
import { SkeletonBlock } from '../components/ui/StateBlocks';
import { computeCapacityMetrics } from '../components/ui/CapacityBar';

const AUTO_REFRESH_SECONDS = 30;

function useCountUp(target: number, durationMs = 420) {
  const [display, setDisplay] = useState(target);
  const previousRef = useRef(target);

  useEffect(() => {
    const startValue = previousRef.current;
    if (startValue === target) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      previousRef.current = target;
      setDisplay(target);
      return;
    }

    let frame = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(startValue + (target - startValue) * eased);

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        previousRef.current = target;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return display;
}

export function DashboardPage() {
  const { role } = useOutletContext<AppOutletContext>();
  const [banks, setBanks] = useState<BankSampah[]>([]);
  const [bankId, setBankId] = useState<string>('');
  const [status, setStatus] = useState<'' | StatusSetoran>('');
  const [summary, setSummary] = useState<DashboardSummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(AUTO_REFRESH_SECONDS);

  const loadData = useCallback(
    async (isManualRefresh = false) => {
      try {
        if (isManualRefresh) {
          setRefreshing(true);
        } else if (!summary) {
          setLoading(true);
        }
        setError(null);

        const params = new URLSearchParams();
        if (bankId) params.set('bankSampahId', bankId);
        if (status) params.set('status', status);
        const query = params.toString();

        const [bankList, summaryRes] = await Promise.all([
          banks.length > 0 ? Promise.resolve(banks) : fetchBankSampahList(),
          apiFetch<ApiResponse<DashboardSummaryData>>(
            `/dashboard/summary${query ? `?${query}` : ''}`
          ),
        ]);

        if (banks.length === 0) setBanks(bankList);
        setSummary(summaryRes.data);
        setLastUpdated(new Date());
        setSecondsLeft(AUTO_REFRESH_SECONDS);
      } catch (err) {
        setError(extractApiError(err).message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [bankId, status, banks, summary]
  );

  useEffect(() => {
    void loadData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankId, status]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      if (document.hidden) return;
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          void loadData(true);
          return AUTO_REFRESH_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [autoRefresh, loadData]);

  const warningSlotCount = useMemo(() => {
    if (!summary) return 0;
    return summary.kapasitasBank.filter(
      (slot) =>
        computeCapacityMetrics(slot.terisiKg, slot.kapasitasMaksKg, slot.persenTerisi).isWarning
    ).length;
  }, [summary]);

  const ringkasan = summary?.ringkasan ?? {
    totalSetoran: 0,
    totalBeratKg: 0,
    totalPoin: 0,
    menungguVerifikasi: 0,
  };

  const hasActiveFilter = Boolean(bankId || status);
  const animatedBerat = useCountUp(ringkasan.totalBeratKg);
  const animatedSetoran = useCountUp(ringkasan.totalSetoran);
  const animatedPoin = useCountUp(ringkasan.totalPoin);
  const animatedMenunggu = useCountUp(ringkasan.menungguVerifikasi);

  if (loading && !summary) {
    return (
      <div className="space-y-4" role="status" aria-busy="true">
        <span className="sr-only">Memuat ringkasan dashboard...</span>
        <SkeletonBlock className="h-16 w-full rounded-2xl" />
        <div className="grid gap-4 md:grid-cols-3">
          <SkeletonBlock className="h-28 w-full rounded-2xl" />
          <SkeletonBlock className="h-28 w-full rounded-2xl" />
          <SkeletonBlock className="h-28 w-full rounded-2xl" />
        </div>
        <SkeletonBlock className="h-56 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="sd-page-enter space-y-6">
      {/* Filter toolbar */}
      <DashboardFilterBar
        banks={banks}
        bankId={bankId}
        status={status}
        onBankChange={setBankId}
        onStatusChange={setStatus}
        onReset={() => {
          setBankId('');
          setStatus('');
        }}
        onRefresh={() => void loadData(true)}
        refreshing={refreshing}
        lastUpdated={lastUpdated}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
        secondsToNextSync={secondsLeft}
      />

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-terracotta-border bg-terracotta-tint px-4 py-3 text-sm text-terracotta-ink"
        >
          <div className="flex items-center gap-2">
            <WarningCircle className="h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => void loadData(true)}>
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Quiet Editorial Metric Strip (Zero pastel blocks, solid WCAG AA text) */}
      <section
        aria-label="Ringkasan Metrik Utama"
        className="grid divide-y divide-rule rounded-2xl border border-rule bg-surface md:grid-cols-3 md:divide-x md:divide-y-0"
      >
        <div className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Total Berat Terpilah
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink tabular-nums-strict">
            {formatKg(animatedBerat)}
          </p>
          <p className="mt-1.5 font-mono text-xs text-ink-secondary tabular-nums-strict">
            {formatNumber(Math.round(animatedSetoran), 0)} setoran tercatat &bull;{' '}
            {formatNumber(Math.round(animatedPoin), 0)} poin
          </p>
        </div>

        {role === 'PENGURUS' ? (
          <>
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Antrean Verifikasi
              </p>
              <p
                className={`mt-2 font-display text-3xl font-extrabold tracking-tight tabular-nums-strict ${
                  ringkasan.menungguVerifikasi > 0 ? 'text-copper-text' : 'text-ink'
                }`}
              >
                {formatNumber(Math.round(animatedMenunggu), 0)}
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Rak Gudang &gt;= 80%
              </p>
              <p
                className={`mt-2 font-display text-3xl font-extrabold tracking-tight tabular-nums-strict ${
                  warningSlotCount > 0 ? 'text-copper-text' : 'text-ink'
                }`}
              >
                {formatNumber(warningSlotCount, 0)}
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Total Poin Terkumpul
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-moss-text tabular-nums-strict">
                {formatNumber(Math.round(animatedPoin), 0)} pts
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Menunggu Verifikasi
              </p>
              <p
                className={`mt-2 font-display text-3xl font-extrabold tracking-tight tabular-nums-strict ${
                  ringkasan.menungguVerifikasi > 0 ? 'text-copper-text' : 'text-ink'
                }`}
              >
                {formatNumber(Math.round(animatedMenunggu), 0)}
              </p>
            </div>
          </>
        )}
      </section>

      {/* Asymmetric 7/5 Split: Action Ledger + Buku Timbang Folio */}
      <section className="grid gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left 7 Columns: Role-Appropriate Action Ledger */}
        <div className="flex flex-col rounded-2xl border border-rule bg-surface p-5 sm:p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-ink">
            {role === 'PENGURUS' ? 'Tindak Lanjut Operasional' : 'Aktivitas Setoran Anda'}
          </h2>

          {role === 'PENGURUS' ? (
            <div className="mt-4 divide-y divide-rule/70 border-t border-rule/70">
              <Link
                to="/setoran?status=DIAJUKAN"
                className="flex min-h-[48px] items-center justify-between gap-4 py-3 text-sm transition-colors hover:text-moss-text"
              >
                <span className="font-semibold text-ink">Antrean Verifikasi</span>
                <span className="shrink-0 font-mono text-base font-bold text-ink tabular-nums-strict">
                  {formatNumber(ringkasan.menungguVerifikasi, 0)} setoran
                </span>
              </Link>

              <Link
                to="/master"
                className="flex min-h-[48px] items-center justify-between gap-4 py-3 text-sm transition-colors hover:text-moss-text"
              >
                <span className="font-semibold text-ink">Kapasitas Gudang &gt;= 80%</span>
                <span className="shrink-0 font-mono text-base font-bold text-ink tabular-nums-strict">
                  {formatNumber(warningSlotCount, 0)} slot
                </span>
              </Link>

              <Link
                to="/setoran/baru"
                className="flex min-h-[48px] items-center justify-between gap-4 pt-3 text-sm transition-colors hover:text-moss-text"
              >
                <span className="font-semibold text-ink">Catat Setoran Baru</span>
                <span className="shrink-0 text-xs font-semibold text-moss-text">Buka Form</span>
              </Link>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-rule/70 border-t border-rule/70">
              <Link
                to="/setoran/baru"
                className="flex min-h-[48px] items-center justify-between gap-4 py-3 text-sm transition-colors hover:text-moss-text"
              >
                <span className="font-semibold text-ink">Ajukan Setoran Baru</span>
                <span className="shrink-0 text-xs font-semibold text-moss-text">Buat Setoran</span>
              </Link>

              <Link
                to="/setoran"
                className="flex min-h-[48px] items-center justify-between gap-4 pt-3 text-sm transition-colors hover:text-moss-text"
              >
                <span className="font-semibold text-ink">Riwayat &amp; Status Setoran</span>
                <span className="shrink-0 font-mono text-base font-bold text-ink tabular-nums-strict">
                  {formatNumber(ringkasan.totalSetoran, 0)} transaksi
                </span>
              </Link>
            </div>
          )}
        </div>

        {/* Right 5 Columns: Deep Forest Buku Timbang Folio */}
        <div className="flex flex-col justify-between rounded-2xl bg-[#1F3A2B] p-6 text-[#F4F6F0] dark:border dark:border-moss-border dark:bg-[#193023] lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardText className="h-5 w-5 text-[#CBE5C3]" weight="fill" aria-hidden="true" />
                <span className="font-display text-base font-bold">Buku Timbang</span>
              </div>
              <span className="text-xs font-medium text-[#CBE5C3]/80">
                {hasActiveFilter ? 'Filter Aktif' : 'Keseluruhan'}
              </span>
            </div>

            <div>
              <p className="text-xs font-medium text-[#CBE5C3]">Total Setoran Terdata</p>
              <p className="mt-1 font-display text-4xl font-extrabold tracking-tight tabular-nums-strict">
                {formatNumber(Math.round(animatedSetoran), 0)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-white/10 p-3.5 ring-1 ring-white/10">
              <div>
                <span className="block text-xs text-[#CBE5C3]">Berat</span>
                <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums-strict">
                  {formatKg(animatedBerat)}
                </span>
              </div>
              <div>
                <span className="block text-xs text-[#CBE5C3]">Poin</span>
                <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums-strict">
                  {formatNumber(Math.round(animatedPoin), 0)} pts
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/setoran"
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#CBE5C3] px-4 py-2 text-sm font-bold text-[#182E22] transition-colors hover:bg-white"
          >
            Lihat Detail Setoran
          </Link>
        </div>
      </section>

      {/* Silo & Capacity Monitor */}
      {summary && <CapacityMonitor slots={summary.kapasitasBank} role={role} />}

      {/* Status & Category Breakdown */}
      {summary && (
        <section className="grid gap-4 lg:grid-cols-2">
          <StatusBreakdown items={summary.perStatus} totalSetoran={ringkasan.totalSetoran} />
          <CategoryChart items={summary.perKategori} />
        </section>
      )}
    </div>
  );
}

export default DashboardPage;
