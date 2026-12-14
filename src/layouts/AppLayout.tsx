import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import {
  ClipboardText,
  Gauge,
  Moon,
  NotePencil,
  ShieldCheck,
  SignOut,
  Sun,
  User,
  Warehouse,
} from '@phosphor-icons/react';
import { useAuth } from '../lib/authContext';
import { LivingBackdrop } from '../components/layout/LivingBackdrop';
import type { AppOutletContext } from '../types/domain';

const THEME_STORAGE_KEY = 'sort_depot_theme';

interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: ReactNode;
  end?: boolean;
  pengurusOnly?: boolean;
}

const navItems: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard',
    shortLabel: 'Pantau',
    icon: <Gauge className="h-4 w-4 shrink-0" weight="duotone" />,
    end: true,
  },
  {
    to: '/setoran',
    label: 'Daftar Setoran',
    shortLabel: 'Setoran',
    icon: <ClipboardText className="h-4 w-4 shrink-0" weight="duotone" />,
    end: true,
  },
  {
    to: '/setoran/baru',
    label: 'Catat Setoran',
    shortLabel: 'Catat',
    icon: <NotePencil className="h-4 w-4 shrink-0" weight="duotone" />,
  },
  {
    to: '/master',
    label: 'Master & Gudang',
    shortLabel: 'Gudang',
    icon: <Warehouse className="h-4 w-4 shrink-0" weight="duotone" />,
    pengurusOnly: true,
  },
];

function getPageMeta(pathname: string): {
  titleLead: string;
  titleItalic: string;
  subtitle: string;
} {
  if (pathname === '/') {
    return {
      titleLead: 'Pantauan Operasional',
      titleItalic: 'Depot',
      subtitle: 'Antrean verifikasi, level silo gudang, dan distribusi sampah terpilah',
    };
  }
  if (pathname === '/setoran') {
    return {
      titleLead: 'Arsip & Daftar',
      titleItalic: 'Setoran',
      subtitle: 'Pencarian transaksi, filter status, dan tindak lanjut pengajuan warga',
    };
  }
  if (pathname === '/setoran/baru') {
    return {
      titleLead: 'Catat',
      titleItalic: 'Setoran Baru',
      subtitle: 'Formulir timbang sampah terpilah multi-kategori dengan estimasi real-time',
    };
  }
  if (pathname.startsWith('/setoran/') && pathname.endsWith('/edit')) {
    return {
      titleLead: 'Ubah Pengajuan',
      titleItalic: 'Setoran',
      subtitle: 'Perbarui rincian item selama status tiket masih Diajukan',
    };
  }
  if (pathname.startsWith('/setoran/')) {
    return {
      titleLead: 'Rincian',
      titleItalic: 'Tiket Timbang',
      subtitle: 'Rincian item sampah, kendali status, stempel, dan jejak log audit',
    };
  }
  if (pathname === '/master') {
    return {
      titleLead: 'Master &',
      titleItalic: 'Kapasitas Gudang',
      subtitle: 'Kelola bank sampah, katalog tarif poin, data warga, dan pengangkutan',
    };
  }
  return {
    titleLead: 'Sort',
    titleItalic: 'Depot',
    subtitle: 'Sistem Operasional Bank Sampah',
  };
}

function SortDepotMark() {
  return (
    <svg
      viewBox="0 0 32 32"
      width="30"
      height="30"
      fill="none"
      aria-hidden="true"
      className="h-7 w-7 shrink-0"
    >
      <rect x="1" y="1" width="30" height="30" rx="8" className="fill-moss stroke-moss" strokeWidth="2" />
      <rect x="6" y="13" width="5" height="12" rx="1" fill="#FCFBF8" />
      <rect x="13.5" y="8" width="5" height="17" rx="1" fill="#FCFBF8" />
      <rect x="21" y="16" width="5" height="9" rx="1" fill="#F4B064" />
      <path d="M5 10.5H11" stroke="#FCFBF8" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [darkMode, setDarkMode] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseRef = useRef<HTMLButtonElement | null>(null);
  const location = useLocation();

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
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

  const role = user?.role ?? 'WARGA';
  const visibleNav = navItems.filter((item) => !item.pengurusOnly || role === 'PENGURUS');
  const pageMeta = getPageMeta(location.pathname);

  if (!user) return null;

  return (
    <div className="relative flex min-h-screen flex-col bg-canvas text-ink">
      <LivingBackdrop darkMode={darkMode} routeKey={location.pathname} />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-moss focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>

      {/* Floating Fluid Island Top Navigation */}
      <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-rule/80 bg-surface/85 px-2.5 py-1.5 shadow-soft backdrop-blur-xl">
          <div className="flex min-w-0 items-center gap-2.5 pl-1">
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-full pr-2 transition-opacity hover:opacity-90"
            >
              <SortDepotMark />
              <div className="min-w-0 leading-tight">
                <span className="block font-display text-sm font-extrabold tracking-tight text-ink sm:text-base">
                  Sort Depot
                </span>
                <span className="hidden font-mono text-[10px] font-medium text-ink-muted sm:block">
                  Botanical Ledger
                </span>
              </div>
            </Link>

            <nav aria-label="Navigasi utama" className="hidden items-center gap-1 pl-2 lg:flex">
              {visibleNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-flex min-h-[36px] items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] ${
                      isActive
                        ? 'bg-moss text-white'
                        : 'text-ink-secondary hover:bg-inset hover:text-ink'
                    }`
                  }
                >
                  <span aria-hidden="true">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <div className="hidden items-center gap-2 rounded-full border border-rule bg-inset/80 py-1 pl-2.5 pr-1 text-xs sm:inline-flex">
              {role === 'PENGURUS' ? (
                <ShieldCheck className="h-3.5 w-3.5 text-moss-text" weight="bold" aria-hidden="true" />
              ) : (
                <User className="h-3.5 w-3.5 text-steel-text" weight="bold" aria-hidden="true" />
              )}
              <span className="max-w-[130px] truncate font-semibold text-ink">{user.nama}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  role === 'PENGURUS'
                    ? 'bg-moss text-white'
                    : 'bg-steel-tint text-steel-ink'
                }`}
              >
                {role === 'PENGURUS' ? 'Pengurus' : 'Warga'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              aria-label="Keluar dari akun"
              title="Keluar"
              className="hidden min-h-[38px] items-center gap-1.5 rounded-full border border-rule-strong/70 bg-surface px-3 text-xs font-semibold text-ink-secondary transition-colors hover:bg-terracotta-tint hover:text-terracotta-ink sm:inline-flex"
            >
              <SignOut className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
              <span>Keluar</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={darkMode}
              aria-label={darkMode ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
              title={darkMode ? 'Tema terang' : 'Tema gelap'}
              className="inline-flex min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] items-center justify-center rounded-full border border-rule-strong/70 bg-surface text-ink transition-[background-color,transform] duration-150 hover:bg-inset active:scale-[0.96]"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-copper-text" weight="duotone" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-ink-secondary" weight="duotone" aria-hidden="true" />
              )}
            </button>

            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-rule-strong/70 bg-surface text-ink transition-colors hover:bg-inset lg:hidden"
              aria-label="Buka menu navigasi dan peran"
              aria-expanded={mobileMenuOpen}
            >
              <span className="relative flex h-4 w-4 flex-col items-center justify-center" aria-hidden="true">
                <span
                  className={`absolute h-0.5 w-4 rounded-full bg-current transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    mobileMenuOpen ? 'rotate-45' : '-translate-y-1.5'
                  }`}
                />
                <span
                  className={`absolute h-0.5 w-4 rounded-full bg-current transition-opacity duration-150 ${
                    mobileMenuOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                <span
                  className={`absolute h-0.5 w-4 rounded-full bg-current transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                    mobileMenuOpen ? '-rotate-45' : 'translate-y-1.5'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Frosted Overlay Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-start p-3 pt-20 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi dan pengaturan"
        >
          <div
            className="sd-backdrop-in fixed inset-0 bg-ink/50"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
          <div className="sd-drawer-in relative z-10 mx-auto w-full max-w-md rounded-[1.5rem] bg-ink/[0.06] p-1.5 shadow-overlay ring-1 ring-rule-strong/80 dark:bg-white/[0.08]">
            <div className="space-y-5 rounded-[calc(1.5rem-0.375rem)] border border-rule/80 bg-surface p-5">
              <div className="flex items-center justify-between border-b border-dashed border-rule pb-3">
                <span className="font-display text-sm font-bold text-ink">Navigasi &amp; Peran</span>
                <button
                  ref={mobileCloseRef}
                  type="button"
                  onClick={closeMobileMenu}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-rule-strong bg-inset text-xs font-semibold text-ink hover:bg-surface"
                  aria-label="Tutup menu navigasi"
                >
                  Tutup
                </button>
              </div>

              <nav aria-label="Navigasi seluler" className="sd-reveal space-y-1.5">
                {visibleNav.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex min-h-[46px] items-center gap-3 rounded-full px-4 text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-moss text-white'
                          : 'text-ink-secondary hover:bg-inset hover:text-ink'
                      }`
                    }
                  >
                    <span aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>

              <div className="space-y-3 border-t border-dashed border-rule pt-4">
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-rule bg-inset/60 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink">{user.nama}</p>
                    <p className="truncate font-mono text-[11px] text-ink-muted">{user.username}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      role === 'PENGURUS'
                        ? 'bg-moss text-white'
                        : 'bg-steel-tint text-steel-ink'
                    }`}
                  >
                    {role === 'PENGURUS' ? 'Pengurus' : 'Warga'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-pressed={darkMode}
                  className="flex min-h-[44px] w-full items-center justify-between rounded-full border border-rule-strong bg-inset px-4 text-xs font-semibold text-ink hover:bg-surface"
                >
                  <span>{darkMode ? 'Tema Gelap (Foundry)' : 'Tema Terang (Warm Stone)'}</span>
                  {darkMode ? (
                    <Sun className="h-4 w-4 text-copper-text" weight="duotone" aria-hidden="true" />
                  ) : (
                    <Moon className="h-4 w-4 text-ink-secondary" weight="duotone" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={loggingOut}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-terracotta-border bg-terracotta-tint px-4 text-xs font-semibold text-terracotta-ink hover:opacity-90"
                >
                  <SignOut className="h-4 w-4" weight="bold" aria-hidden="true" />
                  <span>Keluar dari Akun</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Open-Canvas Editorial Masthead + Main Content */}
      <main
        id="main-content"
        className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-14 lg:pt-8"
      >
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-dashed border-rule-strong/55 pb-5">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {pageMeta.titleLead}{' '}
              <span className="font-editorial font-normal italic text-moss-text">
                {pageMeta.titleItalic}
              </span>
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
              {pageMeta.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-rule bg-surface/80 px-3.5 py-1.5 text-xs font-semibold text-ink-secondary">
            <span
              className={`h-2 w-2 rounded-full ${
                role === 'PENGURUS' ? 'bg-moss' : 'bg-steel'
              }`}
              aria-hidden="true"
            />
            <span>{role === 'PENGURUS' ? 'Mode Pengurus Bank' : 'Mode Warga Penyetor'}</span>
          </div>
        </div>

        <div key={location.pathname} className="sd-page-enter">
          <Outlet context={{ role, user } satisfies AppOutletContext} />
        </div>
      </main>

      {/* Mobile Floating Pill Bottom Dock */}
      <nav
        aria-label="Navigasi cepat seluler"
        className="fixed inset-x-3 bottom-3 z-30 rounded-2xl border border-rule/80 bg-surface/90 p-1 shadow-overlay backdrop-blur-xl pb-[calc(0.25rem+env(safe-area-inset-bottom))] lg:hidden"
      >
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${visibleNav.length}, minmax(0, 1fr))` }}
        >
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-moss text-white'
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
