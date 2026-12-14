import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import {
  ClipboardText,
  Cube,
  House,
  List,
  Moon,
  NotePencil,
  ShieldCheck,
  SignOut,
  Sun,
  User,
  UserCircle,
  X,
} from '@phosphor-icons/react';
import type { ActorRole, AppOutletContext, AuthUser } from '../types/domain';
import { useAuth } from '../lib/authContext';
import { useToast } from '../components/ui/Toast';
import { LivingBackdrop } from '../components/layout/LivingBackdrop';
import loginBrandLogo from '../assets/figma/login-brand-logo.svg';
import sidebarBrandLogo from '../assets/figma/sidebar-brand-logo.svg';
import sidebarBotanicalBottom from '../assets/figma/sidebar-botanical-bottom.svg';
import sidebarSprout from '../assets/figma/sidebar-sprout.svg';

export type { AppOutletContext, AuthUser };

const navItems = [
  { to: '/', label: 'Dashboard', icon: House, end: true, pengurusOnly: false },
  { to: '/setoran', label: 'Daftar Setoran', icon: ClipboardText, end: true, pengurusOnly: false },
  { to: '/setoran/baru', label: 'Catat Setoran', icon: NotePencil, end: true, pengurusOnly: false },
  { to: '/master', label: 'Master & Gudang', icon: Cube, end: true, pengurusOnly: true },
];

function getHeaderTitle(pathname: string, role: ActorRole): string {
  if (pathname === '/') {
    return role === 'PENGURUS' ? 'Halo, Pengurus!' : 'Halo, Warga!';
  }
  if (pathname === '/setoran/baru') {
    return 'Input Setoran';
  }
  if (pathname.startsWith('/setoran/')) {
    return 'Detail Setoran';
  }
  if (pathname.startsWith('/setoran')) {
    return 'Daftar Setoran';
  }
  if (pathname.startsWith('/master')) {
    return 'Master Data';
  }
  return 'Sort Depot';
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
  const headerTitle = getHeaderTitle(location.pathname, role);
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
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-moss px-4 py-2 text-sm font-semibold text-white"
      >
        Langsung ke konten utama
      </a>

      {/* Floating Rounded Forest Green Desktop Sidebar */}
      <aside className="sticky top-3 my-3 ml-3 hidden h-[calc(100vh-1.5rem)] w-[228px] shrink-0 flex-col justify-between overflow-hidden rounded-tl-[56px] rounded-tr-[26px] rounded-bl-[44px] rounded-br-[26px] bg-[#2E4B32] text-white shadow-[0_16px_36px_-18px_rgba(20,38,27,0.45)] dark:border dark:border-rule dark:bg-[#132019] lg:flex">
        <div>
          <NavLink
            to="/"
            className="flex flex-col items-center px-5 pt-7 text-center transition-opacity hover:opacity-90"
          >
            <img
              src={sidebarBrandLogo}
              alt=""
              aria-hidden="true"
              className="h-[66px] w-auto object-contain"
            />
            <span className="mt-1.5 font-display text-[22px] font-extrabold leading-[1.08] tracking-tight text-white">
              Sort
              <br />
              Depot
            </span>
          </NavLink>

          <nav aria-label="Navigasi utama" className="mt-7 space-y-1.5 px-3.5">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }: { isActive: boolean }) =>
                    `flex min-h-[44px] items-center gap-3 rounded-full px-4 py-2.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-[#DCEACD] font-bold text-[#1D3523] shadow-[0_2px_10px_rgba(0,0,0,0.08)]'
                        : 'font-normal text-[#EAF2E7] hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {({ isActive }: { isActive: boolean }) => (
                    <>
                      <Icon
                        className="h-4.5 w-4.5 shrink-0"
                        weight={isActive ? 'fill' : 'regular'}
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

        {/* Bottom Botanical Illustration & Tagline */}
        <div className="relative mt-auto flex min-h-[210px] flex-col justify-end px-5 pb-7 pt-24">
          <img
            src={sidebarBotanicalBottom}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-auto w-full select-none object-cover object-bottom"
          />
          <p className="relative z-10 text-center text-[13px] italic leading-[1.5] text-[#EEF6EB]">
            Kelola sampah,
            <br />
            untuk bumi yang
            <br />
            <span className="inline-flex items-center justify-center gap-1 align-middle">
              <span>lebih baik</span>
              <img
                src={sidebarSprout}
                alt=""
                aria-hidden="true"
                className="inline-block h-4 w-4 object-contain"
              />
            </span>
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar: sticky on mobile with solid canvas bg, static on desktop so scrolled content is never obscured */}
        <header className="sticky top-0 z-20 border-b border-rule bg-canvas px-4 py-3.5 sm:px-6 lg:static lg:border-b-0 lg:bg-transparent lg:px-8 lg:pb-2 lg:pt-6">
          <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3">
            {/* Mobile Brand + Menu Button */}
            <div className="flex items-center gap-2.5 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
                aria-expanded={mobileMenuOpen}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-rule bg-surface text-ink"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" weight="bold" aria-hidden="true" />
                ) : (
                  <List className="h-5 w-5" weight="bold" aria-hidden="true" />
                )}
              </button>
              <NavLink to="/" className="flex items-center gap-2">
                <img src={loginBrandLogo} alt="" aria-hidden="true" className="h-8 w-8 rounded-lg" />
                <span className="font-display text-base font-bold text-ink">Sort Depot</span>
              </NavLink>
            </div>

            {/* Desktop Greeting / Route Title (Single H1 for the entire page) */}
            <div className="hidden items-center lg:flex">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.75rem]">
                {headerTitle}
              </h1>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {user && (
                <div className="hidden items-center gap-2.5 border-r border-rule pr-3 sm:flex">
                  <UserCircle className="h-5 w-5 shrink-0 text-moss dark:text-moss-text" weight="fill" aria-hidden="true" />
                  <div className="flex flex-col leading-tight">
                    <span className="max-w-[160px] truncate text-xs font-semibold text-ink">
                      {user.nama}
                    </span>
                    <span className="text-[11px] text-ink-muted">
                      {role === 'PENGURUS' ? 'Pengurus' : 'Warga'}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-secondary transition-colors hover:bg-inset hover:text-ink"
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
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rule bg-surface px-3 text-xs font-semibold text-ink-secondary transition-colors hover:border-terracotta-border hover:text-terracotta-text"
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
                <span className="inline-flex items-center gap-1 font-semibold text-moss-text">
                  {role === 'PENGURUS' ? (
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
                  ) : (
                    <User className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
                  )}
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
                        `flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold ${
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

        {/* Mobile Route Heading (p-element so DOM keeps a single H1) */}
        <div className="px-4 pt-4 sm:px-6 lg:hidden">
          <p className="font-display text-2xl font-extrabold tracking-tight text-ink">
            {headerTitle}
          </p>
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
        className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-2xl border border-rule bg-surface p-1.5 shadow-lg lg:hidden"
      >
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }: { isActive: boolean }) =>
                `flex min-h-[44px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${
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
