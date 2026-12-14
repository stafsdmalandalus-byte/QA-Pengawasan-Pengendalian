import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { Lock, Menu, PanelLeftClose, PanelLeftOpen, ShieldCheck } from 'lucide-react';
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
import { LayananSurveyRecapView } from './components/LayananSurveyRecapView';
import { SettingsView } from './components/SettingsView';
import { SidebarNav } from './components/SidebarNav';
import {
  CHECKLIST_FORM_CONFIGS,
  DEFAULT_LOGO_URL,
  DEFAULT_USER_ALLOWED_VIEWS,
  FORM_BY_CODE,
  sanitizeUserAllowedViews,
} from './config/formsCatalog';
import { SAMPLE_SURVEY_RESPONSES } from './data/sampleData';
import { auth, FIREBASE_PROJECT_ID, googleProvider } from './firebase';
import { authenticateAdminPasscode, AuthSource } from './services/authClient';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  checkUserIsAdmin,
  fetchCloudPortalConfig,
  saveCloudPortalConfig,
  subscribeCloudPortalConfig,
} from './services/cloudConfigService';
import {
  fetchLayananSurveyData,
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
  LayananSurveyRecapResult,
  NavView,
  SurveyFeedbackEntry,
  SurveyResponse,
  SurveySyncStatus,
  UserRole,
  UserVisibleView,
} from './types/sipm';

const SIDEBAR_COLLAPSED_KEY = 'sipm_qa_sidebar_collapsed_v1';

export default function App() {
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authSource, setAuthSource] = useState<AuthSource>('claimed');
  const [userRole, setUserRole] = useState<UserRole>('user');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [cloudUpdatedAt, setCloudUpdatedAt] = useState('');
  const lastSyncedGasRef = useRef<string | null>(null);
  const autoSeededCloudRef = useRef(false);
  const serverUpdatedAtRef = useRef<number>(0);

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

  const [focusedFormView] = useState<FormCode | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = (params.get('fokus') || params.get('form') || '').trim();
      if (raw && raw in FORM_BY_CODE) {
        return raw as FormCode;
      }
    } catch {
      // ignore URL parsing errors
    }
    return null;
  });

  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [localArchive, setLocalArchive] = useState<ArchiveRecord[]>(() => loadLocalArchive());
  const [cloudArchive, setCloudArchive] = useState<ArchiveRecord[]>([]);

  const allowedByAdmin = useMemo(
    () => sanitizeUserAllowedViews(settings.userAllowedViews),
    [settings.userAllowedViews]
  );

  const effectiveAllowedViews = useMemo<UserVisibleView[]>(() => {
    if (focusedFormView && allowedByAdmin.includes(focusedFormView)) {
      return [focusedFormView];
    }
    return allowedByAdmin;
  }, [allowedByAdmin, focusedFormView]);

  const userHomeView: UserVisibleView =
    effectiveAllowedViews[0] ?? DEFAULT_USER_ALLOWED_VIEWS[0];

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

  const [layananRecap, setLayananRecap] = useState<LayananSurveyRecapResult | null>(null);
  const [layananSyncStatus, setLayananSyncStatus] = useState<SurveySyncStatus>(
    hasInitialGas ? 'loading' : 'demo'
  );
  const [layananSyncError, setLayananSyncError] = useState<string | null>(null);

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
      setLayananRecap(null);
      setLayananSyncStatus('demo');
      setLayananSyncError(null);
      return;
    }

    setIsLiveSurveyData(true);
    setSurveySyncStatus('loading');
    setSurveySyncError(null);
    setLayananSyncStatus('loading');
    setLayananSyncError(null);

    const [surveyRes, submissionsRes, layananRes] = await Promise.allSettled([
      fetchLiveSurveyData(cleanUrl, 'ALL'),
      fetchLiveSubmissions(cleanUrl),
      fetchLayananSurveyData(cleanUrl, 'Jawaban Formulir 2'),
    ]);

    if (submissionsRes.status === 'fulfilled') {
      setCloudArchive(submissionsRes.value);
    }

    if (layananRes.status === 'fulfilled') {
      const lData = layananRes.value;
      setLayananRecap(lData);
      setLayananSyncStatus(lData.items.length > 0 && lData.totalResponden > 0 ? 'success' : 'empty');
    } else {
      setLayananRecap(null);
      setLayananSyncStatus('error');
      setLayananSyncError(
        layananRes.reason instanceof Error
          ? layananRes.reason.message
          : 'Gagal mengambil data survei Jawaban Formulir 2.'
      );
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

  // Automatically load shared cloud settings (Firestore) + server fallback & live data ONLY after authentication
  useEffect(() => {
    if (!authToken) return;
    let cancelled = false;
    let unsubscribeCloud: (() => void) | null = null;

    const triggerSyncIfChanged = (gasUrl: string) => {
      const clean = gasUrl.trim();
      if (lastSyncedGasRef.current === clean) return;
      lastSyncedGasRef.current = clean;
      if (clean) {
        void syncLiveFromGas(clean);
      } else {
        const localExtra = loadLocalSurveyResponses();
        setSurveyData([...localExtra, ...SAMPLE_SURVEY_RESPONSES]);
        setSurveySyncStatus('demo');
      }
    };

    async function hydrateAndSubscribe() {
      setLocalArchive(loadLocalArchive());
      const local = loadSettings();
      let effective: AppSettings = pendingUrlGas
        ? { ...local, gasUrl: pendingUrlGas }
        : local;

      if (authSource !== 'static' && authSource !== 'firebase' && authToken) {
        const serverData = await fetchServerSettings(authToken);
        if (cancelled) return;
        if (serverData) {
          serverUpdatedAtRef.current = serverData.updatedAt
            ? Date.parse(serverData.updatedAt) || 0
            : 0;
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
            userAllowedViews: serverData.userAllowedViews
              ? sanitizeUserAllowedViews(serverData.userAllowedViews)
              : effective.userAllowedViews,
          };
        }
      }

      if (cancelled) return;
      setSettings(effective);
      saveSettings(effective);
      triggerSyncIfChanged(effective.gasUrl);

      // Real-time Firestore listener on portalConfig/main so Admin changes propagate immediately to all Users & devices
      unsubscribeCloud = subscribeCloudPortalConfig(
        (cloudRes) => {
          if (cancelled || !cloudRes.exists) return;
          setCloudSynced(true);
          setCloudUpdatedAt(cloudRes.updatedAt || '');
          const cloudTime = cloudRes.updatedAt ? Date.parse(cloudRes.updatedAt) || 0 : 0;
          if (serverUpdatedAtRef.current > 0 && serverUpdatedAtRef.current > cloudTime) {
            return;
          }
          const merged: AppSettings = {
            ...loadSettings(),
            gasUrl: cloudRes.settings.gasUrl?.trim() || pendingUrlGas || '',
            totalSantriAktif:
              cloudRes.settings.totalSantriAktif || loadSettings().totalSantriAktif,
            logoUrl: cloudRes.settings.logoUrl?.trim() || DEFAULT_LOGO_URL,
            tahunPelajaranDefault:
              cloudRes.settings.tahunPelajaranDefault || loadSettings().tahunPelajaranDefault,
            namaUnitDefault:
              cloudRes.settings.namaUnitDefault || loadSettings().namaUnitDefault,
            userAllowedViews: sanitizeUserAllowedViews(cloudRes.settings.userAllowedViews),
          };
          setSettings(merged);
          saveSettings(merged);
          triggerSyncIfChanged(merged.gasUrl);
        },
        (err) => {
          console.warn('Cloud portalConfig listener error:', err);
        }
      );
    }

    void hydrateAndSubscribe();
    return () => {
      cancelled = true;
      if (unsubscribeCloud) unsubscribeCloud();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken]);

  // If Admin logs in on a device that already has a local GAS URL while Firestore portalConfig/main is still empty, auto-publish once
  useEffect(() => {
    if (!authToken || userRole !== 'admin' || !firebaseUser || autoSeededCloudRef.current) {
      return;
    }
    let cancelled = false;
    async function seedCloudIfEmpty() {
      const currentSettings = loadSettings();
      const candidateGas = pendingUrlGas || currentSettings.gasUrl.trim();
      if (!candidateGas || !isAllowedGasUrl(candidateGas)) return;
      try {
        const cloud = await fetchCloudPortalConfig();
        if (cancelled) return;
        if (!cloud.exists || !cloud.settings.gasUrl?.trim()) {
          autoSeededCloudRef.current = true;
          await saveCloudPortalConfig(
            { ...currentSettings, gasUrl: candidateGas },
            firebaseUser!.uid
          );
          if (!cancelled) {
            setCloudSynced(true);
          }
        }
      } catch (err) {
        console.warn('Auto-seed cloud config skipped:', err);
      }
    }
    void seedCloudIfEmpty();
    return () => {
      cancelled = true;
    };
  }, [authToken, userRole, firebaseUser, pendingUrlGas]);

  const handleAuthenticated = (
    token: string,
    source: AuthSource,
    role: UserRole,
    fbUser?: User | null
  ) => {
    setAuthSource(source);
    setUserRole(role);
    setFirebaseUser(fbUser ?? null);
    setActiveView(role === 'admin' ? 'dashboard' : userHomeView);
    setAuthToken(token);
  };

  const handleUpgradeToAdmin = async (): Promise<string | null> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const isAdmin = await checkUserIsAdmin(cred.user);
      if (!isAdmin) {
        return `Akun ${cred.user.email || ''} belum terdaftar sebagai Admin (UID: ${cred.user.uid}). Gunakan akun ${BOOTSTRAPPED_ADMIN_EMAIL} atau minta Admin menambahkan UID Anda.`;
      }
      setFirebaseUser(cred.user);
      setUserRole('admin');
      setActiveView('dashboard');
      return null;
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        return 'Login Google dibatalkan.';
      }
      if (code === 'auth/popup-blocked') {
        return 'Pop-up login Google diblokir oleh browser. Izinkan pop-up untuk situs ini lalu coba lagi.';
      }
      if (code === 'auth/unauthorized-domain') {
        return `Domain "${window.location.hostname}" belum terdaftar di Authorized Domains Firebase Console (project ${FIREBASE_PROJECT_ID}). Gunakan Sandi Khusus Admin atau login Google lewat tautan preview AI Studio.`;
      }
      return err instanceof Error ? err.message : 'Gagal verifikasi akun Admin Google.';
    }
  };

  const handleUpgradeWithAdminPasscode = async (
    password: string,
    isSetup: boolean
  ): Promise<string | null> => {
    try {
      const result = await authenticateAdminPasscode(!isSetup, password);
      setAuthSource(result.source);
      setUserRole('admin');
      setActiveView('dashboard');
      setAuthToken(result.token);
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : 'Sandi khusus Admin tidak valid.';
    }
  };

  const handleLockSession = () => {
    const token = authToken;
    const source = authSource;
    setAuthToken(null);
    setUserRole('user');
    setFirebaseUser(null);
    setCloudSynced(false);
    setCloudUpdatedAt('');
    lastSyncedGasRef.current = null;
    autoSeededCloudRef.current = false;
    serverUpdatedAtRef.current = 0;
    setSurveyData([]);
    setPrecomputedAnalysis(null);
    setPrecomputedFeedback([]);
    setCloudArchive([]);
    setRawKeyPreview([]);
    setRawJsonSnippet('');
    setLayananRecap(null);
    setLayananSyncStatus('demo');
    setLayananSyncError(null);
    setActiveView('dashboard');
    void signOut(auth).catch(() => {});
    if (token && source !== 'static' && source !== 'firebase') {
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
  ): Promise<{ serverSynced: boolean; cloudSynced: boolean; message?: string }> => {
    if (userRole !== 'admin') {
      return {
        serverSynced: false,
        cloudSynced: false,
        message: 'Hanya Admin yang dapat mengubah dan mempublikasikan pengaturan portal.',
      };
    }

    let cloudOk = false;
    if (firebaseUser) {
      await saveCloudPortalConfig(next, firebaseUser.uid);
      cloudOk = true;
      setCloudSynced(true);
      setCloudUpdatedAt(new Date().toISOString());
    }

    setSettings(next);
    saveSettings(next);
    lastSyncedGasRef.current = next.gasUrl.trim();
    void syncLiveFromGas(next.gasUrl);

    let serverOk = false;
    let serverMessage: string | undefined;
    if (authToken && authSource !== 'static' && authSource !== 'firebase') {
      const srv = await saveServerSettings(authToken, next);
      serverOk = srv.serverSynced;
      if (srv.serverSynced) {
        serverUpdatedAtRef.current = Date.now();
      } else {
        serverMessage = srv.message;
      }
    }

    return {
      serverSynced: serverOk,
      cloudSynced: cloudOk,
      message: !cloudOk && !serverOk ? serverMessage : undefined,
    };
  };

  const isViewPermitted = useCallback(
    (view: NavView): boolean => {
      if (userRole === 'admin' || view === 'settings') return true;
      return effectiveAllowedViews.includes(view as UserVisibleView);
    },
    [userRole, effectiveAllowedViews]
  );

  const safeActiveView: NavView = isViewPermitted(activeView) ? activeView : userHomeView;

  useEffect(() => {
    if (!authToken) return;
    if (!isViewPermitted(activeView)) {
      setActiveView(userHomeView);
    }
  }, [authToken, activeView, isViewPermitted, userHomeView]);

  const handleNavigate = (view: NavView) => {
    const nextView = isViewPermitted(view) ? view : userHomeView;
    setActiveView(nextView);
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
    if (safeActiveView === 'dashboard') return 'Dashboard Utama';
    if (safeActiveView === 'layanan-survey') return 'Rekapan Kepuasan Layanan (Jawaban Formulir 2)';
    if (safeActiveView === 'archive') return 'Arsip & Riwayat Dokumen';
    if (safeActiveView === 'settings') return userRole === 'admin' ? 'Pengaturan Backend' : 'Status & Role';
    const item = FORM_BY_CODE[safeActiveView];
    return item ? `${item.category} / ${item.code}` : safeActiveView;
  }, [safeActiveView, userRole]);

  const renderActiveView = () => {
    if (safeActiveView === 'dashboard') {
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

    if (safeActiveView === 'layanan-survey') {
      return (
        <LayananSurveyRecapView
          settings={settings}
          liveRecap={layananRecap}
          syncStatus={layananSyncStatus}
          syncError={layananSyncError}
          onRefreshLive={() => void syncLiveFromGas(settings.gasUrl)}
          onNavigate={handleNavigate}
        />
      );
    }

    if (safeActiveView === 'archive') {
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

    if (safeActiveView === 'settings') {
      return (
        <SettingsView
          settings={settings}
          onSaveSettings={handleSaveSettings}
          authToken={authToken}
          authSource={authSource}
          userRole={userRole}
          firebaseUser={firebaseUser}
          cloudSynced={cloudSynced}
          cloudUpdatedAt={cloudUpdatedAt}
          onUpgradeToAdmin={handleUpgradeToAdmin}
          onUpgradeWithPasscode={handleUpgradeWithAdminPasscode}
        />
      );
    }

    // 6 Standard Checklist Supervision Forms (04.03, 04.07, 04.08, 04.09, 04.10, 04.11)
    if (CHECKLIST_FORM_CONFIGS[safeActiveView as FormCode]) {
      return (
        <ChecklistSupervisionForm
          formCode={safeActiveView as FormCode}
          settings={settings}
          onNavigate={handleNavigate}
          onArchiveUpdated={refreshLocalArchive}
        />
      );
    }

    switch (safeActiveView) {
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
        activeView={safeActiveView}
        userRole={userRole}
        allowedViews={effectiveAllowedViews}
        homeView={userRole === 'admin' ? 'dashboard' : userHomeView}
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

          <div className="flex items-center gap-2 sm:gap-2.5 text-xs shrink-0">
            <span className="hidden md:inline text-slate-500">
              {settings.gasUrl.trim() ? 'Backend GAS Terhubung' : 'Mode Pratinjau Lokal'}
            </span>
            {userRole === 'admin' ? (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#065F46] bg-emerald-50 border border-emerald-200 rounded-md"
                title={firebaseUser?.email || 'Admin (Sandi Khusus)'}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleNavigate('settings')}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md cursor-pointer"
                title="Sedang masuk sebagai User. Klik untuk login sebagai Admin."
              >
                <span>Role: User</span>
              </button>
            )}
            {isViewPermitted('AIS-FRM-QLA.04.16') && (
              <button
                type="button"
                onClick={() => handleNavigate('AIS-FRM-QLA.04.16')}
                className="px-3 py-1.5 text-xs font-semibold text-[#065F46] bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Kuadran IPA
              </button>
            )}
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
