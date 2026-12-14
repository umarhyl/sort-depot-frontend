import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router';
import {
  ArrowRight,
  CheckCircle,
  ClipboardText,
  ClockCountdown,
  PlusCircle,
  Scales,
  Warehouse,
  WarningCircle,
} from '@phosphor-icons/react';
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
import {
  DashboardDepotBannerIllustration,
  MiniDepotIllustration,
} from '../components/illustrations/EcoIllustrations';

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

  const animatedBerat = useCountUp(ringkasan.totalBeratKg);
  const animatedSetoran = useCountUp(ringkasan.totalSetoran);
  const animatedPoin = useCountUp(ringkasan.totalPoin);
  const animatedMenunggu = useCountUp(ringkasan.menungguVerifikasi);

  if (loading && !summary) {
    return (
      <div className="space-y-4" role="status" aria-busy="true">
        <span className="sr-only">Memuat ringkasan dashboard...</span>
        <SkeletonBlock className="h-16 w-full rounded-[1.5rem]" />
        <div className="grid gap-4 md:grid-cols-3">
          <SkeletonBlock className="h-32 w-full rounded-[1.5rem]" />
          <SkeletonBlock className="h-32 w-full rounded-[1.5rem]" />
          <SkeletonBlock className="h-32 w-full rounded-[1.5rem]" />
        </div>
        <SkeletonBlock className="h-56 w-full rounded-[1.5rem]" />
      </div>
    );
  }

  return (
    <div className="sd-page-enter space-y-6">
      {/* Mascot Banner Peeking Above Filter Bar */}
      <div>
        <div className="-mb-3 flex items-end justify-end pr-4 sm:pr-8">
          <DashboardDepotBannerIllustration className="h-20 w-auto sm:h-24" />
        </div>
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
      </div>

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

      {/* 3 Pastel KPI Cards */}
      <section aria-label="Ringkasan Metrik Utama" className="grid gap-4 md:grid-cols-3">
        {/* Soft Mint KPI */}
        <div className="rounded-[1.5rem] border border-[#C6DFBD] bg-[#E5F2DF] p-5 text-[#1E3829] dark:border-moss-border dark:bg-moss-tint dark:text-moss-ink">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider opacity-85">
              Total Berat Terpilah
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/70 text-[#294735] dark:bg-surface/60 dark:text-moss-text">
              <Scales className="h-4.5 w-4.5" weight="bold" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold tracking-tight tabular-nums-strict">
            {formatKg(animatedBerat)}
          </p>
          <p className="mt-1.5 font-mono text-xs opacity-85 tabular-nums-strict">
            {formatNumber(Math.round(animatedSetoran), 0)} setoran tercatat •{' '}
            {formatNumber(Math.round(animatedPoin), 0)} poin
          </p>
        </div>

        {/* Soft Warm Amber KPI */}
        <div className="rounded-[1.5rem] border border-[#EED3A0] bg-[#FDF2DC] p-5 text-[#7A3A08] dark:border-copper-border dark:bg-copper-tint dark:text-copper-ink">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider opacity-85">
              Antrean Verifikasi
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/70 text-[#9A4E10] dark:bg-surface/60 dark:text-copper-text">
              <ClockCountdown className="h-4.5 w-4.5" weight="bold" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold tracking-tight tabular-nums-strict">
            {formatNumber(Math.round(animatedMenunggu), 0)}
          </p>
          <p className="mt-1.5 text-xs font-medium opacity-85">
            {ringkasan.menungguVerifikasi > 0
              ? 'Menunggu persetujuan pengurus'
              : 'Semua setoran sudah diverifikasi'}
          </p>
        </div>

        {/* Soft Rose KPI */}
        <div className="rounded-[1.5rem] border border-[#F2C3C3] bg-[#FCE5E5] p-5 text-[#7F1D1D] dark:border-terracotta-border dark:bg-terracotta-tint dark:text-terracotta-ink">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider opacity-85">
              Silo Gudang
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/70 text-[#B91C1C] dark:bg-surface/60 dark:text-terracotta-text">
              <Warehouse className="h-4.5 w-4.5" weight="bold" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold tracking-tight tabular-nums-strict">
            {formatNumber(warningSlotCount, 0)}
          </p>
          <p className="mt-1.5 text-xs font-medium opacity-85">
            {warningSlotCount > 0
              ? 'Slot >=80% kapasitas perlu angkut'
              : 'Seluruh silo di bawah ambang 80%'}
          </p>
        </div>
      </section>

      {/* 8/4 Asymmetric Hero Split: Tindak Lanjut Operasional + Buku Timbang Dark Card */}
      <section className="grid gap-4 lg:grid-cols-12">
        {/* Left 8 Columns: Tindak Lanjut Operasional */}
        <div className="flex flex-col justify-between rounded-[1.5rem] border border-rule/85 bg-surface p-5 shadow-[0_8px_24px_-14px_rgba(41,71,53,0.12)] dark:shadow-none sm:p-6 lg:col-span-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-moss-tint px-3 py-1 text-xs font-semibold text-moss-ink">
                <CheckCircle className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
                Ringkasan Tugas Harian
              </span>
              <h2 className="font-display text-xl font-bold text-ink">
                Tindak Lanjut Operasional
              </h2>
              <p className="max-w-lg text-sm text-ink-secondary">
                {role === 'PENGURUS'
                  ? 'Prioritaskan verifikasi setoran warga yang masuk dan pantau slot gudang yang mendekati penuh.'
                  : 'Ajukan setoran sampah terpilah baru atau pantau status verifikasi setoran Anda.'}
              </p>
            </div>
            <MiniDepotIllustration className="hidden h-24 w-28 shrink-0 sm:block" />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Link
              to="/setoran?status=DIAJUKAN"
              className="group flex items-center justify-between rounded-2xl border border-[#EED3A0] bg-[#FDF5E7] p-4 transition-colors hover:bg-[#FCECD0] dark:border-copper-border dark:bg-copper-tint/60"
            >
              <div>
                <span className="block text-xs font-bold text-[#7A3A08] dark:text-copper-ink">
                  Antrean Verifikasi
                </span>
                <span className="mt-1 block font-mono text-2xl font-bold text-ink tabular-nums-strict">
                  {formatNumber(ringkasan.menungguVerifikasi, 0)}
                </span>
              </div>
              <ArrowRight
                className="h-5 w-5 text-[#9A4E10] transition-transform group-hover:translate-x-0.5 dark:text-copper-text"
                weight="bold"
                aria-hidden="true"
              />
            </Link>

            <Link
              to={role === 'PENGURUS' ? '/master' : '/setoran/baru'}
              className="group flex items-center justify-between rounded-2xl border border-moss-border bg-moss-tint/65 p-4 transition-colors hover:bg-moss-tint"
            >
              <div>
                <span className="block text-xs font-bold text-moss-ink">
                  {role === 'PENGURUS' ? 'Kapasitas Gudang >= 80%' : 'Buat Setoran Baru'}
                </span>
                <span className="mt-1 block font-mono text-2xl font-bold text-ink tabular-nums-strict">
                  {role === 'PENGURUS'
                    ? `${formatNumber(warningSlotCount, 0)} slot`
                    : '+ Catat'}
                </span>
              </div>
              {role === 'PENGURUS' ? (
                <ArrowRight
                  className="h-5 w-5 text-moss transition-transform group-hover:translate-x-0.5"
                  weight="bold"
                  aria-hidden="true"
                />
              ) : (
                <PlusCircle className="h-5 w-5 text-moss" weight="bold" aria-hidden="true" />
              )}
            </Link>
          </div>
        </div>

        {/* Right 4 Columns: Deep Forest Green Buku Timbang Card */}
        <div className="flex flex-col justify-between rounded-[1.5rem] bg-[#294735] p-6 text-white shadow-[0_14px_34px_-16px_rgba(20,38,27,0.45)] lg:col-span-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardText className="h-5 w-5 text-[#CBE5C3]" weight="fill" aria-hidden="true" />
                <span className="font-display text-base font-bold">Buku Timbang</span>
              </div>
              <span className="rounded-full bg-[#F7DC94] px-2.5 py-0.5 text-[11px] font-bold text-[#294735]">
                Terfilter
              </span>
            </div>

            <div>
              <p className="text-xs font-medium text-[#CBE5C3]">Total Setoran Terdata</p>
              <p className="mt-1 font-display text-4xl font-extrabold tracking-tight tabular-nums-strict">
                {formatNumber(Math.round(animatedSetoran), 0)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/10">
              <div>
                <span className="block text-[11px] text-[#CBE5C3]">Berat</span>
                <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums-strict">
                  {formatKg(animatedBerat)}
                </span>
              </div>
              <div>
                <span className="block text-[11px] text-[#CBE5C3]">Poin</span>
                <span className="mt-0.5 block font-mono text-sm font-bold tabular-nums-strict">
                  {formatNumber(Math.round(animatedPoin), 0)} pts
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/setoran"
            className="mt-5 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#CBE5C3] px-4 py-2 text-sm font-bold text-[#1E3829] transition-colors hover:bg-white"
          >
            Lihat Detail
            <ArrowRight className="h-4 w-4" weight="bold" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Silo & Capacity Monitor */}
      {summary && <CapacityMonitor slots={summary.kapasitasBank} />}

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
