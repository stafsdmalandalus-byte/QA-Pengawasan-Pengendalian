import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FolderArchive,
  GraduationCap,
  LayoutDashboard,
  Lock,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { ArchiveView } from './components/ArchiveView';
import { AuthGate } from './components/AuthGate';
import { BrandLogo } from './components/BrandLogo';
import { DashboardView } from './components/DashboardView';
import { ChecklistSupervisionForm } from './components/forms/ChecklistSupervisionForm';
import { Form0401 } from './components/forms/Form0401';
import { Form0402 } from './components/forms/Form0402';
import { Form0404 } from './components/forms/Form0404';
import { Form0405 } from './components/forms/Form0405';
import { Form0406 } from './components/forms/Form0406';
import { Form0412 } from './components/forms/Form0412';
import { Form0413 } from './components/forms/Form0413';
import { Form0414 } from './components/forms/Form0414';
import { Form0415 } from './components/forms/Form0415';
import { Form0416 } from './components/forms/Form0416';
import { SettingsView } from './components/SettingsView';
import { CHECKLIST_FORM_CONFIGS, FORM_BY_CODE, FORMS_CATALOG } from './config/formsCatalog';
import { SAMPLE_SURVEY_RESPONSES } from './data/sampleData';
import { AuthSource } from './services/authClient';
import {
  fetchLiveSubmissions,
  fetchLiveSurveyData,
  loadLocalArchive,
  loadLocalSurveyResponses,
  loadSettings,
  saveSettings,
} from './services/gasApi';
import {
  AppSettings,
  ArchiveRecord,
  FormCategory,
  FormCode,
  IPAAnalysisSummary,
  NavView,
  SurveyFeedbackEntry,
  SurveyResponse,
  SurveySyncStatus,
} from './types/sipm';

const SIDEBAR_GROUPS: {
  category: FormCategory;
  subtitle?: string;
  icon: typeof BookOpen;
}[] = [
  { category: 'Akademik & Potensi Santri', icon: BookOpen },
  { category: 'Supervisi & Pemantauan', icon: ClipboardCheck },
  { category: 'Penilaian Akhir Tahun', subtitle: 'Rev A/1 · Juli 2025', icon: GraduationCap },
  { category: 'Persepsi Pelanggan & Kuadran IPA', icon: BarChart3 },
];

export default function App() {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authSource, setAuthSource] = useState<AuthSource>('claimed');

  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [localArchive, setLocalArchive] = useState<ArchiveRecord[]>(() => loadLocalArchive());
  const [cloudArchive, setCloudArchive] = useState<ArchiveRecord[]>([]);

  const hasInitialGas = settings.gasUrl.trim().length > 0;

  const [surveyData, setSurveyData] = useState<SurveyResponse[]>([]);
  const [precomputedAnalysis, setPrecomputedAnalysis] = useState<IPAAnalysisSummary | null>(null);
  const [precomputedFeedback, setPrecomputedFeedback] = useState<SurveyFeedbackEntry[]>([]);
  const [rawKeyPreview, setRawKeyPreview] = useState<string[]>([]);
  const [rawJsonSnippet, setRawJsonSnippet] = useState<string>('');
  const [isLiveSurveyData, setIsLiveSurveyData] = useState<boolean>(hasInitialGas);
  const [surveySyncStatus, setSurveySyncStatus] = useState<SurveySyncStatus>(
    hasInitialGas ? 'loading' : 'demo'
  );
  const [surveySyncError, setSurveySyncError] = useState<string | null>(null);

  const syncLiveFromGas = useCallback(async (targetGasUrl: string) => {
    const cleanUrl = targetGasUrl.trim();
    if (!cleanUrl) {
      const localExtra = loadLocalSurveyResponses();
      setSurveyData([...localExtra, ...SAMPLE_SURVEY_RESPONSES]);
      setPrecomputedAnalysis(null);
      setPrecomputedFeedback([]);
      setRawKeyPreview([]);
      setRawJsonSnippet('');
      setCloudArchive([]);
      setIsLiveSurveyData(false);
      setSurveySyncStatus('demo');
      setSurveySyncError(null);
      return;
    }

    setIsLiveSurveyData(true);
    setSurveySyncStatus('loading');
    setSurveySyncError(null);

    const [surveyRes, submissionsRes] = await Promise.allSettled([
      fetchLiveSurveyData(cleanUrl, 'ALL'),
      fetchLiveSubmissions(cleanUrl),
    ]);

    if (submissionsRes.status === 'fulfilled') {
      setCloudArchive(submissionsRes.value);
    }

    if (surveyRes.status === 'fulfilled') {
      const result = surveyRes.value;
      setRawKeyPreview(result.rawKeyPreview);
      setRawJsonSnippet(result.rawJsonSnippet);

      if (result.detectedFormat === 'raw-rows' && result.responses.length > 0) {
        setSurveyData(result.responses);
        setPrecomputedAnalysis(null);
        setPrecomputedFeedback([]);
        setSurveySyncStatus('success');
      } else if (result.detectedFormat === 'precomputed-summary' && result.precomputedAnalysis) {
        setSurveyData([]);
        setPrecomputedAnalysis(result.precomputedAnalysis);
        setPrecomputedFeedback(result.precomputedFeedback);
        setSurveySyncStatus('success');
      } else {
        setSurveyData([]);
        setPrecomputedAnalysis(null);
        setPrecomputedFeedback([]);
        setSurveySyncStatus('empty');
      }
    } else {
      const msg =
        surveyRes.reason instanceof Error
          ? surveyRes.reason.message
          : 'Gagal mengambil data survei live dari Google Apps Script.';
      setSurveyData([]);
      setPrecomputedAnalysis(null);
      setPrecomputedFeedback([]);
      setSurveySyncStatus('error');
      setSurveySyncError(msg);
    }
  }, []);

  // Automatically load data ONLY after authentication succeeds
  useEffect(() => {
    if (!authToken) return;
    setLocalArchive(loadLocalArchive());
    if (settings.gasUrl.trim()) {
      void syncLiveFromGas(settings.gasUrl);
    } else {
      const localExtra = loadLocalSurveyResponses();
      setSurveyData([...localExtra, ...SAMPLE_SURVEY_RESPONSES]);
      setSurveySyncStatus('demo');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken]);

  const handleAuthenticated = (token: string, source: AuthSource) => {
    setAuthSource(source);
    setAuthToken(token);
  };

  const handleLockSession = () => {
    const token = authToken;
    const source = authSource;
    setAuthToken(null);
    setSurveyData([]);
    setPrecomputedAnalysis(null);
    setPrecomputedFeedback([]);
    setCloudArchive([]);
    setRawKeyPreview([]);
    setRawJsonSnippet('');
    setActiveView('dashboard');
    if (token && source !== 'static') {
      void fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
  };

  const refreshLocalArchive = useCallback(() => {
    setLocalArchive(loadLocalArchive());
  }, []);

  const refreshLocalSurvey = useCallback(() => {
    if (!settings.gasUrl.trim()) {
      const localExtra = loadLocalSurveyResponses();
      setSurveyData([...localExtra, ...SAMPLE_SURVEY_RESPONSES]);
    } else {
      void syncLiveFromGas(settings.gasUrl);
    }
  }, [settings.gasUrl, syncLiveFromGas]);

  const handleSaveSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
    void syncLiveFromGas(next.gasUrl);
  };

  const handleNavigate = (view: NavView) => {
    setActiveView(view);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Merge cloud & local archive without duplicates
  const mergedArchive = useMemo(() => {
    const map = new Map<string, ArchiveRecord>();
    for (const r of cloudArchive) map.set(r.id, r);
    for (const r of localArchive) {
      if (!map.has(r.id)) map.set(r.id, r);
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [cloudArchive, localArchive]);

  const breadcrumbLabel = useMemo(() => {
    if (activeView === 'dashboard') return 'Dashboard Utama';
    if (activeView === 'archive') return 'Arsip & Riwayat Dokumen';
    if (activeView === 'settings') return 'Pengaturan Backend';
    const item = FORM_BY_CODE[activeView];
    return item ? `${item.category} / ${item.code}` : activeView;
  }, [activeView]);

  const renderActiveView = () => {
    if (activeView === 'dashboard') {
      return (
        <DashboardView
          settings={settings}
          surveyData={surveyData}
          precomputedAnalysis={precomputedAnalysis}
          rawKeyPreview={rawKeyPreview}
          rawJsonSnippet={rawJsonSnippet}
          isLiveSurveyData={isLiveSurveyData}
          surveySyncStatus={surveySyncStatus}
          surveySyncError={surveySyncError}
          onRetrySync={() => void syncLiveFromGas(settings.gasUrl)}
          archiveRecords={mergedArchive}
          onNavigate={handleNavigate}
        />
      );
    }

    if (activeView === 'archive') {
      return (
        <ArchiveView
          settings={settings}
          records={mergedArchive}
          onRefreshLocal={refreshLocalArchive}
          onMergeCloudRecords={(list) => setCloudArchive(list)}
          onNavigate={handleNavigate}
        />
      );
    }

    if (activeView === 'settings') {
      return (
        <SettingsView
          settings={settings}
          onSaveSettings={handleSaveSettings}
          authToken={authToken}
          authSource={authSource}
        />
      );
    }

    // 6 Standard Checklist Supervision Forms (04.03, 04.07, 04.08, 04.09, 04.10, 04.11)
    if (CHECKLIST_FORM_CONFIGS[activeView as FormCode]) {
      return (
        <ChecklistSupervisionForm
          formCode={activeView as FormCode}
          settings={settings}
          onNavigate={handleNavigate}
          onArchiveUpdated={refreshLocalArchive}
        />
      );
    }

    switch (activeView) {
      case 'AIS-FRM-QLA.04.01':
        return (
          <Form0401
            settings={settings}
            onNavigate={handleNavigate}
            onArchiveUpdated={refreshLocalArchive}
          />
        );
      case 'AIS-FRM-QLA.04.02':
        return (
          <Form0402
            settings={settings}
            onNavigate={handleNavigate}
            onArchiveUpdated={refreshLocalArchive}
          />
        );
      case 'AIS-FRM-QLA.04.04':
        return (
          <Form0404
            settings={settings}
            onNavigate={handleNavigate}
            onArchiveUpdated={refreshLocalArchive}
          />
        );
      case 'AIS-FRM-QLA.04.05':
        return (
          <Form0405
            settings={settings}
            onNavigate={handleNavigate}
            onArchiveUpdated={refreshLocalArchive}
          />
        );
      case 'AIS-FRM-QLA.04.06':
        return (
          <Form0406
            settings={settings}
            onNavigate={handleNavigate}
            onArchiveUpdated={refreshLocalArchive}
          />
        );
      case 'AIS-FRM-QLA.04.12':
        return (
          <Form0412
            settings={settings}
            onNavigate={handleNavigate}
            onArchiveUpdated={refreshLocalArchive}
          />
        );
      case 'AIS-FRM-QLA.04.13':
        return (
          <Form0413
            settings={settings}
            onNavigate={handleNavigate}
            onArchiveUpdated={refreshLocalArchive}
          />
        );
      case 'AIS-FRM-QLA.04.14':
        return (
          <Form0414
            settings={settings}
            onNavigate={handleNavigate}
            onArchiveUpdated={refreshLocalArchive}
          />
        );
      case 'AIS-FRM-QLA.04.15':
        return (
          <Form0415
            settings={settings}
            onNavigate={handleNavigate}
            onArchiveUpdated={refreshLocalArchive}
            onSurveySubmitted={refreshLocalSurvey}
          />
        );
      case 'AIS-FRM-QLA.04.16':
        return (
          <Form0416
            settings={settings}
            surveyData={surveyData}
            precomputedAnalysis={precomputedAnalysis}
            precomputedFeedback={precomputedFeedback}
            rawKeyPreview={rawKeyPreview}
            rawJsonSnippet={rawJsonSnippet}
            isLiveSurveyData={isLiveSurveyData}
            surveySyncStatus={surveySyncStatus}
            surveySyncError={surveySyncError}
            onRefreshLive={() => syncLiveFromGas(settings.gasUrl)}
            onNavigate={handleNavigate}
            onArchiveUpdated={refreshLocalArchive}
          />
        );
      default:
        return null;
    }
  };

  if (!authToken) {
    return <AuthGate logoUrl={settings.logoUrl} onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* === LEFT SIDEBAR NAVIGATION === */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen w-[280px] shrink-0 bg-white border-r border-[#E2E8F0] flex flex-col transition-transform duration-200 ease-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Institutional Identity Header */}
        <div className="px-4 py-4 border-b border-slate-100 flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
          >
            <BrandLogo src={settings.logoUrl} className="h-10 w-10 object-contain shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight text-slate-900 truncate">
                SIPM-QA Al-Andalus
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                Pengawasan &amp; Pengendalian Mutu
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-slate-500 hover:text-slate-800 rounded-md cursor-pointer"
            aria-label="Tutup navigasi"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Nav Items */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
          {/* 1. Dashboard Utama */}
          <div>
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeView === 'dashboard'
                  ? 'bg-[#065F46] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              <span>Dashboard Utama</span>
            </button>
          </div>

          {/* 2–5. 4 Kelompok PDM (16 Forms) */}
          {SIDEBAR_GROUPS.map((group) => {
            const Icon = group.icon;
            const items = FORMS_CATALOG.filter((f) => f.category === group.category);
            return (
              <div key={group.category}>
                <div className="px-3 mb-1.5 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                    <Icon className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{group.category}</span>
                  </div>
                </div>
                {group.subtitle && (
                  <div className="px-3 mb-1.5 text-[10px] font-medium text-[#1E3A8A]">
                    {group.subtitle}
                  </div>
                )}
                <ul className="space-y-0.5">
                  {items.map((form) => {
                    const active = activeView === form.code;
                    const shortCode = form.code.replace('AIS-FRM-QLA.', '');
                    return (
                      <li key={form.code}>
                        <button
                          type="button"
                          onClick={() => handleNavigate(form.code)}
                          className={`w-full text-left flex items-start gap-2 px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#065F46] text-white font-semibold'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span
                            className={`font-mono text-[11px] shrink-0 mt-0.5 tabular-nums ${
                              active ? 'text-emerald-200' : 'text-slate-400'
                            }`}
                          >
                            {shortCode}
                          </span>
                          <span className="leading-snug line-clamp-2">{form.shortTitle}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}

          {/* 6–7. Arsip & Pengaturan */}
          <div className="pt-3 border-t border-slate-100 space-y-1">
            <button
              type="button"
              onClick={() => handleNavigate('archive')}
              className={`w-full flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeView === 'archive'
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FolderArchive className="w-4 h-4 shrink-0" />
                <span>Arsip &amp; Riwayat Dokumen</span>
              </span>
              {mergedArchive.length > 0 && (
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    activeView === 'archive' ? 'text-blue-200' : 'text-slate-400'
                  }`}
                >
                  {mergedArchive.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('settings')}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeView === 'settings'
                  ? 'bg-[#1E3A8A] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>Pengaturan Backend</span>
            </button>
          </div>
        </nav>

        {/* Quiet Footer */}
        <div className="px-4 py-3 border-t border-slate-100 text-[11px] text-slate-400">
          Pesantren Islam Internasional Al-Andalus
        </div>
      </aside>

      {/* === MAIN VIEWPORT === */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Top Bar */}
        <header className="no-print sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-xs border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs font-medium text-slate-500 truncate">
              <span className="text-slate-900 font-semibold">SIPM-QA</span>
              <span className="mx-2 text-slate-300">/</span>
              <span>{breadcrumbLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 text-xs shrink-0">
            <span className="hidden sm:inline text-slate-500">
              {settings.gasUrl.trim() ? 'Backend GAS Terhubung' : 'Mode Pratinjau Lokal'}
            </span>
            <button
              type="button"
              onClick={() => handleNavigate('AIS-FRM-QLA.04.16')}
              className="px-3 py-1.5 text-xs font-semibold text-[#065F46] bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kuadran IPA
            </button>
            <button
              type="button"
              onClick={handleLockSession}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Kunci portal dan akhiri sesi"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Kunci</span>
            </button>
          </div>
        </header>

        {/* Main Content Canvas */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}
