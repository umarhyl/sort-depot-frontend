import { useState, type ReactNode } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router';
import {
  ArrowLeft,
  Buildings,
  LockSimple,
  Recycle,
  Truck,
  Users,
  Warehouse,
} from '@phosphor-icons/react';
import type { AppOutletContext, KapasitasBankSampah } from '../types/domain';
import { BankSampahTab } from '../components/master/BankSampahTab';
import { JenisSampahTab } from '../components/master/JenisSampahTab';
import { WargaTab } from '../components/master/WargaTab';
import { KapasitasTab } from '../components/master/KapasitasTab';
import { AngkutModal } from '../components/master/AngkutModal';
import { Button } from '../components/ui/Button';
import { Card, CardBody } from '../components/ui/Card';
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
    description: 'Lokasi & status aktif',
    icon: <Buildings className="h-4 w-4" weight="duotone" />,
  },
  {
    key: 'jenis-sampah',
    label: 'Jenis Sampah',
    description: 'Kategori & tarif poin/kg',
    icon: <Recycle className="h-4 w-4" weight="duotone" />,
  },
  {
    key: 'warga',
    label: 'Warga',
    description: 'Penyetor & saldo poin',
    icon: <Users className="h-4 w-4" weight="duotone" />,
  },
  {
    key: 'kapasitas',
    label: 'Kapasitas Gudang',
    description: 'Batas maks & pengangkutan',
    icon: <Warehouse className="h-4 w-4" weight="duotone" />,
  },
];

function parseTab(raw: string | null): MasterTabKey {
  if (raw === 'jenis-sampah' || raw === 'warga' || raw === 'kapasitas') return raw;
  return 'bank-sampah';
}

export default function MasterDataPage() {
  const { role } = useOutletContext<AppOutletContext>();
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
        <Card>
          <CardBody className="p-6 text-center sm:p-8">
            <div
              className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-copper-border bg-copper-tint text-copper-text"
              aria-hidden="true"
            >
              <LockSimple className="h-5 w-5" weight="duotone" />
            </div>
            <h2 className="font-display text-lg font-bold text-ink">Akses Khusus Pengurus</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              Halaman <strong>Master &amp; Kapasitas Gudang</strong> hanya dapat diakses oleh akun
              dengan peran <strong>Pengurus Bank Sampah</strong>.
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                to="/"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-moss px-5 text-xs font-semibold text-white transition-colors hover:bg-moss-hover"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Kembali ke Dashboard
              </Link>
            </div>
          </CardBody>
        </Card>
      </section>
    );
  }

  return (
    <section className="space-y-6">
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
              className={`sd-hover-lift flex min-h-[64px] items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                isActive
                  ? 'border-moss bg-moss-tint text-moss-ink'
                  : 'border-rule bg-surface text-ink-secondary hover:border-rule-strong hover:bg-inset/60'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                  isActive
                    ? 'border-moss bg-moss text-white'
                    : 'border-rule bg-inset text-ink-secondary'
                }`}
                aria-hidden="true"
              >
                {tab.icon}
              </div>
              <div className="min-w-0">
                <p
                  className={`truncate text-sm font-bold ${
                    isActive ? 'text-moss-ink' : 'text-ink'
                  }`}
                >
                  {tab.label}
                </p>
                <p className="truncate text-xs text-ink-muted">{tab.description}</p>
              </div>
            </button>
          );
        })}
      </div>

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
                icon={<Truck className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />}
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
