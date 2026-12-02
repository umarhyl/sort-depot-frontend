import { useCallback, useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router';
import { Award, Clock, Layers, Scale } from 'lucide-react';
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
} from '../types/domain';
import { KpiCard, KpiCardSkeleton } from '../components/dashboard/KpiCard';
import { StatusBreakdown } from '../components/dashboard/StatusBreakdown';
import { CategoryChart } from '../components/dashboard/CategoryChart';
import { CapacityMonitor } from '../components/dashboard/CapacityMonitor';
import { Badge } from '../components/ui/Badge';
import { Card, CardBody } from '../components/ui/Card';
import { ErrorState, SkeletonBlock } from '../components/ui/StateBlocks';

export default function DashboardPage() {
  const { role } = useOutletContext<AppOutletContext>();
  const [summary, setSummary] = useState<DashboardSummaryData | null>(null);
  const [, setBankOptions] = useState<BankSampah[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadSummary = useCallback(async (isBackground = false) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (isBackground) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await fetchDashboardSummary({}, controller.signal);
      setSummary(data);
      setError(null);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setError(extractApiError(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary(false);

    const bankController = new AbortController();
    fetchBankSampahList(bankController.signal)
      .then((list) => setBankOptions(list))
      .catch(() => {
        // Opsi bank sampah juga dapat diturunkan dari kapasitasBank jika endpoint belum tersedia
      });

    return () => {
      abortRef.current?.abort();
      bankController.abort();
    };
  }, [loadSummary]);

  const warningSlotCount =
    summary?.kapasitasBank.filter((slot) => slot.persenTerisi >= 80).length ?? 0;

  return (
    <section className="space-y-6">
      {error && !summary ? (
        <ErrorState
          title="Gagal memuat Dashboard Monitoring"
          message={error.message}
          code={error.code}
          onRetry={() => void loadSummary(false)}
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
                <SkeletonBlock className="h-32 w-full" />
              </CardBody>
            </Card>
            <Card>
              <CardBody className="space-y-3">
                <SkeletonBlock className="h-5 w-48" />
                <SkeletonBlock className="h-32 w-full" />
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
              subtitle="Seluruh setoran sesuai filter lintas halaman"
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
              label="Total Poin Diberikan"
              value={formatPoin(summary.ringkasan.totalPoin)}
              subtitle="Akumulasi nilai poin dari setoran"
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
