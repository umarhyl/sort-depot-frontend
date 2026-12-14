import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  EnvelopeSimple,
  Eye,
  EyeSlash,
  LockSimple,
  MapPin,
  Moon,
  Phone,
  SignIn,
  Sun,
  User,
  UserPlus,
  WarningCircle,
} from '@phosphor-icons/react';
import { useAuth } from '../lib/authContext';
import { extractApiError } from '../lib/api';
import { useToast } from '../components/ui/Toast';
import loginBrandLogo from '../assets/figma/login-brand-logo.svg';
import loginTwinLeaf from '../assets/figma/login-twin-leaf.svg';
import loginSunburst from '../assets/figma/login-sunburst.svg';
import loginHeroScene from '../assets/figma/login-hero-scene.svg';
import loginHeroSceneDark from '../assets/figma/login-hero-scene-dark.svg';
import loginHeroMobile from '../assets/figma/login-hero-mobile.svg';
import loginHeroMobileDark from '../assets/figma/login-hero-mobile-dark.svg';
import loginCornerLeaves from '../assets/figma/login-corner-leaves.svg';
import loginCornerLeavesDark from '../assets/figma/login-corner-leaves-dark.svg';

type AuthTab = 'login' | 'register';

interface RedirectState {
  from?: string;
}

const inputClasses =
  'min-h-[46px] w-full rounded-xl border border-[#D5D2C3] bg-[#F8F7EF] px-3.5 py-2 text-sm text-[#1F3E2B] placeholder:text-[#5B6760] transition-colors duration-150 hover:border-[#A8B2A4] focus:border-[#396145] focus:bg-white focus:outline-none dark:border-rule dark:bg-inset dark:text-ink dark:placeholder:text-ink-muted dark:hover:border-rule-strong dark:focus:border-moss-text dark:focus:bg-[#1A2A22]';

export function LoginPage() {
  const { user, login, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as RedirectState | null)?.from || '/';

  const [tab, setTab] = useState<AuthTab>('login');
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [regNama, setRegNama] = useState('');
  const [regTelepon, setRegTelepon] = useState('');
  const [regAlamat, setRegAlamat] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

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

  function handleTabChange(nextTab: AuthTab) {
    setTab(nextTab);
    setErrorMsg(null);
  }

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!username.trim() || !password) {
      setErrorMsg('Email atau username dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login({
        username: username.trim(),
        password,
      });
      toast.success(
        `Selamat datang, ${loggedUser.nama}`,
        loggedUser.role === 'PENGURUS'
          ? 'Masuk sebagai Pengurus Bank Sampah.'
          : 'Masuk sebagai Warga Penyetor.'
      );
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegisterSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!regNama.trim() || !regTelepon.trim() || !regUsername.trim() || !regPassword) {
      setErrorMsg('Nama lengkap, telepon, email/username, dan kata sandi wajib diisi.');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const registered = await register({
        nama: regNama.trim(),
        noTelepon: regTelepon.trim(),
        alamat: regAlamat.trim() || '-',
        username: regUsername.trim(),
        password: regPassword,
      });
      toast.success(
        'Pendaftaran berhasil',
        `Akun warga untuk ${registered.nama} siap digunakan.`
      );
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#F8F7EF] text-[#1F3E2B] dark:bg-canvas dark:text-ink">
      {/* Desktop Full-Bleed Figma Botanical Vector Scene (Zero-Lag Native SVG Images) */}
      <img
        src={loginHeroScene}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 z-0 hidden h-auto max-h-[78vh] w-[57.6vw] max-w-[880px] select-none object-contain object-left-bottom dark:hidden lg:block"
      />
      <img
        src={loginHeroSceneDark}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 z-0 hidden h-auto max-h-[78vh] w-[57.6vw] max-w-[880px] select-none object-contain object-left-bottom brightness-[0.9] contrast-[1.03] dark:lg:block"
      />
      <img
        src={loginCornerLeaves}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 z-0 hidden h-[58vh] max-h-[580px] w-auto select-none object-contain object-right-bottom dark:hidden lg:block"
      />
      <img
        src={loginCornerLeavesDark}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 z-0 hidden h-[28vh] max-h-[260px] w-auto select-none object-contain object-right-bottom opacity-90 dark:lg:block"
      />

      {/* Top Navigation Bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 pt-5 sm:px-10 lg:px-16 lg:pt-7">
        <div className="flex items-center gap-3">
          <img
            src={loginBrandLogo}
            alt=""
            aria-hidden="true"
            className="h-10 w-10 shrink-0 select-none sm:h-11 sm:w-11"
          />
          <div className="leading-tight">
            <span className="block font-display text-lg font-extrabold tracking-tight text-[#1B3024] dark:text-ink sm:text-[1.18rem]">
              Sort Depot
            </span>
            <span className="block text-[11px] font-medium tracking-wide text-[#4B4E4D] dark:text-ink-muted">
              Botanical Ledger
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={dark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#1B3024] transition-colors hover:bg-[#396145]/10 dark:text-ink dark:hover:bg-white/10"
        >
          {dark ? (
            <Sun className="h-5 w-5" weight="regular" aria-hidden="true" />
          ) : (
            <Moon className="h-5 w-5" weight="regular" aria-hidden="true" />
          )}
        </button>
      </header>

      {/* Main Split Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-start px-5 pb-10 pt-6 sm:px-10 lg:items-center lg:px-14 lg:py-6">
        <div className="grid w-full items-start gap-8 lg:grid-cols-[56.5%_43.5%] lg:items-center lg:gap-0">
          {/* Left Hero Copy (Positioned Above Earth Mascot & Depot Scene) */}
          <section className="sd-page-enter lg:self-start lg:pl-8 lg:pt-8 xl:pl-14 xl:pt-10">
            <h1 className="max-w-[560px]">
              <span className="inline-flex flex-wrap items-start font-display text-[2.2rem] font-extrabold leading-[1.08] tracking-tight text-[#1F3E2B] dark:text-ink sm:text-[2.85rem] xl:text-[3.35rem]">
                Selamat Datang di
                <img
                  src={loginSunburst}
                  alt=""
                  aria-hidden="true"
                  className="ml-1.5 -mt-2 inline-block h-8 w-8 select-none sm:h-10 sm:w-10"
                />
              </span>
              <span className="mt-0.5 block font-serifHero text-[2.5rem] font-bold italic leading-[1.06] tracking-tight text-[#1F3E2B] dark:text-moss-text sm:text-[3.2rem] xl:text-[3.7rem]">
                Sort Depot!
              </span>
            </h1>

            <p className="mt-4 max-w-[440px] text-sm leading-relaxed text-[#4B4E4D] dark:text-ink-secondary sm:text-[15.5px]">
              Kelola bank sampah dengan lebih mudah, transparan, dan berdampak untuk lingkungan
            </p>

            {/* Mobile/Tablet In-Flow Figma Illustration */}
            <div className="mt-5 overflow-hidden rounded-2xl lg:hidden">
              <img
                src={loginHeroMobile}
                alt="Ilustrasi maskot Bumi dan rumah bank sampah Sort Depot"
                className="mx-auto w-full max-w-[420px] select-none dark:hidden"
              />
              <img
                src={loginHeroMobileDark}
                alt="Ilustrasi maskot Bumi dan rumah bank sampah Sort Depot"
                className="mx-auto hidden w-full max-w-[420px] select-none brightness-[0.9] contrast-[1.03] dark:block"
              />
            </div>
          </section>

          {/* Right Floating Login Card */}
          <section className="sd-page-enter w-full lg:justify-self-start">
            <div className="mx-auto w-full max-w-[496px] rounded-[2rem] border border-[#ECE9D9] bg-[#F8F7EF] px-6 py-7 shadow-[0_14px_38px_-24px_rgba(31,62,43,0.16)] dark:border-rule dark:bg-surface dark:shadow-[0_24px_56px_-24px_rgba(0,0,0,0.65)] sm:px-9 sm:py-9 lg:mx-0">
              {/* Card Brand Header */}
              <div className="mb-5 flex flex-col items-center text-center">
                <img
                  src={loginTwinLeaf}
                  alt=""
                  aria-hidden="true"
                  className="mb-2 h-11 w-auto select-none sm:h-12"
                />
                <h2 className="font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-[#1F3E2B] dark:text-ink">
                  Sort Depot
                </h2>
                <p className="mt-1 text-xs font-medium text-[#5A675D] dark:text-ink-muted">
                  Green Today, Better Tomorrow
                </p>
              </div>

              {/* Segmented Pill Switcher */}
              <div
                role="tablist"
                aria-label="Pilih mode autentikasi"
                className="mb-6 grid grid-cols-2 gap-1 rounded-full border border-[#ECE9D9] bg-[#F3F3EC] p-1 dark:border-rule dark:bg-inset"
              >
                <button
                  id="tab-login"
                  type="button"
                  role="tab"
                  aria-controls="panel-login"
                  aria-selected={tab === 'login'}
                  onClick={() => handleTabChange('login')}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${
                    tab === 'login'
                      ? 'bg-[#396145] text-white shadow-sm dark:bg-moss'
                      : 'text-[#1F3E2B] hover:bg-[#396145]/5 dark:text-ink-secondary dark:hover:text-ink'
                  }`}
                >
                  <SignIn className="h-4 w-4 shrink-0" weight="bold" aria-hidden="true" />
                  <span>Masuk</span>
                </button>
                <button
                  id="tab-register"
                  type="button"
                  role="tab"
                  aria-controls="panel-register"
                  aria-selected={tab === 'register'}
                  onClick={() => handleTabChange('register')}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${
                    tab === 'register'
                      ? 'bg-[#396145] text-white shadow-sm dark:bg-moss'
                      : 'text-[#1F3E2B] hover:bg-[#396145]/5 dark:text-ink-secondary dark:hover:text-ink'
                  }`}
                >
                  <UserPlus className="h-4 w-4 shrink-0" weight="bold" aria-hidden="true" />
                  <span>Daftar Warga</span>
                </button>
              </div>

              {errorMsg && (
                <div
                  id="auth-error"
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 rounded-xl border border-terracotta-border bg-terracotta-tint px-3.5 py-2.5 text-xs text-terracotta-ink"
                >
                  <WarningCircle className="mt-0.5 h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {tab === 'login' ? (
                <div id="panel-login" role="tabpanel" aria-labelledby="tab-login">
                <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-username"
                      className="block text-[13px] font-bold text-[#1F3E2B] dark:text-ink"
                    >
                      Email atau Username
                    </label>
                    <div className="relative">
                      <EnvelopeSimple
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#4B5850] dark:text-ink-muted"
                        weight="regular"
                        aria-hidden="true"
                      />
                      <input
                        id="login-username"
                        name="username"
                        type="text"
                        autoComplete="username"
                        placeholder="contoh: budi@sortdepot.id"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        aria-invalid={Boolean(errorMsg)}
                        aria-describedby={errorMsg ? 'auth-error' : undefined}
                        className={`${inputClasses} pl-10`}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-[13px] font-bold text-[#1F3E2B] dark:text-ink"
                    >
                      Kata Sandi
                    </label>
                    <div className="relative">
                      <LockSimple
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#4B5850] dark:text-ink-muted"
                        weight="regular"
                        aria-hidden="true"
                      />
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Masukkan kata sandi"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        aria-invalid={Boolean(errorMsg)}
                        aria-describedby={errorMsg ? 'auth-error' : undefined}
                        className={`${inputClasses} pl-10 pr-12`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                        className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-[#4B5850] transition-colors hover:bg-[#396145]/10 hover:text-[#1F3E2B] dark:text-ink-muted dark:hover:bg-inset dark:hover:text-ink"
                      >
                        {showPassword ? (
                          <Eye className="h-4.5 w-4.5" aria-hidden="true" />
                        ) : (
                          <EyeSlash className="h-4.5 w-4.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#396145] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2E4F38] active:scale-[0.99] disabled:opacity-60 dark:bg-moss dark:hover:bg-moss-hover"
                  >
                    <SignIn className="h-4.5 w-4.5 shrink-0" weight="bold" aria-hidden="true" />
                    <span>{submitting ? 'Memproses...' : 'Masuk ke Sort Depot'}</span>
                  </button>
                </form>
                </div>
              ) : (
                <div id="panel-register" role="tabpanel" aria-labelledby="tab-register">
                <form onSubmit={handleRegisterSubmit} className="space-y-3.5" noValidate>
                  <div className="space-y-1">
                    <label
                      htmlFor="reg-nama"
                      className="block text-[13px] font-bold text-[#1F3E2B] dark:text-ink"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      id="reg-nama"
                      type="text"
                      placeholder="Contoh: Siti Aminah"
                      value={regNama}
                      onChange={(e) => setRegNama(e.target.value)}
                      className={inputClasses}
                      required
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label
                        htmlFor="reg-telepon"
                        className="block text-[13px] font-bold text-[#1F3E2B] dark:text-ink"
                      >
                        Nomor Telepon
                      </label>
                      <div className="relative">
                        <Phone
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5850] dark:text-ink-muted"
                          aria-hidden="true"
                        />
                        <input
                          id="reg-telepon"
                          type="tel"
                          placeholder="081234567890"
                          value={regTelepon}
                          onChange={(e) => setRegTelepon(e.target.value)}
                          aria-invalid={Boolean(errorMsg)}
                          aria-describedby={errorMsg ? 'auth-error' : undefined}
                          className={`${inputClasses} pl-9`}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="reg-alamat"
                        className="block text-[13px] font-bold text-[#1F3E2B] dark:text-ink"
                      >
                        Alamat
                      </label>
                      <div className="relative">
                        <MapPin
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5850] dark:text-ink-muted"
                          aria-hidden="true"
                        />
                        <input
                          id="reg-alamat"
                          type="text"
                          placeholder="RT/RW atau Jalan"
                          value={regAlamat}
                          onChange={(e) => setRegAlamat(e.target.value)}
                          className={`${inputClasses} pl-9`}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="reg-username"
                      className="block text-[13px] font-bold text-[#1F3E2B] dark:text-ink"
                    >
                      Email atau Username
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5850] dark:text-ink-muted"
                        aria-hidden="true"
                      />
                      <input
                        id="reg-username"
                        type="text"
                        autoComplete="username"
                        placeholder="siti@sortdepot.id"
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        aria-invalid={Boolean(errorMsg)}
                        aria-describedby={errorMsg ? 'auth-error' : undefined}
                        className={`${inputClasses} pl-10`}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="reg-password"
                      className="block text-[13px] font-bold text-[#1F3E2B] dark:text-ink"
                    >
                      Kata Sandi
                    </label>
                    <div className="relative">
                      <LockSimple
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5850] dark:text-ink-muted"
                        aria-hidden="true"
                      />
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Minimal 6 karakter"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        aria-invalid={Boolean(errorMsg)}
                        aria-describedby={errorMsg ? 'auth-error' : undefined}
                        className={`${inputClasses} pl-10 pr-12`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                        className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-[#4B5850] hover:bg-[#396145]/10 dark:text-ink-muted dark:hover:bg-inset"
                      >
                        {showPassword ? (
                          <Eye className="h-4.5 w-4.5" aria-hidden="true" />
                        ) : (
                          <EyeSlash className="h-4.5 w-4.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#396145] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#2E4F38] active:scale-[0.99] disabled:opacity-60 dark:bg-moss dark:hover:bg-moss-hover"
                  >
                    <UserPlus className="h-4.5 w-4.5 shrink-0" weight="bold" aria-hidden="true" />
                    <span>{submitting ? 'Memproses...' : 'Daftar sebagai Warga'}</span>
                  </button>
                </form>
                </div>
              )}

              {/* Divider + Outlined Secondary Action (Matches Figma Card Silhouette) */}
              <div className="my-5 flex items-center gap-3 text-xs font-medium text-[#707B73] dark:text-ink-muted">
                <span className="h-px flex-1 bg-[#ECE9D9] dark:bg-rule" />
                <span>atau</span>
                <span className="h-px flex-1 bg-[#ECE9D9] dark:bg-rule" />
              </div>

              <button
                type="button"
                onClick={() => handleTabChange(tab === 'login' ? 'register' : 'login')}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#91A98F] bg-[#F8F7EF] px-5 text-sm font-semibold text-[#1F3E2B] transition-colors hover:bg-[#396145]/[0.06] dark:border-moss-border dark:bg-transparent dark:text-ink dark:hover:bg-moss-tint/60"
              >
                {tab === 'login' ? (
                  <>
                    <UserPlus
                      className="h-4.5 w-4.5 shrink-0 text-[#396145] dark:text-moss-text"
                      weight="regular"
                      aria-hidden="true"
                    />
                    <span>Daftar Akun Warga Baru</span>
                  </>
                ) : (
                  <>
                    <SignIn
                      className="h-4.5 w-4.5 shrink-0 text-[#396145] dark:text-moss-text"
                      weight="regular"
                      aria-hidden="true"
                    />
                    <span>Sudah punya akun? Masuk</span>
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
