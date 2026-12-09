import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import {
  ClipboardText,
  Gauge,
  List,
  Moon,
  NotePencil,
  ShieldCheck,
  SidebarSimple,
  Sun,
  User,
  Warehouse,
  X,
} from '@phosphor-icons/react';
import { getActiveRole, ROLE_STORAGE_KEY } from '../lib/api';
import type { ActorRole, AppOutletContext } from '../types/domain';

const THEME_STORAGE_KEY = 'sort_depot_theme';
const SIDEBAR_STORAGE_KEY = 'sort_depot_sidebar_collapsed';

interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  group: 'Operasional' | 'Administrasi';
  icon: ReactNode;
  end?: boolean;
  pengurusOnly?: boolean;
}

const navItems: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard',
    shortLabel: 'Pantau',
    group: 'Operasional',
    icon: <Gauge className="h-5 w-5 shrink-0" weight="duotone" />,
    end: true,
  },
  {
    to: '/setoran',
    label: 'Daftar Setoran',
    shortLabel: 'Setoran',
    group: 'Operasional',
    icon: <ClipboardText className="h-5 w-5 shrink-0" weight="duotone" />,
    end: true,
  },
  {
    to: '/setoran/baru',
    label: 'Catat Setoran',
    shortLabel: 'Catat',
    group: 'Operasional',
    icon: <NotePencil className="h-5 w-5 shrink-0" weight="duotone" />,
  },
  {
    to: '/master',
    label: 'Master & Gudang',
    shortLabel: 'Gudang',
    group: 'Administrasi',
    icon: <Warehouse className="h-5 w-5 shrink-0" weight="duotone" />,
    pengurusOnly: true,
  },
];

const roles: ActorRole[] = ['WARGA', 'PENGURUS'];

function getPageMeta(pathname: string): { title: string; subtitle: string } {
  if (pathname === '/') {
    return {
      title: 'Pantauan Operasional',
      subtitle: 'Antrean verifikasi, kapasitas gudang, dan distribusi sampah',
    };
  }
  if (pathname === '/setoran') {
    return {
      title: 'Daftar Setoran',
      subtitle: 'Pencarian transaksi, filter status, dan tindak lanjut pengajuan',
    };
  }
  if (pathname === '/setoran/baru') {
    return {
      title: 'Catat Setoran Baru',
      subtitle: 'Formulir timbang sampah terpilah multi-kategori',
    };
  }
  if (pathname.startsWith('/setoran/') && pathname.endsWith('/edit')) {
    return {
      title: 'Ubah Pengajuan Setoran',
      subtitle: 'Perbarui rincian item selama status masih Diajukan',
    };
  }
  if (pathname.startsWith('/setoran/')) {
    return {
      title: 'Rincian Tiket Setoran',
      subtitle: 'Item sampah, kendali status, dan jejak log audit',
    };
  }
  if (pathname === '/master') {
    return {
      title: 'Master & Kapasitas Gudang',
      subtitle: 'Bank sampah, katalog tarif, data warga, dan pengangkutan',
    };
  }
  return {
    title: 'Sort Depot',
    subtitle: 'Sistem Operasional Bank Sampah',
  };
}

function SortDepotMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      width="32"
      height="32"
      fill="none"
      aria-hidden="true"
      className="h-8 w-8 shrink-0"
    >
      <rect x="1" y="1" width="30" height="30" rx="6" className="fill-moss stroke-moss" strokeWidth="2" />
      <rect x="6" y="13" width="5" height="12" rx="1" fill="#FCFBF8" />
      <rect x="13.5" y="8" width="5" height="17" rx="1" fill="#FCFBF8" />
      <rect x="21" y="16" width="5" height="9" rx="1" fill="#F4B064" />
      <path d="M5 10.5H11" stroke="#FCFBF8" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export default function AppLayout() {
  const [role, setRoleState] = useState<ActorRole>(getActiveRole);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [darkMode, setDarkMode] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);
  const location = useLocation();

  const setRole = (nextRole: ActorRole) => {
    localStorage.setItem(ROLE_STORAGE_KEY, nextRole);
    setRoleState(nextRole);
  };

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
      } catch {
        // Storage unavailable
      }
      return next;
    });
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Storage unavailable
      }
      return next;
    });
  };

  useEffect(() => {
    localStorage.setItem(ROLE_STORAGE_KEY, role);
  }, [role]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    mobileCloseRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    mobileTriggerRef.current?.focus();
  };

  const visibleNav = navItems.filter((item) => !item.pengurusOnly || role === 'PENGURUS');
  const operationalNav = visibleNav.filter((item) => item.group === 'Operasional');
  const adminNav = visibleNav.filter((item) => item.group === 'Administrasi');
  const pageMeta = getPageMeta(location.pathname);

  const renderNavLink = (item: NavItem, collapsed: boolean) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      title={collapsed ? item.label : undefined}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        `flex min-h-[44px] items-center rounded-md text-sm font-semibold transition-colors duration-150 ${
          collapsed ? 'justify-center px-2' : 'gap-3 px-3'
        } ${
          isActive
            ? 'bg-moss text-white'
            : 'text-ink-secondary hover:bg-inset hover:text-ink'
        }`
      }
    >
      <span aria-hidden="true">{item.icon}</span>
      {!collapsed && <span className="truncate">{item.label}</span>}
    </NavLink>
  );

  const renderSidebarBody = (collapsed: boolean) => (
    <div className="flex h-full flex-col">
      <div
        className={`flex h-16 items-center border-b border-dashed border-rule ${
          collapsed ? 'justify-center px-2' : 'justify-between gap-2 px-4'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <SortDepotMark />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-display text-base font-extrabold leading-tight tracking-tight text-ink">
                Sort Depot
              </p>
              <p className="truncate font-mono text-[11px] font-medium text-ink-muted">
                Buku Kerja Gudang
              </p>
            </div>
          )}
        </div>
      </div>

      <nav
        className={`flex-1 space-y-5 overflow-y-auto py-4 ${collapsed ? 'px-2' : 'px-3'}`}
        aria-label="Navigasi utama"
      >
        <div className="space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-xs font-semibold text-ink-muted">Operasional</p>
          )}
          {operationalNav.map((item) => renderNavLink(item, collapsed))}
        </div>

        {adminNav.length > 0 && (
          <div className="space-y-1 border-t border-dashed border-rule pt-4">
            {!collapsed && (
              <p className="px-3 pb-1 text-xs font-semibold text-ink-muted">Administrasi</p>
            )}
            {adminNav.map((item) => renderNavLink(item, collapsed))}
          </div>
        )}
      </nav>

      <div className={`border-t border-dashed border-rule ${collapsed ? 'p-2' : 'p-3.5'}`}>
        {!collapsed && (
          <div className="mb-2.5 rounded-md border border-rule bg-inset/70 px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                  role === 'PENGURUS'
                    ? 'border-moss-border bg-moss-tint text-moss-ink'
                    : 'border-steel-border bg-steel-tint text-steel-ink'
                }`}
                aria-hidden="true"
              >
                {role === 'PENGURUS' ? (
                  <ShieldCheck className="h-4 w-4" weight="duotone" />
                ) : (
                  <User className="h-4 w-4" weight="duotone" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-ink">
                  {role === 'PENGURUS' ? 'Pengurus Bank Sampah' : 'Warga Penyetor'}
                </p>
                <p className="truncate text-[11px] text-ink-muted">
                  {role === 'PENGURUS' ? 'Verifikasi & kelola gudang' : 'Ajukan & pantau setoran'}
                </p>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={toggleSidebar}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Perluas bilah navigasi' : 'Ringkas bilah navigasi'}
          className={`hidden min-h-[40px] w-full items-center rounded-md border border-rule bg-surface text-xs font-semibold text-ink-secondary transition-colors hover:bg-inset hover:text-ink lg:flex ${
            collapsed ? 'justify-center px-2' : 'justify-between px-3'
          }`}
        >
          {!collapsed && <span>Ringkas Menu</span>}
          <SidebarSimple className="h-4 w-4 shrink-0" weight="regular" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-moss focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      {/* Desktop Collapsible Rail */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:border-r lg:border-rule lg:bg-surface transition-[width] duration-150 ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-64'
        }`}
      >
        {renderSidebarBody(sidebarCollapsed)}
      </aside>

      {/* Mobile Sheet Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi dan pengaturan"
        >
          <div
            className="fixed inset-0 bg-ink/55"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-rule-strong bg-surface shadow-overlay">
            <button
              ref={mobileCloseRef}
              type="button"
              onClick={closeMobileMenu}
              className="absolute right-2.5 top-2.5 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-ink-secondary hover:bg-inset hover:text-ink"
              aria-label="Tutup menu navigasi"
            >
              <X className="h-5 w-5" weight="bold" aria-hidden="true" />
            </button>
            <div className="flex-1 overflow-y-auto">{renderSidebarBody(false)}</div>
            <div className="space-y-3 border-t border-rule bg-inset/50 p-4">
              <div>
                <p className="mb-1.5 text-xs font-semibold text-ink-muted">Ganti Peran Aktif</p>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Pengalih peran">
                  {roles.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setRole(option)}
                      aria-pressed={role === option}
                      className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border px-2 text-xs font-semibold transition-colors ${
                        role === option
                          ? 'border-moss bg-moss text-white'
                          : 'border-rule-strong bg-surface text-ink-secondary hover:bg-inset'
                      }`}
                    >
                      {option === 'WARGA' ? 'Warga' : 'Pengurus'}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-pressed={darkMode}
                className="flex min-h-[44px] w-full items-center justify-between rounded-md border border-rule-strong bg-surface px-3 text-xs font-semibold text-ink hover:bg-inset"
              >
                <span>{darkMode ? 'Tema Gelap (Shift Malam)' : 'Tema Terang (Kertas Timbang)'}</span>
                {darkMode ? (
                  <Sun className="h-4 w-4 text-copper-text" weight="duotone" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-ink-secondary" weight="duotone" aria-hidden="true" />
                )}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div
        className={`flex min-h-screen min-w-0 flex-1 flex-col transition-[padding] duration-150 ${
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-64'
        }`}
      >
        <header className="sticky top-0 z-20 border-b border-rule bg-surface">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={mobileTriggerRef}
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-md border border-rule-strong bg-surface px-3 text-xs font-semibold text-ink hover:bg-inset lg:hidden"
                aria-label="Buka menu navigasi dan peran"
                aria-expanded={mobileMenuOpen}
              >
                <List className="h-4 w-4" weight="bold" aria-hidden="true" />
                <span>Menu</span>
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-base font-extrabold text-ink sm:text-lg">
                  {pageMeta.title}
                </h1>
                <p className="hidden truncate text-xs text-ink-muted sm:block">
                  {pageMeta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div
                className="hidden items-center gap-1 rounded-md border border-rule bg-inset p-1 text-xs font-semibold sm:inline-flex"
                role="group"
                aria-label="Pengalih peran pengguna"
              >
                {roles.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRole(option)}
                    aria-pressed={role === option}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded px-2.5 transition-colors duration-150 ${
                      role === option
                        ? 'bg-moss text-white'
                        : 'text-ink-secondary hover:bg-surface hover:text-ink'
                    }`}
                  >
                    {option === 'PENGURUS' ? (
                      <ShieldCheck className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
                    ) : (
                      <User className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
                    )}
                    <span>{option === 'WARGA' ? 'Warga' : 'Pengurus'}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-pressed={darkMode}
                aria-label={darkMode ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
                title={darkMode ? 'Tema terang' : 'Tema gelap'}
                className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[40px] sm:min-w-[40px] items-center justify-center rounded-md border border-rule-strong bg-surface text-ink transition-colors hover:bg-inset"
              >
                {darkMode ? (
                  <Sun className="h-4 w-4 text-copper-text" weight="duotone" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4 text-ink-secondary" weight="duotone" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-10"
        >
          <Outlet context={{ role, setRole } satisfies AppOutletContext} />
        </main>
      </div>

      {/* Mobile Primary Bottom Navigation */}
      <nav
        aria-label="Navigasi cepat seluler"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${visibleNav.length}, minmax(0, 1fr))` }}
        >
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-moss-tint text-moss-ink'
                    : 'text-ink-secondary hover:bg-inset hover:text-ink'
                }`
              }
            >
              <span aria-hidden="true">{item.icon}</span>
              <span className="truncate">{item.shortLabel}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
