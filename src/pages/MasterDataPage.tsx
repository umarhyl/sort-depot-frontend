import { useState, type ReactNode } from 'react';
import { useOutletContext, useSearchParams } from 'react-router';
import {
  Building2,
  Lock,
  Recycle,
  ShieldCheck,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import type { AppOutletContext, KapasitasBankSampah } from '../types/domain';
import { BankSampahTab } from '../components/master/BankSampahTab';
import { JenisSampahTab } from '../components/master/JenisSampahTab';
import { WargaTab } from '../components/master/WargaTab';
import { KapasitasTab } from '../components/master/KapasitasTab';
import { AngkutModal } from '../components/master/AngkutModal';
import { Button } from '../components/ui/Button';
import { ToastViewport, useToast } from '../components/ui/Toast';

export type MasterTabKey = 'bank-sampah' | 'jenis-sampah' | 'warga' | 'kapasitas';

interface TabDefinition {
  key: MasterTabKey;
  label: string;
  description: string;
  icon: ReactNode;
}

const tabs: TabDefinition[] = [
  {
    key: 'bank-sampah',
    label: 'Bank Sampah',
    description: 'Lokasi & status operasional',
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    key: 'jenis-sampah',
    label: 'Jenis Sampah',
    description: 'Kategori & tarif poin/kg',
    icon: <Recycle className="h-4 w-4" />,
  },
  {
    key: 'warga',
    label: 'Warga',
    description: 'Penyetor & saldo poin',
    icon: <Users className="h-4 w-4" />,
  },
  {
    key: 'kapasitas',
    label: 'Kapasitas Gudang',
    description: 'Batas maks & pengangkutan',
    icon: <Warehouse className="h-4 w-4" />,
  },
];

function parseTab(raw: string | null): MasterTabKey {
  if (raw === 'jenis-sampah' || raw === 'warga' || raw === 'kapasitas') return raw;
  return 'bank-sampah';
}

export default function MasterDataPage() {
  const { role, setRole } = useOutletContext<AppOutletContext>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [angkutSlot, setAngkutSlot] = useState<KapasitasBankSampah | null>(null);
  const [kapasitasRefreshKey, setKapasitasRefreshKey] = useState(0);
  const toast = useToast();

  const activeTab = parseTab(searchParams.get('tab'));

  const handleTabChange = (nextTab: MasterTabKey) => {
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  if (role !== 'PENGURUS') {
    return (
      <section className="mx-auto max-w-xl py-8">
        <div className="rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display text-lg font-bold text-slate-900">
            Akses Khusus Mode Pengurus
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Halaman <strong>Data Master &amp; Kapasitas</strong> hanya dapat dikelola oleh{' '}
            <strong>Pengurus Bank Sampah</strong>. Alihkan peran melalui Role Switcher di kanan
            atas atau klik tombol di bawah.
          </p>
          <div className="mt-6 flex justify-center">
            <Button
              variant="primary"
              onClick={() => setRole('PENGURUS')}
              icon={<ShieldCheck className="h-4 w-4" />}
            >
              Beralih ke Mode Pengurus
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {/* Tab Navigation */}
      <div
        role="tablist"
        aria-label="Kategori Data Master"
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(tab.key)}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                isActive
                  ? 'border-brand-600 bg-brand-50/70 text-brand-900 shadow-xs ring-1 ring-brand-600/20'
                  : 'border-slate-200/90 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  isActive
                    ? 'bg-brand-700 text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {tab.icon}
              </div>
              <div className="min-w-0">
                <p className={`truncate text-sm font-semibold ${isActive ? 'text-brand-900' : 'text-slate-900'}`}>
                  {tab.label}
                </p>
                <p className="truncate text-[11px] text-slate-500">{tab.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Tab Panel */}
      <div role="tabpanel">
        {activeTab === 'bank-sampah' && (
          <BankSampahTab notify={{ success: toast.success, error: toast.error }} />
        )}
        {activeTab === 'jenis-sampah' && (
          <JenisSampahTab notify={{ success: toast.success, error: toast.error }} />
        )}
        {activeTab === 'warga' && (
          <WargaTab notify={{ success: toast.success, error: toast.error }} />
        )}
        {activeTab === 'kapasitas' && (
          <KapasitasTab
            notify={{ success: toast.success, error: toast.error }}
            refreshSignal={kapasitasRefreshKey}
            renderTransportAction={(slot) => (
              <Button
                variant={slot.persenTerisi >= 80 ? 'warning' : 'primary'}
                size="sm"
                disabled={slot.terisiKg <= 0}
                onClick={() => setAngkutSlot(slot)}
                icon={<Truck className="h-3.5 w-3.5" />}
                title={
                  slot.terisiKg <= 0
                    ? 'Gudang sudah kosong (0 kg)'
                    : 'Catat pengangkutan ke pengepul'
                }
              >
                Angkut
              </Button>
            )}
          />
        )}
      </div>

      <AngkutModal
        slot={angkutSlot}
        onClose={() => setAngkutSlot(null)}
        onSuccess={() => setKapasitasRefreshKey((prev) => prev + 1)}
        notify={{ success: toast.success, error: toast.error }}
      />

      <ToastViewport toasts={toast.toasts} onDismiss={toast.dismiss} />
    </section>
  );
}
