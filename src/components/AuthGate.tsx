import { useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { Copy, ExternalLink, Eye, EyeOff, KeyRound, Loader2, Lock, ShieldCheck, UserCheck } from 'lucide-react';
import { auth, FIREBASE_PROJECT_ID, googleProvider } from '../firebase';
import {
  authenticateAdminPasscode,
  authenticatePortal,
  AuthMode,
  AuthSource,
  checkAuthEnvironment,
} from '../services/authClient';
import { BOOTSTRAPPED_ADMIN_EMAIL, checkUserIsAdmin } from '../services/cloudConfigService';
import { UserRole } from '../types/sipm';
import { BrandLogo } from './BrandLogo';

interface AuthGateProps {
  logoUrl: string;
  onAuthenticated: (
    token: string,
    source: AuthSource,
    role: UserRole,
    firebaseUser?: User | null
  ) => void;
}

export function AuthGate({ logoUrl, onAuthenticated }: AuthGateProps) {
  const [roleTab, setRoleTab] = useState<UserRole>('user');
  const [checking, setChecking] = useState(true);
  const [authMode, setAuthMode] = useState<AuthMode>('server');
  const [configured, setConfigured] = useState(true);
  const [adminConfigured, setAdminConfigured] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [adminSubmitting, setAdminSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [nonAdminGoogleUser, setNonAdminGoogleUser] = useState<User | null>(null);
  const [unauthorizedDomain, setUnauthorizedDomain] = useState<string | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const env = await checkAuthEnvironment();
      if (!cancelled) {
        setAuthMode(env.mode);
        setConfigured(env.configured);
        setAdminConfigured(env.adminConfigured);
        setChecking(false);
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (authMode === 'server' && !configured) {
      if (password.length < 6) {
        setError('Password minimal terdiri dari 6 karakter.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Konfirmasi password tidak sama.');
        return;
      }
    } else if (!password) {
      setError('Masukkan password akses terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await authenticatePortal(authMode, configured, password);
      setPassword('');
      setConfirmPassword('');
      onAuthenticated(result.token, result.source, 'user', null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Autentikasi gagal. Periksa kembali password Anda.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminPasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUnauthorizedDomain(null);
    setNonAdminGoogleUser(null);

    if (authMode !== 'server') {
      setError('Mode statis tidak mendukung sandi khusus Admin. Silakan masuk dengan Akun Google Admin.');
      return;
    }

    if (!adminConfigured) {
      if (adminPassword.length < 6) {
        setError('Sandi khusus Admin minimal terdiri dari 6 karakter.');
        return;
      }
      if (adminPassword !== adminConfirmPassword) {
        setError('Konfirmasi sandi khusus Admin tidak sama.');
        return;
      }
    } else if (!adminPassword) {
      setError('Masukkan sandi khusus Admin terlebih dahulu.');
      return;
    }

    setAdminSubmitting(true);
    try {
      const result = await authenticateAdminPasscode(adminConfigured, adminPassword);
      setAdminPassword('');
      setAdminConfirmPassword('');
      setAdminConfigured(true);
      onAuthenticated(result.token, result.source, 'admin', null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal memverifikasi sandi khusus Admin.'
      );
    } finally {
      setAdminSubmitting(false);
    }
  };

  const handleAdminGoogleLogin = async () => {
    setError(null);
    setNonAdminGoogleUser(null);
    setUnauthorizedDomain(null);
    setGoogleSubmitting(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const isAdmin = await checkUserIsAdmin(cred.user);
      if (isAdmin) {
        onAuthenticated(`firebase-${cred.user.uid}`, 'firebase', 'admin', cred.user);
        return;
      }
      setNonAdminGoogleUser(cred.user);
      setError(
        `Akun Google ${cred.user.email || ''} belum terdaftar sebagai Admin. Hubungi Admin utama (${BOOTSTRAPPED_ADMIN_EMAIL}) atau lanjutkan sebagai User.`
      );
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setError('Login Google dibatalkan.');
      } else if (code === 'auth/popup-blocked') {
        setError(
          'Pop-up login Google diblokir oleh browser. Izinkan pop-up untuk situs ini lalu klik tombol masuk lagi.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        const host = window.location.hostname;
        setUnauthorizedDomain(host);
        setError(
          `Domain "${host}" (URL hasil deploy) belum terdaftar di Authorized Domains Firebase Auth.`
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Gagal masuk dengan akun Google. Pastikan popup diizinkan.'
        );
      }
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleCopyDomain = async () => {
    if (!unauthorizedDomain) return;
    try {
      await navigator.clipboard.writeText(unauthorizedDomain);
      setCopiedDomain(true);
      window.setTimeout(() => setCopiedDomain(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleContinueAsGoogleUser = () => {
    if (!nonAdminGoogleUser) return;
    onAuthenticated(`firebase-${nonAdminGoogleUser.uid}`, 'firebase', 'user', nonAdminGoogleUser);
  };

  const handleSwitchGoogleAccount = async () => {
    await signOut(auth).catch(() => {});
    setNonAdminGoogleUser(null);
    setError(null);
    await handleAdminGoogleLogin();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-center p-2 mb-3">
            <BrandLogo src={logoUrl} className="w-12 h-12 object-contain" />
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1E3A8A] bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-md mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Akses Terbatas · Data Mutu Rahasia</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            SIPM-QA Al-Andalus
          </h1>
          <p className="mt-1 text-xs text-slate-500 leading-relaxed">
            Sistem Pengawasan &amp; Pengendalian Mutu
            <br />
            Pesantren Islam Internasional Al-Andalus
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => {
              setRoleTab('user');
              setError(null);
              setUnauthorizedDomain(null);
            }}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              roleTab === 'user'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Masuk sebagai User
          </button>
          <button
            type="button"
            onClick={() => {
              setRoleTab('admin');
              setError(null);
              setUnauthorizedDomain(null);
            }}
            className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              roleTab === 'admin'
                ? 'bg-white text-[#065F46] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Masuk sebagai Admin
          </button>
        </div>

        {checking ? (
          <div className="py-8 flex flex-col items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-[#065F46]" />
            <span>Memeriksa status keamanan portal...</span>
          </div>
        ) : roleTab === 'user' ? (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
              {configured ? (
                <span>
                  Masukkan password portal untuk mengisi formulir mutu &amp; supervisi sesuai akses menu yang ditetapkan Admin.
                </span>
              ) : (
                <span>
                  <strong className="text-slate-800">Pengaturan Awal Keamanan:</strong> Belum ada password yang terdaftar di server. Tetapkan password akses portal sekarang.
                </span>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {configured ? 'Password Portal (User)' : 'Buat Password Akses Baru'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={configured ? 'current-password' : 'new-password'}
                  autoFocus
                  placeholder="Masukkan password..."
                  className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#065F46]/25 focus:border-[#065F46]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authMode === 'server' && !configured && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Konfirmasi Password Baru
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Ulangi password..."
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#065F46]/25 focus:border-[#065F46]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{configured ? 'Masuk sebagai User' : 'Simpan Password & Masuk'}</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200/80 text-xs text-emerald-950 leading-relaxed">
              <strong>Akses Admin:</strong> Admin lain dapat langsung masuk menggunakan{' '}
              <strong>Sandi Khusus Admin</strong> tanpa perlu akun Google/Firebase, atau masuk dengan akun Google utama ({BOOTSTRAPPED_ADMIN_EMAIL}).
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-900 space-y-2.5">
                <p>{error}</p>
                {unauthorizedDomain && (
                  <div className="pt-1 space-y-2 text-[11px] font-normal text-red-950">
                    <div className="flex items-center justify-between gap-2 bg-white/90 px-2.5 py-1.5 rounded border border-red-200">
                      <span className="font-mono break-all">{unauthorizedDomain}</span>
                      <button
                        type="button"
                        onClick={() => void handleCopyDomain()}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold bg-red-100 hover:bg-red-200 text-red-900 rounded shrink-0 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedDomain ? 'Tersalin!' : 'Salin'}</span>
                      </button>
                    </div>
                    <p className="leading-relaxed">
                      <strong>Alternatif tercepat:</strong> Gunakan <strong>Sandi Khusus Admin</strong> di bawah ini (tidak perlu domain Firebase Console).
                    </p>
                    <p className="leading-relaxed">
                      <strong>Atau untuk login Google di URL Deploy ini:</strong> Tambahkan domain di atas ke{' '}
                      <a
                        href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold underline text-[#1E3A8A]"
                      >
                        <span>Firebase Console → Authorized Domains</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      .
                    </p>
                  </div>
                )}
                {nonAdminGoogleUser && (
                  <div className="pt-1 space-y-2">
                    <div className="text-[11px] font-mono bg-white/80 px-2 py-1 rounded border border-red-200 break-all">
                      UID Anda: {nonAdminGoogleUser.uid}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleContinueAsGoogleUser}
                        className="px-3 py-1.5 text-[11px] font-semibold bg-[#065F46] text-white rounded-md cursor-pointer"
                      >
                        Lanjutkan sebagai User
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleSwitchGoogleAccount()}
                        className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-red-300 text-red-900 rounded-md cursor-pointer"
                      >
                        Ganti Akun Google
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {authMode === 'server' && (
              <form onSubmit={handleAdminPasscodeSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {adminConfigured
                      ? 'Sandi Khusus Admin (Tanpa Firebase)'
                      : 'Buat Sandi Khusus Admin Pertama Kali'}
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showAdminPassword ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      autoComplete={adminConfigured ? 'current-password' : 'new-password'}
                      placeholder={
                        adminConfigured
                          ? 'Masukkan sandi khusus Admin...'
                          : 'Tetapkan sandi khusus Admin (min. 6 karakter)...'
                      }
                      className="w-full pl-9 pr-10 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                      aria-label={showAdminPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                    >
                      {showAdminPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {!adminConfigured && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Konfirmasi Sandi Khusus Admin
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showAdminPassword ? 'text' : 'password'}
                        value={adminConfirmPassword}
                        onChange={(e) => setAdminConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                        placeholder="Ulangi sandi khusus Admin..."
                        className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/25 focus:border-[#1E3A8A]"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={adminSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {adminSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memverifikasi Sandi Admin...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {adminConfigured
                          ? 'Masuk Admin dengan Sandi Khusus'
                          : 'Simpan Sandi Admin & Masuk'}
                      </span>
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="relative flex items-center py-0.5">
              <div className="flex-grow border-t border-slate-200" />
              <span className="shrink mx-3 text-[11px] font-medium text-slate-400">
                atau via Google Admin Utama
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <button
              type="button"
              onClick={() => void handleAdminGoogleLogin()}
              disabled={googleSubmitting}
              className="w-full inline-flex items-center justify-center gap-2.5 py-2.5 px-4 text-xs font-semibold text-[#1E3A8A] bg-blue-50 hover:bg-blue-100 border border-blue-200 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {googleSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi Akun Google...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Masuk Admin dengan Akun Google</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
