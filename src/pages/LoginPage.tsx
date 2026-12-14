import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import {
  ArrowRight,
  Eye,
  EyeSlash,
  Moon,
  ShieldCheck,
  SignIn,
  Sun,
  User,
  UserPlus,
  WarningCircle,
} from '@phosphor-icons/react';
import { LivingBackdrop } from '../components/layout/LivingBackdrop';
import { Button } from '../components/ui/Button';
import { Card, CardBody } from '../components/ui/Card';
import { FormField, Input, Textarea } from '../components/ui/FormControls';
import { extractApiError } from '../lib/api';
import { useAuth } from '../lib/authContext';

const THEME_STORAGE_KEY = 'sort_depot_theme';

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
      <rect x="1" y="1" width="30" height="30" rx="8" className="fill-moss stroke-moss" strokeWidth="2" />
      <rect x="6" y="13" width="5" height="12" rx="1" fill="#FCFBF8" />
      <rect x="13.5" y="8" width="5" height="17" rx="1" fill="#FCFBF8" />
      <rect x="21" y="16" width="5" height="9" rx="1" fill="#F4B064" />
      <path d="M5 10.5H11" stroke="#FCFBF8" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export default function LoginPage() {
  const { user, loading: authLoading, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [darkMode, setDarkMode] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  // Login fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Register Warga fields
  const [regNama, setRegNama] = useState('');
  const [regTelepon, setRegTelepon] = useState('');
  const [regAlamat, setRegAlamat] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && user) {
      navigate(redirectTo, { replace: true });
    }
  }, [authLoading, user, navigate, redirectTo]);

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

  const handleQuickFill = (demoUser: string, demoPass: string) => {
    setMode('login');
    setUsername(demoUser);
    setPassword(demoPass);
    setErrorMessage(null);
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim() || !password) {
      setErrorMessage('Email/username dan kata sandi wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ username: username.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMessage(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (
      !regNama.trim() ||
      !regTelepon.trim() ||
      !regAlamat.trim() ||
      !regUsername.trim() ||
      !regPassword
    ) {
      setErrorMessage('Seluruh data pendaftaran warga wajib diisi.');
      return;
    }

    if (regPassword.length < 6) {
      setErrorMessage('Kata sandi minimal 6 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        nama: regNama.trim(),
        noTelepon: regTelepon.trim(),
        alamat: regAlamat.trim(),
        username: regUsername.trim(),
        password: regPassword,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMessage(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-canvas text-ink">
      <LivingBackdrop darkMode={darkMode} routeKey="/login" />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <SortDepotMark />
          <div className="leading-tight">
            <span className="block font-display text-base font-extrabold tracking-tight text-ink">
              Sort Depot
            </span>
            <span className="block font-mono text-[10px] font-medium text-ink-muted">
              Botanical Ledger
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-pressed={darkMode}
          aria-label={darkMode ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-rule-strong/70 bg-surface/90 text-ink transition-colors hover:bg-inset"
        >
          {darkMode ? (
            <Sun className="h-4 w-4 text-copper-text" weight="duotone" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-ink-secondary" weight="duotone" aria-hidden="true" />
          )}
        </button>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="sd-reveal grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Editorial Welcome & Role Separation Info */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 rounded-full border border-moss-border bg-moss-tint px-3 py-1 text-xs font-semibold text-moss-ink">
                <ShieldCheck className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
                Akses Terautentikasi Warga &amp; Pengurus
              </p>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
                Timbang Sampah Terpilah,{' '}
                <span className="font-editorial font-normal italic text-moss-text">
                  Tercatat Rapi
                </span>
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                Masuk sesuai peran akun Anda. Warga dapat mengajukan setoran dan memantau saldo
                poin pribadi, sedangkan Pengurus Bank Sampah mengelola verifikasi, master data, dan
                kapasitas gudang.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleQuickFill('pengurus@sortdepot.id', 'pengurus123')}
                className="sd-hover-lift group rounded-2xl border border-rule bg-surface/85 p-4 text-left backdrop-blur-sm transition-colors hover:border-moss"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-moss-tint px-2.5 py-0.5 text-[11px] font-bold text-moss-ink">
                    <ShieldCheck className="h-3 w-3" weight="bold" aria-hidden="true" />
                    Pengurus Bank
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2.5 font-mono text-xs font-semibold text-ink">
                  pengurus@sortdepot.id
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Sandi: <span className="font-mono">pengurus123</span> (Verifikasi &amp; Master)
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('budi@sortdepot.id', 'warga123')}
                className="sd-hover-lift group rounded-2xl border border-rule bg-surface/85 p-4 text-left backdrop-blur-sm transition-colors hover:border-steel"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-steel-tint px-2.5 py-0.5 text-[11px] font-bold text-steel-ink">
                    <User className="h-3 w-3" weight="bold" aria-hidden="true" />
                    Warga Penyetor
                  </span>
                  <ArrowRight
                    className="h-3.5 w-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2.5 font-mono text-xs font-semibold text-ink">
                  budi@sortdepot.id
                </p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Sandi: <span className="font-mono">warga123</span> (Setoran &amp; Poin Pribadi)
                </p>
              </button>
            </div>
          </div>

          {/* Auth Card */}
          <div className="lg:col-span-5">
            <Card>
              <CardBody className="space-y-5 p-5 sm:p-6">
                <div
                  role="tablist"
                  aria-label="Pilihan autentikasi"
                  className="grid grid-cols-2 gap-1 rounded-full border border-rule bg-inset/80 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    onClick={() => {
                      setMode('login');
                      setErrorMessage(null);
                    }}
                    className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors ${
                      mode === 'login'
                        ? 'bg-moss text-white'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    <SignIn className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
                    Masuk
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'register'}
                    onClick={() => {
                      setMode('register');
                      setErrorMessage(null);
                    }}
                    className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors ${
                      mode === 'register'
                        ? 'bg-moss text-white'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    <UserPlus className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
                    Daftar Warga
                  </button>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-terracotta-border bg-terracotta-tint px-3.5 py-2.5 text-xs text-terracotta-ink"
                  >
                    <WarningCircle className="mt-0.5 h-4 w-4 shrink-0" weight="fill" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                {mode === 'login' ? (
                  <form onSubmit={(e) => void handleLoginSubmit(e)} className="space-y-4">
                    <FormField htmlFor="login-username" label="Email atau Username" required>
                      <Input
                        id="login-username"
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="contoh: budi@sortdepot.id"
                      />
                    </FormField>

                    <FormField htmlFor="login-password" label="Kata Sandi" required>
                      <div className="relative">
                        <Input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Masukkan kata sandi"
                          className="pr-11"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                          className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-inset hover:text-ink"
                        >
                          {showPassword ? (
                            <EyeSlash className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </FormField>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={submitting}
                      className="w-full"
                      icon={<SignIn className="h-4 w-4" weight="bold" aria-hidden="true" />}
                    >
                      Masuk ke Sort Depot
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={(e) => void handleRegisterSubmit(e)} className="space-y-3.5">
                    <FormField htmlFor="reg-nama" label="Nama Lengkap" required>
                      <Input
                        id="reg-nama"
                        type="text"
                        value={regNama}
                        onChange={(e) => setRegNama(e.target.value)}
                        placeholder="Contoh: Rina Wijaya"
                      />
                    </FormField>

                    <FormField htmlFor="reg-telepon" label="Nomor Telepon" required>
                      <Input
                        id="reg-telepon"
                        type="tel"
                        value={regTelepon}
                        onChange={(e) => setRegTelepon(e.target.value)}
                        placeholder="Contoh: 081234567890"
                      />
                    </FormField>

                    <FormField htmlFor="reg-alamat" label="Alamat" required>
                      <Textarea
                        id="reg-alamat"
                        rows={2}
                        value={regAlamat}
                        onChange={(e) => setRegAlamat(e.target.value)}
                        placeholder="Alamat penjemputan / domisili"
                      />
                    </FormField>

                    <FormField htmlFor="reg-username" label="Email atau Username" required>
                      <Input
                        id="reg-username"
                        type="text"
                        autoComplete="username"
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="contoh: rina@warga.id"
                      />
                    </FormField>

                    <FormField
                      htmlFor="reg-password"
                      label="Kata Sandi"
                      hint="Minimal 6 karakter"
                      required
                    >
                      <Input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Buat kata sandi"
                      />
                    </FormField>

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      loading={submitting}
                      className="w-full"
                      icon={<UserPlus className="h-4 w-4" weight="bold" aria-hidden="true" />}
                    >
                      Daftar Akun Warga
                    </Button>
                  </form>
                )}
              </CardBody>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
