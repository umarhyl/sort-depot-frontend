import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import {
  ClipboardList,
  Database,
  LayoutDashboard,
  Menu,
  PlusCircle,
  Recycle,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { getActiveRole, ROLE_STORAGE_KEY } from '../lib/api';
import type { ActorRole, AppOutletContext } from '../types/domain';

interface NavItem {
  to: string;
  label: string;
  group: 'Operasional' | 'Administrasi';
  icon: ReactNode;
  end?: boolean;
  pengurusOnly?: boolean;
}

const navItems: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard',
    group: 'Operasional',
    icon: <LayoutDashboard className="h-4 w-4" />,
    end: true,
  },
  {
    to: '/setoran',
    label: 'Daftar Setoran',
    group: 'Operasional',
    icon: <ClipboardList className="h-4 w-4" />,
    end: true,
  },
  {
    to: '/setoran/baru',
    label: 'Ajukan Setoran',
    group: 'Operasional',
    icon: <PlusCircle className="h-4 w-4" />,
  },
  {
    to: '/master',
    label: 'Master & Kapasitas',
    group: 'Administrasi',
    icon: <Database className="h-4 w-4" />,
    pengurusOnly: true,
  },
];

const roles: ActorRole[] = ['WARGA', 'PENGURUS'];

function getPageMeta(pathname: string): { title: string; subtitle: string } {
  if (pathname === '/') {
    return {
      title: 'Dashboard Monitoring',
      subtitle: 'Ringkasan operasional, distribusi sampah, dan keterisian gudang',
    };
  }
  if (pathname === '/setoran') {
    return {
      title: 'Daftar Setoran',
      subtitle: 'Pelacakan pengajuan, filter status, dan verifikasi setoran',
    };
  }
  if (pathname === '/setoran/baru') {
    return {
      title: 'Ajukan Setoran Baru',
      subtitle: 'Formulir setoran sampah terpilah multi-kategori',
    };
  }
  if (pathname.startsWith('/setoran/') && pathname.endsWith('/edit')) {
    return {
      title: 'Edit Setoran',
      subtitle: 'Perbarui rincian pengajuan setoran sebelum diverifikasi',
    };
  }
  if (pathname.startsWith('/setoran/')) {
    return {
      title: 'Detail Setoran',
      subtitle: 'Rincian item sampah, aksi status, dan riwayat log',
    };
  }
  if (pathname === '/master') {
    return {
      title: 'Data Master & Kapasitas',
      subtitle: 'Kelola Bank Sampah, Jenis Sampah, Warga, dan Pengangkutan Gudang',
    };
  }
  return {
    title: 'Sort Depot',
    subtitle: 'Sistem Pengelolaan Bank Sampah Daur Ulang',
  };
}

export default function AppLayout() {
  const [role, setRoleState] = useState<ActorRole>(getActiveRole);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const setRole = (nextRole: ActorRole) => {
    localStorage.setItem(ROLE_STORAGE_KEY, nextRole);
    setRoleState(nextRole);
  };

  useEffect(() => {
    localStorage.setItem(ROLE_STORAGE_KEY, role);
  }, [role]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const visibleNav = navItems.filter((item) => !item.pengurusOnly || role === 'PENGURUS');
  const operationalNav = visibleNav.filter((item) => item.group === 'Operasional');
  const adminNav = visibleNav.filter((item) => item.group === 'Administrasi');
  const pageMeta = getPageMeta(location.pathname);

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200/80 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
          <Recycle className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-base font-bold leading-tight tracking-tight text-slate-900">
            Sort Depot
          </p>
          <p className="text-[11px] font-medium text-slate-500">Waste Bank Operations</p>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Navigasi utama">
        <div className="space-y-1">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Operasional
          </p>
          {operationalNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-800 shadow-[inset_3px_0_0_0_#047857]'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>

        {adminNav.length > 0 && (
          <div className="space-y-1">
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Administrasi
            </p>
            {adminNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-50 text-brand-800 shadow-[inset_3px_0_0_0_#047857]'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        )}
      </nav>

      <div className="border-t border-slate-200/80 p-4">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                role === 'PENGURUS'
                  ? 'bg-brand-100 text-brand-800'
                  : 'bg-sky-100 text-sky-700'
              }`}
            >
              {role === 'PENGURUS' ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <User className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">
                {role === 'PENGURUS' ? 'Pengurus Bank Sampah' : 'Warga Penyetor'}
              </p>
              <p className="text-[11px] text-slate-500">
                {role === 'PENGURUS' ? 'Akses monitoring & master' : 'Akses pengajuan setoran'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-canvas text-slate-900 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64 lg:border-r lg:border-slate-200/90 lg:bg-white">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] bg-white shadow-modal">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Tutup menu navigasi"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
                aria-label="Buka menu navigasi"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-slate-900 sm:text-base">
                  {pageMeta.title}
                </p>
                <p className="hidden truncate text-xs text-slate-500 sm:block">
                  {pageMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden text-xs font-medium text-slate-500 md:inline">Peran:</span>
              <div
                className="inline-flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium"
                role="group"
                aria-label="Pengalih peran pengguna"
              >
                {roles.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRole(option)}
                    aria-pressed={role === option}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-all ${
                      role === option
                        ? 'bg-white text-brand-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option === 'PENGURUS' ? (
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{option === 'WARGA' ? 'Mode Warga' : 'Mode Pengurus'}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          <Outlet context={{ role, setRole } satisfies AppOutletContext} />
        </main>
      </div>
    </div>
  );
}
