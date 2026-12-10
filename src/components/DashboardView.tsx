import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FolderArchive,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { FORMS_CATALOG } from '../config/formsCatalog';
import { computeIPAAnalysis, QUADRANT_META } from '../services/gasApi';
import {
  AppSettings,
  ArchiveRecord,
  FormCategory,
  IPAAnalysisSummary,
  IPAQuadrant,
  NavView,
  SurveyResponse,
  SurveySyncStatus,
} from '../types/sipm';

interface DashboardViewProps {
  settings: AppSettings;
  surveyData: SurveyResponse[];
  precomputedAnalysis: IPAAnalysisSummary | null;
  rawKeyPreview?: string[];
  rawJsonSnippet?: string;
  isLiveSurveyData: boolean;
  surveySyncStatus: SurveySyncStatus;
  surveySyncError: string | null;
  onRetrySync: () => void;
  archiveRecords: ArchiveRecord[];
  onNavigate: (view: NavView) => void;
}

const CATEGORIES: FormCategory[] = [
  'Akademik & Potensi Santri',
  'Supervisi & Pemantauan',
  'Penilaian Akhir Tahun',
  'Persepsi Pelanggan & Kuadran IPA',
];

export function DashboardView({
  settings,
  surveyData,
  precomputedAnalysis,
  rawKeyPreview = [],
  rawJsonSnippet = '',
  isLiveSurveyData,
  surveySyncStatus,
  surveySyncError,
  onRetrySync,
  archiveRecords,
  onNavigate,
}: DashboardViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | FormCategory>('ALL');

  const ipa = useMemo(
    () => precomputedAnalysis ?? computeIPAAnalysis(surveyData),
    [precomputedAnalysis, surveyData]
  );

  const targetMinSampel = Math.ceil(settings.totalSantriAktif * 0.3);
  const samplePercent =
    settings.totalSantriAktif > 0
      ? (ipa.totalResponden / settings.totalSantriAktif) * 100
      : 0;
  const isSampleSufficient = ipa.totalResponden >= targetMinSampel;

  const filteredForms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FORMS_CATALOG.filter((f) => {
      const matchesCategory = categoryFilter === 'ALL' || f.category === categoryFilter;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        f.code.toLowerCase().includes(q) ||
        f.shortTitle.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter]);

  const groupedForms = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      category: cat,
      items: filteredForms.filter((f) => f.category === cat),
    })).filter((g) => g.items.length > 0);
  }, [filteredForms]);

  const quadrants: IPAQuadrant[] = ['I', 'II', 'III', 'IV'];
  const isLoadingLive = surveySyncStatus === 'loading';
  const hasRealOrDemoData = ipa.totalResponden > 0 && !isLoadingLive;

  return (
    <div className="space-y-6">
      {/* Executive Header Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
        <div className="max-w-3xl">
          <div className="text-xs font-medium text-slate-500">
            <span>PDM Pengawasan &amp; Pengendalian Pesantren</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Rev-01 (Januari 2025)</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Tahun Pelajaran {settings.tahunPelajaranDefault}</span>
          </div>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Sistem Pengawasan &amp; Pengendalian Mutu
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Pusat kendali 16 formulir standar mutu Pesantren Islam Internasional Al-Andalus, pratinjau dokumen resmi A4, ekspor langsung ke Google Docs, dan analisis Kuadran IPA.
          </p>
        </div>
      </div>

      {/* Status Banner when GAS is connected but loading, empty, or error */}
      {surveySyncStatus === 'loading' && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-blue-200 bg-blue-50 text-blue-900 text-xs font-medium">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>Memuat data survei &amp; arsip asli dari Google Apps Script...</span>
        </div>
      )}

      {surveySyncStatus === 'error' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl border border-red-200 bg-red-50 text-red-900 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Gagal memuat data asli dari Google Apps Script: </span>
              <span>{surveySyncError}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRetrySync}
              className="px-3 py-1.5 font-semibold bg-white border border-red-200 hover:bg-red-100 rounded-md cursor-pointer"
            >
              Coba Lagi
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="px-3 py-1.5 font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md cursor-pointer"
            >
              Periksa Pengaturan
            </button>
          </div>
        </div>
      )}

      {surveySyncStatus === 'empty' && (
        <div className="px-4 py-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-950 text-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <div>
                <p className="font-semibold">
                  Backend GAS merespons, tetapi endpoint <code className="font-mono">getSurveyData</code> mengembalikan 0 baris responden.
                </p>
                <p className="mt-0.5 text-amber-800">
                  Pastikan URL Web App GAS yang tersimpan adalah URL deployment terbaru (berakhiran <code className="font-mono">/exec</code> dengan akses <strong>Anyone</strong>) dan sheet <code className="font-mono font-bold">Form Responses 1</code> memiliki baris responden valid.
                </p>
                {rawKeyPreview.length > 0 && (
                  <p className="mt-1 font-mono text-[11px]">
                    Kunci JSON dari GAS: {rawKeyPreview.join(', ')}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onRetrySync}
                className="px-3 py-1.5 font-semibold bg-white border border-amber-300 hover:bg-amber-100 rounded-md cursor-pointer"
              >
                Tarik Ulang
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="px-3 py-1.5 font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-md cursor-pointer"
              >
                Salin Kode GAS Lengkap
              </button>
            </div>
          </div>
          {rawJsonSnippet && (
            <details className="bg-white/85 border border-amber-200 rounded-md p-2.5" open>
              <summary className="cursor-pointer font-semibold text-amber-900">
                Respons JSON Mentah yang Dikirim GAS Anda Saat Ini
              </summary>
              <pre className="mt-2 text-[11px] font-mono overflow-x-auto text-slate-800 whitespace-pre-wrap">
                {rawJsonSnippet}
              </pre>
            </details>
          )}
        </div>
      )}

      {/* 4 KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Indeks Kepuasan Pelanggan (X̄)</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-[#065F46]">
              {isLoadingLive ? '—' : ipa.grandMeanX.toFixed(2)}
            </span>
            <span className="text-xs font-medium text-slate-400">/ 5.00</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Kepentingan (Ȳ):{' '}
            <span className="font-mono font-semibold text-slate-800">
              {isLoadingLive ? '—' : ipa.grandMeanY.toFixed(2)}
            </span>{' '}
            · {isLiveSurveyData ? 'Data Asli Google Sheets' : 'Mode Pratinjau Sampel'}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Kecukupan Sampel PDM (Min. 30%)</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className={`text-3xl font-bold font-mono tabular-nums ${
                !hasRealOrDemoData
                  ? 'text-slate-400'
                  : isSampleSufficient
                    ? 'text-[#065F46]'
                    : 'text-amber-700'
              }`}
            >
              {isLoadingLive ? '—' : `${samplePercent.toFixed(1)}%`}
            </span>
            {hasRealOrDemoData && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-bold ${
                  isSampleSufficient ? 'text-[#065F46]' : 'text-amber-700'
                }`}
              >
                {isSampleSufficient ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Memenuhi
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5" /> Kurang
                  </>
                )}
              </span>
            )}
          </div>
          <div className="mt-2 text-xs text-slate-500 tabular-nums">
            {isLoadingLive
              ? 'Menghitung responden live...'
              : `${ipa.totalResponden} responden / target min. ${targetMinSampel} (30% dari ${settings.totalSantriAktif})`}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Fokus Perbaikan (Kuadran IV)</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-red-700">
              {isLoadingLive ? '—' : ipa.quadrantCounts.IV}
            </span>
            <span className="text-xs font-semibold text-slate-600">dari 16 indikator</span>
          </div>
          <div className="mt-2 text-xs text-slate-500 truncate">
            Kuadran I (Pertahankan):{' '}
            <span className="font-mono font-semibold text-[#065F46]">
              {isLoadingLive ? '—' : `${ipa.quadrantCounts.I} item`}
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Dokumen Mutu Tersimpan</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-[#1E3A8A]">
              {archiveRecords.length}
            </span>
            <span className="text-xs font-medium text-slate-500">riwayat</span>
          </div>
          <div className="mt-2">
            <button
              type="button"
              onClick={() => onNavigate('archive')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
            >
              <FolderArchive className="w-3.5 h-3.5" />
              <span>Buka Arsip &amp; Tautan Docs</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ringkasan Cepat Sebaran Kuadran IPA */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Ringkasan Cepat Pemetaan Kuadran IPA (AIS-FRM-QLA.04.16)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribusi 16 indikator kepuasan pelanggan berdasarkan perbandingan skor kinerja (X) dan kepentingan (Y).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isLiveSurveyData && (
              <button
                type="button"
                onClick={onRetrySync}
                disabled={isLoadingLive}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#065F46] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                {isLoadingLive ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>{isLoadingLive ? 'Menyinkronkan...' : 'Segarkan Data GAS'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('AIS-FRM-QLA.04.16')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] hover:underline shrink-0 cursor-pointer"
            >
              <span>Lihat Grafik &amp; Detail</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          {quadrants.map((q) => {
            const meta = QUADRANT_META[q];
            const items = ipa.byQuadrant[q];
            return (
              <div
                key={q}
                className="p-4 rounded-lg border border-slate-200 bg-slate-50/40 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: meta.color }}>
                      Kuadran {q}
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-slate-900">
                      {isLoadingLive ? '—' : `${items.length} item`}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-800">{meta.shortLabel}</div>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/70 text-[11px] font-mono text-slate-600">
                  Item: {isLoadingLive ? '...' : items.map((it) => `#${it.no}`).join(', ') || 'Tidak ada'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Direktori Pintasan Semua 16 Form */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Direktori 16 Formulir Standar Mutu (AIS-FRM-QLA.04.01 – 04.16)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih formulir untuk mulai mengisi data, melihat pratinjau dokumen resmi A4, atau mengekspor ke Google Docs.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode atau nama form..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>
        </div>

        {/* Category Segmented Filter */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              categoryFilter === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua (16)
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grouped Grid */}
        {groupedForms.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Tidak ada formulir yang cocok dengan pencarian &ldquo;{search}&rdquo;.
          </div>
        ) : (
          <div className="space-y-6">
            {groupedForms.map((group) => (
              <div key={group.category}>
                <div className="flex items-center justify-between mb-3 pb-1.5 border-b border-slate-100">
                  <h3 className="text-xs font-bold text-slate-800 tracking-wide">
                    {group.category}
                  </h3>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {group.items.length} form
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                  {group.items.map((form) => (
                    <button
                      key={form.code}
                      type="button"
                      onClick={() => onNavigate(form.code)}
                      className="group text-left p-4 rounded-lg border border-slate-200 hover:border-[#065F46] hover:bg-emerald-50/20 transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                          <span className="font-mono font-semibold text-[#065F46]">
                            {form.code}
                          </span>
                          <span>
                            Rev {form.revisi} · {form.tanggalTerbit}
                          </span>
                        </div>
                        <div className="mt-1.5 text-sm font-bold text-slate-900 group-hover:text-[#065F46] transition-colors">
                          {form.shortTitle}
                        </div>
                        <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {form.description}
                        </p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#1E3A8A]">
                        <span>Buka Formulir</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
