import { useCallback, useEffect, useMemo, useState } from 'react';
import { Lock, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { ArchiveView } from './components/ArchiveView';
import { AuthGate } from './components/AuthGate';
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
import { SidebarNav } from './components/SidebarNav';
import { CHECKLIST_FORM_CONFIGS, DEFAULT_LOGO_URL, FORM_BY_CODE } from './config/formsCatalog';
import { SAMPLE_SURVEY_RESPONSES } from './data/sampleData';
import { AuthSource } from './services/authClient';
import {
  fetchLiveSubmissions,
  fetchLiveSurveyData,
  fetchServerSettings,
  isAllowedGasUrl,
  loadLocalArchive,
  loadLocalSurveyResponses,
  loadSettings,
  saveServerSettings,
  saveSettings,
} from './services/gasApi';
import {
  AppSettings,
  ArchiveRecord,
  FormCode,
  IPAAnalysisSummary,
  NavView,
  SurveyFeedbackEntry,
  SurveyResponse,
  SurveySyncStatus,
} from './types/sipm';

const SIDEBAR_COLLAPSED_KEY = 'sipm_qa_sidebar_collapsed_v1';

export default function App() {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authSource, setAuthSource] = useState<AuthSource>('claimed');

  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const [pendingUrlGas] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('gas')?.trim() || '';
      if (raw && isAllowedGasUrl(raw)) {
        params.delete('gas');
        const cleanSearch = params.toString();
        const nextUrl = `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
        return raw;
      }
    } catch {
      // ignore URL parsing errors
    }
    return '';
  });

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [localArchive, setLocalArchive] = useState<ArchiveRecord[]>(() => loadLocalArchive());
  const [cloudArchive, setCloudArchive] = useState<ArchiveRecord[]>([]);

  const hasInitialGas = settings.gasUrl.trim().length > 0 || pendingUrlGas.length > 0;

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

  // Automatically load shared server settings & live data ONLY after authentication succeeds
  useEffect(() => {
    if (!authToken) return;
    let cancelled = false;

    async function hydrateAndSync() {
      setLocalArchive(loadLocalArchive());
      const local = loadSettings();
      let effective: AppSettings = pendingUrlGas
        ? { ...local, gasUrl: pendingUrlGas }
        : local;

      if (authSource !== 'static' && authToken) {
        const serverData = await fetchServerSettings(authToken);
        if (cancelled) return;
        if (serverData) {
          effective = {
            ...effective,
            gasUrl: pendingUrlGas || serverData.gasUrl?.trim() || effective.gasUrl,
            totalSantriAktif:
              Number(serverData.totalSantriAktif) > 0
                ? Number(serverData.totalSantriAktif)
                : effective.totalSantriAktif,
            logoUrl: serverData.logoUrl?.trim() || effective.logoUrl || DEFAULT_LOGO_URL,
            tahunPelajaranDefault:
              serverData.tahunPelajaranDefault?.trim() || effective.tahunPelajaranDefault,
            namaUnitDefault: serverData.namaUnitDefault?.trim() || effective.namaUnitDefault,
          };
          if (pendingUrlGas || (!serverData.gasUrl?.trim() && effective.gasUrl.trim())) {
            void saveServerSettings(authToken, effective);
          }
        }
      }

      if (cancelled) return;
      setSettings(effective);
      saveSettings(effective);

      if (effective.gasUrl.trim()) {
        void syncLiveFromGas(effective.gasUrl);
      } else {
        const localExtra = loadLocalSurveyResponses();
        setSurveyData([...localExtra, ...SAMPLE_SURVEY_RESPONSES]);
        setSurveySyncStatus('demo');
      }
    }

    void hydrateAndSync();
    return () => {
      cancelled = true;
    };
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

  const handleSaveSettings = async (
    next: AppSettings
  ): Promise<{ serverSynced: boolean; message?: string }> => {
    setSettings(next);
    saveSettings(next);
    void syncLiveFromGas(next.gasUrl);
    if (authToken && authSource !== 'static') {
      return saveServerSettings(authToken, next);
    }
    return { serverSynced: false };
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
      <SidebarNav
        activeView={activeView}
        logoUrl={settings.logoUrl}
        archiveCount={mergedArchive.length}
        mobileOpen={sidebarOpen}
        collapsed={sidebarCollapsed}
        onCloseMobile={() => setSidebarOpen(false)}
        onToggleCollapse={handleToggleSidebarCollapse}
        onNavigate={handleNavigate}
      />

      {/* === MAIN VIEWPORT === */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Top Bar */}
        <header className="no-print sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-xs border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleToggleSidebarCollapse}
              className="hidden lg:inline-flex p-1.5 -ml-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title={sidebarCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              aria-label={sidebarCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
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
