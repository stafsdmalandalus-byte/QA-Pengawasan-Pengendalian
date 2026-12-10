import { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface AuthGateProps {
  logoUrl: string;
  onAuthenticated: (token: string, source: 'env' | 'claimed') => void;
}

interface AuthStatusResponse {
  status: 'success' | 'error';
  data?: {
    configured: boolean;
    source: 'env' | 'claimed' | 'unconfigured';
    authenticated: boolean;
  };
  message?: string;
}

export function AuthGate({ logoUrl, onAuthenticated }: AuthGateProps) {
  const [checking, setChecking] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function checkStatus() {
      try {
        const res = await fetch('/api/auth/status');
        const json = (await res.json()) as AuthStatusResponse;
        if (!cancelled && json.status === 'success' && json.data) {
          setConfigured(json.data.configured);
        }
      } catch {
        if (!cancelled) {
          setError('Tidak dapat terhubung ke server autentikasi.');
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    }
    void checkStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!configured) {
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
      const endpoint = configured ? '/api/auth/login' : '/api/auth/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as {
        status: 'success' | 'error';
        message?: string;
        data?: { token: string; source: 'env' | 'claimed' };
      };

      if (!res.ok || json.status !== 'success' || !json.data?.token) {
        setError(json.message || 'Autentikasi gagal. Periksa kembali password Anda.');
        return;
      }

      setPassword('');
      setConfirmPassword('');
      onAuthenticated(json.data.token, json.data.source);
    } catch {
      setError('Gagal menghubungi server autentikasi. Coba beberapa saat lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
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

        {checking ? (
          <div className="py-8 flex flex-col items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-[#065F46]" />
            <span>Memeriksa status keamanan portal...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
              {configured ? (
                <span>
                  Portal ini memuat data evaluasi dan pengawasan mutu internal. Masukkan password otorisasi untuk melanjutkan.
                </span>
              ) : (
                <span>
                  <strong className="text-slate-800">Pengaturan Awal Keamanan:</strong> Belum ada password yang terdaftar di server. Tetapkan password akses portal sekarang untuk mengunci seluruh data mutu.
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
                {configured ? 'Password Akses' : 'Buat Password Akses Baru'}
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

            {!configured && (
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
                  <span>{configured ? 'Masuk ke Portal Mutu' : 'Simpan Password & Masuk'}</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
