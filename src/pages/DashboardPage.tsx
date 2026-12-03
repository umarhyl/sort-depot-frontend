import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router';
import { AlertCircle, Award, Clock, Layers, Scale } from 'lucide-react';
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
import { KpiCard, KpiCardSkeleton } from '../components/dashboard/KpiCard';
import { StatusBreakdown } from '../components/dashboard/StatusBreakdown';
import { CategoryChart } from '../components/dashboard/CategoryChart';
import { CapacityMonitor } from '../components/dashboard/CapacityMonitor';
import {
  DashboardFilterBar,
  type BankOptionItem,
} from '../components/dashboard/DashboardFilterBar';
import { Badge } from '../components/ui/Badge';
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

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);

  const loadSummary = useCallback(
    async (mode: 'initial' | 'filter' | 'poll' | 'manual') => {
      // Cegah request menumpuk pada polling otomatis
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

  // Muat daftar bank sampah untuk filter dropdown
  useEffect(() => {
    const controller = new AbortController();
    fetchBankSampahList(controller.signal)
      .then((list) => setMasterBanks(list))
      .catch(() => {
        // Fallback otomatis ke bank yang ada pada kapasitasBank
      });
    return () => controller.abort();
  }, []);

  // Fetch ulang saat filter berubah + jalankan polling 15 detik dengan cleanup bersih
  useEffect(() => {
    void loadSummary(summary ? 'filter' : 'initial');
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
      abortRef.current?.abort();
      inFlightRef.current = false;
    };
  }, [loadSummary]); // eslint-disable-line react-hooks/exhaustive-deps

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
      />

      {/* Error banner saat background refresh gagal namun data lama masih tersedia */}
      {error && summary && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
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
          title="Gagal memuat Dashboard Monitoring"
          message={error.message}
          code={error.code}
          onRetry={() => void loadSummary('manual')}
          retrying={loading || refreshing}
        />
      ) : loading && !summary ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCardSkeleton />
            <KpiCardSkeleton />
            <KpiCardSkeleton />
            <KpiCardSkeleton />
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardBody className="space-y-3">
                <SkeletonBlock className="h-5 w-48" />
                <SkeletonBlock className="h-36 w-full" />
              </CardBody>
            </Card>
            <Card>
              <CardBody className="space-y-3">
                <SkeletonBlock className="h-5 w-48" />
                <SkeletonBlock className="h-36 w-full" />
              </CardBody>
            </Card>
          </div>
        </div>
      ) : summary ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Total Setoran"
              value={formatNumber(summary.ringkasan.totalSetoran, 0)}
              subtitle="Agregasi seluruh data sesuai filter lintas halaman"
              icon={<Layers className="h-4 w-4" />}
              tone="emerald"
            />
            <KpiCard
              label="Total Berat Sampah"
              value={formatKg(summary.ringkasan.totalBeratKg)}
              subtitle="Akumulasi berat sampah terpilah"
              icon={<Scale className="h-4 w-4" />}
              tone="teal"
            />
            <KpiCard
              label="Total Poin"
              value={formatPoin(summary.ringkasan.totalPoin)}
              subtitle="Akumulasi nilai poin dari setoran terfilter"
              icon={<Award className="h-4 w-4" />}
              tone="sky"
            />
            <KpiCard
              label="Menunggu Verifikasi"
              value={formatNumber(summary.ringkasan.menungguVerifikasi, 0)}
              subtitle={
                warningSlotCount > 0
                  ? `${warningSlotCount} slot kapasitas gudang ≥80%`
                  : 'Semua slot kapasitas masih aman (<80%)'
              }
              icon={<Clock className="h-4 w-4" />}
              tone="amber"
              badge={
                warningSlotCount > 0 ? (
                  <Badge tone="amber">{warningSlotCount} ≥80%</Badge>
                ) : (
                  <Badge tone="emerald">Aman</Badge>
                )
              }
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <StatusBreakdown
              items={summary.perStatus}
              totalSetoran={summary.ringkasan.totalSetoran}
            />
            <CategoryChart items={summary.perKategori} />
          </div>

          <CapacityMonitor items={summary.kapasitasBank} role={role} />
        </>
      ) : null}
    </section>
  );
}
