import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import {
  Database,
  List,
  Moon,
  PlusCircle,
  Receipt,
  SignOut,
  SquaresFour,
  Sun,
  UserCircle,
  X,
} from '@phosphor-icons/react';
import type { ActorRole, AppOutletContext, AuthUser } from '../types/domain';
import { useAuth } from '../lib/authContext';
import { useToast } from '../components/ui/Toast';
import { LivingBackdrop } from '../components/layout/LivingBackdrop';
import {
  SidebarLeavesAccent,
  SortDepotRecycleMark,
  SunburstAccent,
} from '../components/illustrations/EcoIllustrations';

export type { AppOutletContext, AuthUser };

const navItems = [
  { to: '/', label: 'Dashboard', icon: SquaresFour, end: true, pengurusOnly: false },
  { to: '/setoran', label: 'Setoran', icon: Receipt, end: true, pengurusOnly: false },
  { to: '/setoran/baru', label: 'Input Setoran', icon: PlusCircle, end: true, pengurusOnly: false },
  { to: '/master', label: 'Master Data', icon: Database, end: true, pengurusOnly: true },
];

function getHeaderTitle(pathname: string, role: ActorRole): { title: string; showSunburst: boolean } {
  if (pathname === '/') {
    return {
      title: role === 'PENGURUS' ? 'Halo, Pengurus!' : 'Halo, Warga!',
      showSunburst: true,
    };
  }
  if (pathname === '/setoran/baru') {
    return { title: 'Input Setoran', showSunburst: false };
  }
  if (pathname.startsWith('/setoran/')) {
    return { title: 'Detail Setoran', showSunburst: false };
  }
  if (pathname.startsWith('/setoran')) {
    return { title: 'Daftar Setoran', showSunburst: false };
  }
  if (pathname.startsWith('/master')) {
    return { title: 'Master Data', showSunburst: false };
  }
  return { title: 'Sort Depot', showSunburst: false };
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const role: ActorRole = user?.role === 'PENGURUS' ? 'PENGURUS' : 'WARGA';
  const visibleNavItems = navItems.filter((item) => !item.pengurusOnly || role === 'PENGURUS');
  const headerMeta = getHeaderTitle(location.pathname, role);
  const firstName = user?.nama?.split(' ')[0] || (role === 'PENGURUS' ? 'Pengurus' : 'Warga');

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('sort_depot_theme', next ? 'dark' : 'light');
    } catch {
      // ignore storage failure
    }
  }

  async function handleLogout() {
    await logout();
    toast.info('Berhasil keluar', 'Sesi Anda telah diakhiri.');
    navigate('/login', { replace: true });
  }

  return (
    <div className="relative flex min-h-screen text-ink">
      <LivingBackdrop pathname={location.pathname} />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-moss focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Langsung ke konten utama
      </a>

      {/* Persistent Rounded Forest Green Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[232px] shrink-0 flex-col justify-between overflow-hidden rounded-r-[2rem] bg-[#294735] px-4 py-6 text-white shadow-[8px_0_32px_-16px_rgba(20,38,27,0.35)] lg:flex">
        <div className="space-y-8">
          <NavLink
            to="/"
            className="flex items-center gap-3 rounded-2xl px-2 py-1 transition-opacity hover:opacity-90"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
              <SortDepotRecycleMark className="h-8 w-8" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block font-display text-lg font-bold tracking-tight text-white">
                Sort Depot
              </span>
              <span className="block text-[11px] font-medium text-[#CBE5C3]/85">
                Botanical Ledger
              </span>
            </span>
          </NavLink>

          <nav aria-label="Navigasi utama" className="space-y-1.5">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }: { isActive: boolean }) =>
                    `flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#CBE5C3] text-[#1E3829] shadow-sm'
                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }: { isActive: boolean }) => (
                    <>
                      <Icon
                        className="h-4.5 w-4.5 shrink-0"
                        weight={isActive ? 'fill' : 'bold'}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Eco Motto & Leaves */}
        <div className="relative mt-6 overflow-hidden rounded-2xl bg-white/[0.06] pt-4 text-center ring-1 ring-white/10">
          <p className="px-3 text-xs font-medium leading-relaxed text-[#E5F2DF]">
            Kelola sampah untuk bumi yang lebih baik
          </p>
          <SidebarLeavesAccent className="mt-2 w-full" />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-rule/70 bg-canvas/90 px-4 py-3.5 backdrop-blur-sm sm:px-6 lg:border-b-0 lg:bg-transparent lg:px-8 lg:pt-6 lg:pb-2 lg:backdrop-blur-none">
          <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3">
            {/* Mobile Brand + Menu Button */}
            <div className="flex items-center gap-2.5 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
                aria-expanded={mobileMenuOpen}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-rule bg-surface text-ink"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" weight="bold" aria-hidden="true" />
                ) : (
                  <List className="h-5 w-5" weight="bold" aria-hidden="true" />
                )}
              </button>
              <NavLink to="/" className="flex items-center gap-2">
                <SortDepotRecycleMark className="h-8 w-8" />
                <span className="font-display text-base font-bold text-ink">Sort Depot</span>
              </NavLink>
            </div>

            {/* Desktop Greeting / Route Title */}
            <div className="hidden items-center gap-2 lg:flex">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.75rem]">
                {headerMeta.title}
              </h1>
              {headerMeta.showSunburst && (
                <SunburstAccent className="h-6 w-6 shrink-0" />
              )}
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              <span
                className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold sm:inline-flex ${
                  role === 'PENGURUS'
                    ? 'border-moss-border bg-moss-tint text-moss-ink'
                    : 'border-steel-border bg-steel-tint text-steel-ink'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    role === 'PENGURUS' ? 'bg-moss' : 'bg-steel'
                  }`}
                  aria-hidden="true"
                />
                {role === 'PENGURUS' ? 'Pengurus' : 'Warga'}
              </span>

              {user && (
                <div className="hidden items-center gap-2 rounded-full border border-rule bg-surface px-3 py-1.5 text-xs shadow-sm sm:flex">
                  <UserCircle className="h-4 w-4 text-moss" weight="fill" aria-hidden="true" />
                  <span className="max-w-[140px] truncate font-semibold text-ink">
                    {user.nama}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-rule bg-surface text-ink-secondary shadow-sm transition-colors hover:border-moss-border hover:text-ink"
              >
                {dark ? (
                  <Sun className="h-4.5 w-4.5" weight="bold" aria-hidden="true" />
                ) : (
                  <Moon className="h-4.5 w-4.5" weight="bold" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Keluar dari akun"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-rule bg-surface px-3.5 text-xs font-semibold text-ink-secondary shadow-sm transition-colors hover:border-terracotta-border hover:bg-terracotta-tint hover:text-terracotta-ink"
              >
                <SignOut className="h-4 w-4 shrink-0" weight="bold" aria-hidden="true" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div className="sd-drawer-in mt-3 rounded-2xl border border-rule bg-surface p-3 shadow-lg lg:hidden">
              <div className="mb-2 flex items-center justify-between border-b border-rule/70 px-2 pb-2 text-xs">
                <span className="font-semibold text-ink">
                  {user?.nama || firstName}
                </span>
                <span className="rounded-full bg-moss-tint px-2.5 py-0.5 font-semibold text-moss-ink">
                  {role === 'PENGURUS' ? 'Pengurus' : 'Warga'}
                </span>
              </div>
              <div className="space-y-1">
                {visibleNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      className={({ isActive }: { isActive: boolean }) =>
                        `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
                          isActive
                            ? 'bg-moss text-white'
                            : 'text-ink-secondary hover:bg-inset hover:text-ink'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" weight="bold" aria-hidden="true" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          )}
        </header>

        {/* Mobile Route Heading */}
        <div className="px-4 pt-4 sm:px-6 lg:hidden">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
              {headerMeta.title}
            </h1>
            {headerMeta.showSunburst && <SunburstAccent className="h-6 w-6 shrink-0" />}
          </div>
        </div>

        {/* Main Content */}
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1180px] flex-1 px-4 pb-24 pt-3 sm:px-6 lg:px-8 lg:pb-10 lg:pt-3"
        >
          {user && <Outlet context={{ role, user } satisfies AppOutletContext} />}
        </main>
      </div>

      {/* Mobile Bottom Dock */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-2xl border border-rule bg-surface/95 p-1.5 shadow-lg lg:hidden"
      >
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }: { isActive: boolean }) =>
                `flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive ? 'bg-moss text-white' : 'text-ink-muted hover:text-ink'
                }`
              }
            >
              <Icon className="h-4 w-4" weight="bold" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

export default AppLayout;
