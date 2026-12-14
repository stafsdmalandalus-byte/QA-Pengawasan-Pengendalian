import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Copy,
  EyeOff as EyeOffIcon,
  KeyRound,
  Link2,
  Loader2,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Wifi,
} from 'lucide-react';
import {
  ALL_USER_VISIBLE_VIEWS,
  DEFAULT_LOGO_URL,
  DEFAULT_USER_ALLOWED_VIEWS,
  FORMS_CATALOG,
  INPUT_ONLY_FORM_CODES,
  sanitizeUserAllowedViews,
  SUPERVISION_FORM_CODES,
} from '../config/formsCatalog';
import {
  authenticateAdminPasscode,
  AuthMode,
  AuthSource,
  changeAdminPasscode,
  changePortalPassword,
  checkAuthEnvironment,
} from '../services/authClient';
import {
  addCloudAdmin,
  BOOTSTRAPPED_ADMIN_EMAIL,
  listCloudAdmins,
  removeCloudAdmin,
} from '../services/cloudConfigService';
import {
  fetchLiveSubmissions,
  fetchLiveSurveyData,
  isAllowedGasUrl,
} from '../services/gasApi';
import { AdminRoleRecord, AppSettings, FormCategory, UserRole, UserVisibleView } from '../types/sipm';
import { BrandLogo } from './BrandLogo';

interface SettingsViewProps {
  settings: AppSettings;
  onSaveSettings: (
    next: AppSettings
  ) => Promise<{ serverSynced: boolean; cloudSynced: boolean; message?: string }>;
  authToken: string | null;
  authSource: AuthSource;
  userRole: UserRole;
  firebaseUser: User | null;
  cloudSynced: boolean;
  cloudUpdatedAt?: string;
  onUpgradeToAdmin: () => Promise<string | null>;
  onUpgradeWithPasscode: (password: string, isSetup: boolean) => Promise<string | null>;
}

interface DiagnosticsResult {
  ok: boolean;
  submissionsSummary: string;
  surveySummary: string;
  detectedFormat?: string;
  keyPreview?: string[];
  rawJsonSnippet?: string;
  errorDetail?: string;
}

export const ADDON_LAYANAN_DOGET_SNIPPET = `// === TAMBAHAN AMAN UNTUK Code.gs LAMA (Tempel di dalam function doGet(e)) ===
// Tidak mengubah kode lama Anda (CONFIG, getSurveyAnalytics, exportToGoogleDoc, DB_Submissions tetap aman).
    if (action === 'getLayananSurveyData') {
      const targetSheet = (e && e.parameter && e.parameter.sheet) ? e.parameter.sheet : 'Jawaban Formulir 2';
      const ssTarget = (typeof CONFIG !== 'undefined' && CONFIG.SURVEY_SPREADSHEET_ID)
        ? SpreadsheetApp.openById(CONFIG.SURVEY_SPREADSHEET_ID)
        : SpreadsheetApp.getActiveSpreadsheet();
      const lSh = ssTarget.getSheetByName(targetSheet) || ssTarget.getSheetByName('Jawaban Formulir 2');
      if (!lSh) {
        return jsonResponse({ status: 'error', message: 'Sheet "' + targetSheet + '" tidak ditemukan.' });
      }
      const lValues = lSh.getDataRange().getValues();
      if (lValues.length < 2) {
        return jsonResponse({ status: 'success', sheetName: lSh.getName(), headers: lValues[0] || [], totalResponden: 0, data: [] });
      }
      const lHeaders = lValues[0];
      const cleanHeaders = [];
      for (let hc = 0; hc < lHeaders.length; hc++) {
        const hName = String(lHeaders[hc] || ('col_' + hc)).trim();
        cleanHeaders.push(cleanHeaders.indexOf(hName) === -1 ? hName : hName + '__col' + hc);
      }
      const lRows = [];
      for (let lr = 1; lr < lValues.length; lr++) {
        const rowArr = lValues[lr];
        if (!rowArr.some(function(c) { return c !== '' && c !== null && c !== undefined; })) continue;
        const obj = { id: 'layanan-row-' + (lr + 1) };
        for (let lc = 0; lc < cleanHeaders.length; lc++) obj[cleanHeaders[lc]] = rowArr[lc];
        lRows.push(obj);
      }
      return jsonResponse({ status: 'success', sheetName: lSh.getName(), headers: cleanHeaders, totalResponden: lRows.length, data: lRows });
    }`;

export const FULL_GAS_CODE_GS = `// === KODE LENGKAP BACKEND GOOGLE APPS SCRIPT (Code.gs) ===
// Tempelkan seluruh kode ini ke Extensions > Apps Script di Google Sheets Anda,
// lalu Deploy > Manage deployments > Edit > New version (Who has access: Anyone).

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSurveySheet_(ss) {
  // Prioritaskan nama tab bawaan Google Forms "Form Responses 1"
  var candidates = ['Form Responses 1', 'Form_Responses', 'Form Responses', 'Survey_Data'];
  for (var i = 0; i < candidates.length; i++) {
    var sh = ss.getSheetByName(candidates[i]);
    if (sh) return sh;
  }
  var all = ss.getSheets();
  for (var j = 0; j < all.length; j++) {
    if (all[j].getName() !== 'DB_Submissions') return all[j];
  }
  return null;
}

function getLayananSheet_(ss, requestedName) {
  var candidates = [requestedName, 'Jawaban Formulir 2', 'Jawaban Formulir 1', 'Survei Kepuasan Layanan'];
  for (var i = 0; i < candidates.length; i++) {
    if (!candidates[i]) continue;
    var sh = ss.getSheetByName(candidates[i]);
    if (sh) return sh;
  }
  return null;
}

function getOrCreateSubmissionsSheet_(ss) {
  var sh = ss.getSheetByName('DB_Submissions');
  if (!sh) {
    sh = ss.insertSheet('DB_Submissions');
    sh.appendRow(['id', 'timestamp', 'formCode', 'formTitle', 'periode', 'ringkasan', 'docUrl', 'docName', 'payloadJson']);
  }
  return sh;
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = params.action || 'getSurveyData';
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === 'getSurveyData') {
      var sh = getSurveySheet_(ss);
      if (!sh) {
        return jsonOut_({ status: 'success', sheetName: null, data: [] });
      }
      var values = sh.getDataRange().getValues();
      if (values.length < 2) {
        return jsonOut_({ status: 'success', sheetName: sh.getName(), data: [] });
      }
      var headers = values[0];
      var hubunganFilter = String(params.hubungan || 'ALL').toLowerCase();
      var rows = [];

      for (var r = 1; r < values.length; r++) {
        var rowArr = values[r];
        var hasContent = rowArr.some(function(cell) {
          return cell !== '' && cell !== null && cell !== undefined;
        });
        if (!hasContent) continue;

        var obj = { id: 'row-' + (r + 1) };
        for (var c = 0; c < headers.length; c++) {
          var key = String(headers[c] || ('col_' + c)).trim();
          var uniqueKey = obj[key] === undefined ? key : key + '__col' + c;
          obj[uniqueKey] = rowArr[c];
        }

        if (hubunganFilter !== 'all' && hubunganFilter !== '') {
          var hubVal = String(obj['Hubungan dengan Pesantren'] || obj.hubungan || obj.Hubungan || '').toLowerCase();
          if (hubVal.indexOf(hubunganFilter) === -1) continue;
        }
        rows.push(obj);
      }

      return jsonOut_({
        status: 'success',
        sheetName: sh.getName(),
        totalResponden: rows.length,
        data: rows
      });
    }

    if (action === 'getLayananSurveyData') {
      var lSh = getLayananSheet_(ss, params.sheet);
      if (!lSh) {
        return jsonOut_({ status: 'error', message: 'Sheet "Jawaban Formulir 2" tidak ditemukan di Spreadsheet.' });
      }
      var lValues = lSh.getDataRange().getValues();
      if (lValues.length < 2) {
        return jsonOut_({ status: 'success', sheetName: lSh.getName(), headers: lValues[0] || [], totalResponden: 0, data: [] });
      }
      var lHeaders = lValues[0];
      var cleanHeaders = [];
      var lRows = [];

      for (var hc = 0; hc < lHeaders.length; hc++) {
        var hName = String(lHeaders[hc] || ('col_' + hc)).trim();
        var uniqueH = cleanHeaders.indexOf(hName) === -1 ? hName : hName + '__col' + hc;
        cleanHeaders.push(uniqueH);
      }

      for (var lr = 1; lr < lValues.length; lr++) {
        var lRowArr = lValues[lr];
        var lHasContent = lRowArr.some(function(cell) {
          return cell !== '' && cell !== null && cell !== undefined;
        });
        if (!lHasContent) continue;

        var lObj = { id: 'layanan-row-' + (lr + 1) };
        for (var lc = 0; lc < cleanHeaders.length; lc++) {
          lObj[cleanHeaders[lc]] = lRowArr[lc];
        }
        lRows.push(lObj);
      }

      return jsonOut_({
        status: 'success',
        sheetName: lSh.getName(),
        headers: cleanHeaders,
        totalResponden: lRows.length,
        data: lRows
      });
    }

    if (action === 'getSubmissions') {
      var subSh = getOrCreateSubmissionsSheet_(ss);
      var subValues = subSh.getDataRange().getValues();
      if (subValues.length < 2) {
        return jsonOut_({ status: 'success', data: [] });
      }
      var subHeaders = subValues[0];
      var subRows = [];
      for (var sr = 1; sr < subValues.length; sr++) {
        var subRowArr = subValues[sr];
        var subObj = {};
        for (var sc = 0; sc < subHeaders.length; sc++) {
          subObj[String(subHeaders[sc]).trim()] = subRowArr[sc];
        }
        subRows.push(subObj);
      }
      return jsonOut_({ status: 'success', data: subRows });
    }

    return jsonOut_({ status: 'error', message: 'Action tidak dikenal: ' + action });
  } catch (err) {
    return jsonOut_({ status: 'error', message: String(err) });
  }
}

function doPost(e) {
  try {
    var payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var action = payload.action || 'saveForm';
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var subSh = getOrCreateSubmissionsSheet_(ss);
    var nowIso = new Date().toISOString();
    var id = 'sub-' + Date.now();

    if (action === 'saveForm') {
      subSh.appendRow([
        id,
        nowIso,
        payload.formCode || '',
        payload.formTitle || '',
        payload.periode || '-',
        payload.ringkasan || '-',
        '',
        '',
        JSON.stringify(payload.data || {})
      ]);
      return jsonOut_({ status: 'success', data: { id: id } });
    }

    if (action === 'exportToGoogleDoc') {
      var docName = (payload.formCode || 'SIPM') + '_' + (payload.fileNameSuffix || Date.now());
      var doc = DocumentApp.create(docName);
      var body = doc.getBody();
      body.appendParagraph('PESANTREN ISLAM INTERNASIONAL AL-ANDALUS').setHeading(DocumentApp.ParagraphHeading.HEADING2);
      body.appendParagraph((payload.formCode || '') + ' — ' + (payload.formTitle || ''));
      body.appendParagraph('Revisi: ' + (payload.revisi || '') + ' | Tanggal Terbit: ' + (payload.tanggalTerbit || ''));
      body.appendHorizontalRule();

      (payload.metaFields || []).forEach(function(m) {
        body.appendParagraph(m.label + ': ' + m.value);
      });

      (payload.sections || []).forEach(function(sec) {
        if (sec.title) body.appendParagraph(sec.title).setHeading(DocumentApp.ParagraphHeading.HEADING3);
        if (sec.type === 'table' && sec.headers && sec.rows) {
          var tableData = [sec.headers].concat(sec.rows);
          if (sec.footerRow) tableData.push(sec.footerRow);
          body.appendTable(tableData);
        } else if (sec.content) {
          body.appendParagraph(sec.content);
        }
      });

      if (payload.summaryLines && payload.summaryLines.length) {
        body.appendParagraph('Ringkasan').setHeading(DocumentApp.ParagraphHeading.HEADING3);
        payload.summaryLines.forEach(function(line) { body.appendParagraph(line); });
      }

      if (payload.signatures && payload.signatures.length) {
        var sigRow = payload.signatures.map(function(s) {
          return (s.dateLocation ? s.dateLocation + '\\n' : '') + (s.roleLabel || '') + '\\n' + (s.position || '') + '\\n\\n\\n' + (s.name || '....................');
        });
        body.appendTable([sigRow]);
      }

      doc.saveAndClose();
      var docUrl = doc.getUrl();
      subSh.appendRow([
        id,
        nowIso,
        payload.formCode || '',
        payload.formTitle || '',
        payload.periode || '-',
        payload.ringkasan || '-',
        docUrl,
        docName,
        ''
      ]);
      return jsonOut_({ status: 'success', data: { docUrl: docUrl, docName: docName } });
    }

    return jsonOut_({ status: 'error', message: 'Action POST tidak dikenal: ' + action });
  } catch (err) {
    return jsonOut_({ status: 'error', message: String(err) });
  }
}`;

export function SettingsView({
  settings,
  onSaveSettings,
  authToken,
  authSource,
  userRole,
  firebaseUser,
  cloudSynced,
  cloudUpdatedAt,
  onUpgradeToAdmin,
  onUpgradeWithPasscode,
}: SettingsViewProps) {
  const [gasUrl, setGasUrl] = useState(settings.gasUrl);
  const [totalSantriAktif, setTotalSantriAktif] = useState(settings.totalSantriAktif);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl);
  const [tahunPelajaranDefault, setTahunPelajaranDefault] = useState(settings.tahunPelajaranDefault);
  const [userAllowedViews, setUserAllowedViews] = useState<UserVisibleView[]>(() =>
    sanitizeUserAllowedViews(settings.userAllowedViews)
  );
  const [copiedFocusCode, setCopiedFocusCode] = useState<string | null>(null);

  useEffect(() => {
    setGasUrl(settings.gasUrl);
    setTotalSantriAktif(settings.totalSantriAktif);
    setLogoUrl(settings.logoUrl);
    setTahunPelajaranDefault(settings.tahunPelajaranDefault);
    setUserAllowedViews(sanitizeUserAllowedViews(settings.userAllowedViews));
  }, [settings]);

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [diagnostics, setDiagnostics] = useState<DiagnosticsResult | null>(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);
  const [copiedAddonSnippet, setCopiedAddonSnippet] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const [upgrading, setUpgrading] = useState(false);
  const [upgradeError, setUpgradeError] = useState<string | null>(null);
  const [upgradePasscode, setUpgradePasscode] = useState('');
  const [upgradeConfirmPasscode, setUpgradeConfirmPasscode] = useState('');
  const [passcodeUpgrading, setPasscodeUpgrading] = useState(false);

  const [serverAuthMode, setServerAuthMode] = useState<AuthMode>('server');
  const [adminConfigured, setAdminConfigured] = useState(false);
  const [adminSource, setAdminSource] = useState<'env' | 'claimed' | 'unconfigured'>('unconfigured');

  const [adminSetupPass, setAdminSetupPass] = useState('');
  const [adminSetupConfirm, setAdminSetupConfirm] = useState('');
  const [adminCurPass, setAdminCurPass] = useState('');
  const [adminNewPass, setAdminNewPass] = useState('');
  const [adminPwSaving, setAdminPwSaving] = useState(false);
  const [adminPwStatus, setAdminPwStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [admins, setAdmins] = useState<AdminRoleRecord[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminLabel, setNewAdminLabel] = useState('');
  const [adminActionMsg, setAdminActionMsg] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwStatus, setPwStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  useEffect(() => {
    let cancelled = false;
    checkAuthEnvironment().then((env) => {
      if (!cancelled) {
        setServerAuthMode(env.mode);
        setAdminConfigured(env.adminConfigured);
        setAdminSource(env.adminSource);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userRole]);

  useEffect(() => {
    if (userRole !== 'admin' || !firebaseUser) return;
    let cancelled = false;
    setAdminsLoading(true);
    listCloudAdmins()
      .then((list) => {
        if (!cancelled) setAdmins(list);
      })
      .catch((err) => {
        console.warn('Gagal memuat daftar admin:', err);
      })
      .finally(() => {
        if (!cancelled) setAdminsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userRole, firebaseUser]);

  const handleUpgrade = async () => {
    setUpgradeError(null);
    setUpgrading(true);
    try {
      const errMsg = await onUpgradeToAdmin();
      if (errMsg) setUpgradeError(errMsg);
    } finally {
      setUpgrading(false);
    }
  };

  const handleUpgradeByPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpgradeError(null);
    const isSetup = !adminConfigured;
    if (isSetup) {
      if (upgradePasscode.length < 6) {
        setUpgradeError('Sandi khusus Admin minimal 6 karakter.');
        return;
      }
      if (upgradePasscode !== upgradeConfirmPasscode) {
        setUpgradeError('Konfirmasi sandi khusus Admin tidak sama.');
        return;
      }
    } else if (!upgradePasscode) {
      setUpgradeError('Masukkan sandi khusus Admin terlebih dahulu.');
      return;
    }

    setPasscodeUpgrading(true);
    try {
      const errMsg = await onUpgradeWithPasscode(upgradePasscode, isSetup);
      if (errMsg) {
        setUpgradeError(errMsg);
      } else {
        setUpgradePasscode('');
        setUpgradeConfirmPasscode('');
        setAdminConfigured(true);
      }
    } finally {
      setPasscodeUpgrading(false);
    }
  };

  const handleSetupAdminPasscode = async () => {
    setAdminPwStatus(null);
    if (adminSetupPass.length < 6 || adminSetupPass.length > 128) {
      setAdminPwStatus({
        type: 'error',
        message: 'Sandi khusus Admin harus terdiri dari 6 hingga 128 karakter.',
      });
      return;
    }
    if (adminSetupPass !== adminSetupConfirm) {
      setAdminPwStatus({
        type: 'error',
        message: 'Konfirmasi sandi khusus Admin tidak sama.',
      });
      return;
    }
    setAdminPwSaving(true);
    try {
      await authenticateAdminPasscode(false, adminSetupPass);
      setAdminSetupPass('');
      setAdminSetupConfirm('');
      setAdminConfigured(true);
      setAdminSource('claimed');
      setAdminPwStatus({
        type: 'success',
        message:
          'Sandi khusus Admin berhasil dibuat! Admin lain kini bisa masuk lewat tab Masuk sebagai Admin → Sandi Khusus Admin.',
      });
    } catch (err) {
      setAdminPwStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal membuat sandi khusus Admin.',
      });
    } finally {
      setAdminPwSaving(false);
    }
  };

  const handleChangeAdminPasscode = async () => {
    setAdminPwStatus(null);
    if (!adminCurPass || adminNewPass.length < 6) {
      setAdminPwStatus({
        type: 'error',
        message: 'Masukkan sandi Admin saat ini dan sandi baru minimal 6 karakter.',
      });
      return;
    }
    setAdminPwSaving(true);
    try {
      let tokenToUse = authSource !== 'firebase' ? authToken : null;
      if (!tokenToUse) {
        const verified = await authenticateAdminPasscode(true, adminCurPass);
        tokenToUse = verified.token;
      }
      await changeAdminPasscode(tokenToUse, adminCurPass, adminNewPass);
      setAdminCurPass('');
      setAdminNewPass('');
      setAdminPwStatus({
        type: 'success',
        message: 'Sandi khusus Admin berhasil diperbarui.',
      });
    } catch (err) {
      setAdminPwStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal memperbarui sandi khusus Admin.',
      });
    } finally {
      setAdminPwSaving(false);
    }
  };

  const handleAddAdmin = async () => {
    if (!firebaseUser) return;
    setAdminActionMsg(null);
    try {
      await addCloudAdmin(newAdminUid, newAdminLabel, firebaseUser.uid);
      setNewAdminUid('');
      setNewAdminLabel('');
      const refreshed = await listCloudAdmins();
      setAdmins(refreshed);
      setAdminActionMsg({
        type: 'success',
        text: 'Admin baru berhasil ditambahkan ke daftar otorisasi cloud.',
      });
    } catch (err) {
      setAdminActionMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menambahkan Admin.',
      });
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    setAdminActionMsg(null);
    try {
      await removeCloudAdmin(uid);
      const refreshed = await listCloudAdmins();
      setAdmins(refreshed);
    } catch (err) {
      setAdminActionMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus Admin.',
      });
    }
  };

  const handleChangePassword = async () => {
    setPwStatus(null);
    if (!currentPassword || newPassword.length < 6) {
      setPwStatus({
        type: 'error',
        message: 'Isi password saat ini dan password baru minimal 6 karakter.',
      });
      return;
    }
    setPwSaving(true);
    try {
      await changePortalPassword(authSource, authToken, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPwStatus({
        type: 'success',
        message: 'Password akses portal berhasil diperbarui.',
      });
    } catch (err) {
      setPwStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal memperbarui password.',
      });
    } finally {
      setPwSaving(false);
    }
  };

  const targetMin30 = Math.ceil((Number(totalSantriAktif) || 0) * 0.3);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    setSaveError(null);
    const cleanGas = gasUrl.trim();
    if (cleanGas && !isAllowedGasUrl(cleanGas)) {
      setSaveError(
        'URL Google Apps Script harus berupa tautan HTTPS yang valid dari script.google.com atau script.googleusercontent.com.'
      );
      return;
    }

    setSaving(true);
    try {
      const result = await onSaveSettings({
        ...settings,
        gasUrl: cleanGas,
        totalSantriAktif: Math.max(1, Number(totalSantriAktif) || 450),
        logoUrl: logoUrl.trim() || DEFAULT_LOGO_URL,
        tahunPelajaranDefault: tahunPelajaranDefault.trim() || '2026/2027',
        userAllowedViews: sanitizeUserAllowedViews(userAllowedViews),
      });
      if (result.message) {
        setSaveError(result.message);
      }
      if (result.cloudSynced) {
        setSavedNotice(
          'Berhasil ditanam ke Database Cloud! Seluruh User di perangkat mana pun kini otomatis membaca konfigurasi ini.'
        );
      } else if (result.serverSynced) {
        setSavedNotice(
          'Pengaturan berhasil disimpan ke Server Portal! Semua perangkat yang membuka portal ini otomatis menggunakan konfigurasi terbaru.'
        );
      } else {
        setSavedNotice('Pengaturan disimpan di perangkat ini.');
      }
      window.setTimeout(() => setSavedNotice(null), 6500);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan pengaturan ke Database Cloud.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUploadLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setDiagnostics({
        ok: false,
        submissionsSummary: '-',
        surveySummary: '-',
        errorDetail: 'Ukuran file logo terlalu besar (maksimal 1 MB).',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTestConnection = async () => {
    setDiagnostics(null);
    const cleanUrl = gasUrl.trim();
    if (!cleanUrl) {
      setDiagnostics({
        ok: false,
        submissionsSummary: '-',
        surveySummary: '-',
        errorDetail: 'Masukkan URL Web App Google Apps Script (/exec) terlebih dahulu.',
      });
      return;
    }
    setTesting(true);
    try {
      const [subRes, srvRes] = await Promise.allSettled([
        fetchLiveSubmissions(cleanUrl),
        fetchLiveSurveyData(cleanUrl, 'ALL'),
      ]);

      const submissionsSummary =
        subRes.status === 'fulfilled'
          ? `${subRes.value.length} catatan arsip terbaca`
          : `Error: ${subRes.reason instanceof Error ? subRes.reason.message : 'Gagal'}`;

      let surveySummary = '';
      let detectedFormat = '';
      let keyPreview: string[] = [];
      let rawJsonSnippet = '';
      let surveyOk = false;

      if (srvRes.status === 'fulfilled') {
        surveyOk = true;
        const r = srvRes.value;
        detectedFormat = r.detectedFormat;
        keyPreview = r.rawKeyPreview;
        rawJsonSnippet = r.rawJsonSnippet;
        if (r.detectedFormat === 'raw-rows') {
          surveySummary = `${r.responses.length} responden mentah terbaca`;
        } else if (r.detectedFormat === 'precomputed-summary' && r.precomputedAnalysis) {
          surveySummary = `Ringkasan teragregasi (${r.precomputedAnalysis.totalResponden} responden, 16 item)`;
        } else {
          surveySummary = '0 responden terbaca (GAS mengembalikan data kosong)';
        }
      } else {
        surveySummary = `Error: ${srvRes.reason instanceof Error ? srvRes.reason.message : 'Gagal'}`;
      }

      setDiagnostics({
        ok: subRes.status === 'fulfilled' && surveyOk,
        submissionsSummary,
        surveySummary,
        detectedFormat,
        keyPreview,
        rawJsonSnippet,
      });
    } catch (err) {
      setDiagnostics({
        ok: false,
        submissionsSummary: '-',
        surveySummary: '-',
        errorDetail: err instanceof Error ? err.message : 'Koneksi ke endpoint GAS gagal.',
      });
    } finally {
      setTesting(false);
    }
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(FULL_GAS_CODE_GS);
      setCopiedSnippet(true);
      window.setTimeout(() => setCopiedSnippet(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyAddonSnippet = async () => {
    try {
      await navigator.clipboard.writeText(ADDON_LAYANAN_DOGET_SNIPPET);
      setCopiedAddonSnippet(true);
      window.setTimeout(() => setCopiedAddonSnippet(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyShareLink = async () => {
    const cleanUrl = gasUrl.trim();
    if (!cleanUrl || !isAllowedGasUrl(cleanUrl)) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?gas=${encodeURIComponent(cleanUrl)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedShareLink(true);
      window.setTimeout(() => setCopiedShareLink(false), 3000);
    } catch {
      // ignore clipboard errors
    }
  };

    const hasUnsavedGasUrl = gasUrl.trim() !== settings.gasUrl.trim();
  const surveyPreviewUrl = gasUrl.trim()
    ? `${gasUrl.trim()}${gasUrl.trim().includes('?') ? '&' : '?'}action=getSurveyData&hubungan=ALL`
    : '';

  const toggleAllowedView = (viewKey: UserVisibleView) => {
    setUserAllowedViews((prev) => {
      if (prev.includes(viewKey)) {
        if (prev.length <= 1) return prev; // Keep at least 1 view enabled
        return prev.filter((k) => k !== viewKey);
      }
      return [...prev, viewKey];
    });
  };

  const toggleCategoryViews = (category: FormCategory) => {
    const catCodes = FORMS_CATALOG.filter((f) => f.category === category).map(
      (f) => f.code as UserVisibleView
    );
    const allSelected = catCodes.every((c) => userAllowedViews.includes(c));
    setUserAllowedViews((prev) => {
      if (allSelected) {
        const remaining = prev.filter((k) => !catCodes.includes(k));
        return remaining.length > 0 ? remaining : prev;
      }
      const next = [...prev];
      for (const c of catCodes) {
        if (!next.includes(c)) next.push(c);
      }
      return next;
    });
  };

  const handleCopyFocusFormLink = async (formCode: string) => {
    const url = `${window.location.origin}${window.location.pathname}?fokus=${encodeURIComponent(formCode)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedFocusCode(formCode);
      window.setTimeout(() => setCopiedFocusCode(null), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  if (userRole !== 'admin') {
    return (
      <div className="space-y-5 max-w-3xl">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                <span>Role Aktif: User</span>
              </div>
              <h1 className="mt-2 text-xl font-bold tracking-tight text-slate-900">
                Status Koneksi &amp; Hak Akses
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Anda masuk sebagai <strong>User</strong>. URL Google Apps Script dan parameter mutu dikelola terpusat oleh <strong>Admin</strong> agar seragam di seluruh perangkat.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleUpgrade()}
              disabled={upgrading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1E3A8A] bg-blue-50 hover:bg-blue-100 border border-blue-200 disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {upgrading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserCheck className="w-4 h-4" />
              )}
              <span>Masuk Admin (Google)</span>
            </button>
          </div>

          {serverAuthMode === 'server' && (
            <form
              onSubmit={handleUpgradeByPasscode}
              className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3"
            >
              <div className="text-xs font-bold text-slate-800">
                {adminConfigured
                  ? 'Masuk sebagai Admin dengan Sandi Khusus (Tanpa Akun Google)'
                  : 'Tetapkan Sandi Khusus Admin Pertama Kali'}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="password"
                  value={upgradePasscode}
                  onChange={(e) => setUpgradePasscode(e.target.value)}
                  placeholder={
                    adminConfigured
                      ? 'Masukkan sandi khusus Admin...'
                      : 'Buat sandi Admin (min. 6 karakter)...'
                  }
                  className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#065F46]"
                />
                {!adminConfigured && (
                  <input
                    type="password"
                    value={upgradeConfirmPasscode}
                    onChange={(e) => setUpgradeConfirmPasscode(e.target.value)}
                    placeholder="Ulangi sandi Admin..."
                    className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#065F46]"
                  />
                )}
                <button
                  type="submit"
                  disabled={passcodeUpgrading}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {passcodeUpgrading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <KeyRound className="w-3.5 h-3.5" />
                  )}
                  <span>{adminConfigured ? 'Masuk Admin' : 'Simpan & Masuk Admin'}</span>
                </button>
              </div>
            </form>
          )}

          {upgradeError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-900">
              {upgradeError}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Cloud className="w-4 h-4 text-[#065F46]" />
            <span>Status Konfigurasi Pusat (Cloud)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="text-slate-500 font-medium">Koneksi GAS Pusat</div>
              <div
                className={`mt-1 font-bold ${
                  settings.gasUrl.trim() ? 'text-[#065F46]' : 'text-amber-700'
                }`}
              >
                {settings.gasUrl.trim()
                  ? 'Aktif & Terhubung Otomatis'
                  : 'Belum Ditanam oleh Admin'}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="text-slate-500 font-medium">Target Sampel PDM (30%)</div>
              <div className="mt-1 font-bold font-mono text-slate-900">
                {Math.ceil(settings.totalSantriAktif * 0.3)} dari {settings.totalSantriAktif} santri
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80">
              <div className="text-slate-500 font-medium">Tahun Pelajaran Default</div>
              <div className="mt-1 font-bold font-mono text-slate-900">
                {settings.tahunPelajaranDefault}
              </div>
            </div>
          </div>
          {cloudSynced && cloudUpdatedAt && (
            <p className="text-[11px] text-slate-500">
              Sinkronisasi Cloud terakhir diperbarui:{' '}
              <span className="font-mono">{new Date(cloudUpdatedAt).toLocaleString('id-ID')}</span>
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-5 max-w-4xl">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1 font-semibold text-[#065F46] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
              <ShieldCheck className="w-3.5 h-3.5" />
              Role: Admin ({firebaseUser ? firebaseUser.email : 'Sandi Khusus'})
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Cloud className="w-3.5 h-3.5 text-[#1E3A8A]" />
              {firebaseUser
                ? cloudSynced
                  ? 'Tersinkron ke Database Cloud (Semua Perangkat)'
                  : 'Siap Ditanam ke Database Cloud'
                : 'Mode Sandi Khusus (Simpan ke Server Portal)'}
            </span>
          </div>
          <h1 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Pengaturan Admin &amp; Penanaman Kode GAS
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {firebaseUser
              ? 'URL Google Apps Script yang ditanam Admin di sini langsung tersimpan di Database Cloud dan otomatis terbaca oleh seluruh User di perangkat mana pun.'
              : 'Anda masuk sebagai Admin menggunakan Sandi Khusus. Perubahan konfigurasi disimpan di Server Portal untuk semua User.'}
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Tanam &amp; Publikasikan</span>
        </button>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {saveError && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-red-900 text-sm font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Koneksi Google Apps Script */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Koneksi Google Apps Script (Bebas CORS)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Semua request POST dikirim dengan header <code className="font-mono bg-slate-100 px-1 py-0.5 rounded">Content-Type: text/plain;charset=utf-8</code> agar tidak terkena preflight CORS error di browser.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            URL Web App Google Apps Script (berakhiran <code className="font-mono">/exec</code>)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={gasUrl}
              onChange={(e) => setGasUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
              className="flex-1 px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#065F46]/25 focus:border-[#065F46]"
            />
            <button
              type="button"
              onClick={handleTestConnection}
              disabled={testing}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-[#1E3A8A] bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wifi className="w-3.5 h-3.5" />}
              <span>Uji Koneksi &amp; Inspeksi JSON</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-60 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Simpan &amp; Sinkronkan</span>
            </button>
          </div>
          {hasUnsavedGasUrl && (
            <p className="mt-1.5 text-xs font-semibold text-amber-700">
              URL berubah dan belum disimpan — klik &ldquo;Simpan &amp; Sinkronkan&rdquo; agar Dashboard &amp; Form 04.16 menarik data dari URL ini.
            </p>
          )}
          {gasUrl.trim() && isAllowedGasUrl(gasUrl.trim()) && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2.5 text-[11px]">
              <button
                type="button"
                onClick={() => void handleCopyShareLink()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-[#065F46] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>
                  {copiedShareLink
                    ? 'Tautan Siap Pakai Tersalin!'
                    : 'Salin Tautan Portal Siap Pakai (untuk Device Lain)'}
                </span>
              </button>
              <span className="text-slate-500">
                Atau atur secret <code className="font-mono font-semibold text-slate-700">SIPM_GAS_URL</code> agar tetap terbaca meski server di-deploy ulang.
              </span>
            </div>
          )}
          {surveyPreviewUrl && (
            <div className="mt-1.5 text-[11px] text-slate-500">
              Cek langsung di tab browser:{' '}
              <a
                href={surveyPreviewUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[#1E3A8A] hover:underline break-all"
              >
                {surveyPreviewUrl}
              </a>
            </div>
          )}
        </div>

        {diagnostics && (
          <div
            className={`p-4 rounded-lg text-xs border space-y-2.5 ${
              diagnostics.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-red-50 border-red-200 text-red-950'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {diagnostics.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#065F46]" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
              )}
              <span>
                {diagnostics.errorDetail
                  ? diagnostics.errorDetail
                  : diagnostics.ok
                    ? 'Diagnostik Endpoint Google Apps Script Berhasil'
                    : 'Sebagian Endpoint Mengembalikan Error'}
              </span>
            </div>

            {!diagnostics.errorDetail && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div className="bg-white/80 rounded-md p-2.5 border border-black/5">
                  <div className="text-[11px] font-semibold text-slate-500">getSubmissions</div>
                  <div className="font-mono font-semibold text-slate-900 mt-0.5">
                    {diagnostics.submissionsSummary}
                  </div>
                </div>
                <div className="bg-white/80 rounded-md p-2.5 border border-black/5">
                  <div className="text-[11px] font-semibold text-slate-500">
                    getSurveyData {diagnostics.detectedFormat ? `(${diagnostics.detectedFormat})` : ''}
                  </div>
                  <div className="font-mono font-semibold text-slate-900 mt-0.5">
                    {diagnostics.surveySummary}
                  </div>
                </div>
              </div>
            )}

            {diagnostics.keyPreview && diagnostics.keyPreview.length > 0 && (
              <div className="pt-1 text-[11px]">
                <span className="font-semibold">Kolom / Kunci JSON Terdeteksi: </span>
                <span className="font-mono">{diagnostics.keyPreview.join(', ')}</span>
              </div>
            )}

            {diagnostics.rawJsonSnippet && (
              <details className="bg-white/90 rounded-md p-2.5 border border-black/10" open={diagnostics.detectedFormat === 'empty'}>
                <summary className="cursor-pointer font-semibold text-slate-800">
                  Respons JSON Mentah dari GAS (getSurveyData)
                </summary>
                <pre className="mt-2 text-[11px] font-mono overflow-x-auto text-slate-800 whitespace-pre-wrap">
                  {diagnostics.rawJsonSnippet}
                </pre>
              </details>
            )}
          </div>
        )}

        <details className="p-3.5 rounded-lg bg-emerald-50/70 border border-emerald-200/80 text-xs text-slate-700">
          <summary className="font-bold text-[#065F46] cursor-pointer">
            Tambahan Aman untuk Code.gs Lama (Tanpa Menghapus Kode Kop/Drive/IPA Anda)
          </summary>
          <p className="mt-2 text-slate-600 leading-relaxed">
            Jika <code className="font-mono font-semibold">Code.gs</code> Anda sudah berisi kode sebelumnya (<code className="font-mono">CONFIG</code>, <code className="font-mono">getSurveyAnalytics</code>, <code className="font-mono">exportToGoogleDoc</code> dengan logo/folder Drive), <strong>jangan timpa seluruh file</strong>. Cukup tempelkan potongan di bawah tepat di dalam <code className="font-mono font-semibold">function doGet(e)</code> lalu klik <strong>Deploy → Manage deployments → Edit → New version</strong>.
          </p>
          <div className="mt-2.5">
            <pre className="p-3 rounded-md bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto max-h-64">
              {ADDON_LAYANAN_DOGET_SNIPPET}
            </pre>
            <button
              type="button"
              onClick={handleCopyAddonSnippet}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-emerald-300 hover:bg-emerald-50 text-[#065F46] rounded-md cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedAddonSnippet ? 'Potongan Tambahan Tersalin!' : 'Salin Tambahan Aman doGet'}</span>
            </button>
          </div>
        </details>

        <details
          className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700"
          open={diagnostics?.detectedFormat === 'empty' || diagnostics?.ok === false}
        >
          <summary className="font-bold text-slate-900 cursor-pointer">
            Kode Lengkap Code.gs Siap Pakai (Untuk Setup Baru)
          </summary>
          <p className="mt-2 text-slate-600 leading-relaxed">
            Gunakan kode lengkap ini bila Anda membuat Apps Script baru dari nol. Salin ke <strong>Extensions → Apps Script</strong>, simpan, lalu pilih <strong>Deploy → Manage deployments → Edit → New version</strong>.
          </p>
          <div className="mt-2.5 relative">
            <pre className="p-3 rounded-md bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto max-h-80">
              {FULL_GAS_CODE_GS}
            </pre>
            <button
              type="button"
              onClick={handleCopySnippet}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 rounded-md cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedSnippet ? 'Kode Lengkap Tersalin!' : 'Salin Kode Lengkap Code.gs'}</span>
            </button>
          </div>
        </details>

        <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
            <div className="font-bold text-slate-800 mb-1">Endpoint GET yang digunakan</div>
            <ul className="space-y-1 font-mono text-[11px]">
              <li>?action=getSurveyData&amp;hubungan=ALL</li>
              <li>?action=getLayananSurveyData&amp;sheet=Jawaban%20Formulir%202</li>
              <li>?action=getSubmissions</li>
            </ul>
          </div>
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
            <div className="font-bold text-slate-800 mb-1">Endpoint POST (text/plain JSON)</div>
            <ul className="space-y-1 font-mono text-[11px]">
              <li>action: &quot;saveForm&quot;</li>
              <li>action: &quot;exportToGoogleDoc&quot; → {'{ docUrl, docName }'}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Parameter PDM: Jumlah Santri Aktif */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Parameter Standar PDM (Sampel 30% &amp; Periode)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Jumlah Total Santri Aktif (Putra + Putri)
            </label>
            <input
              type="number"
              min={1}
              value={totalSantriAktif}
              onChange={(e) => setTotalSantriAktif(Math.max(1, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
            <p className="mt-1.5 text-xs text-slate-500">
              Target sampel minimal 30% sesuai PDM Rev-01:{' '}
              <span className="font-mono font-bold text-[#065F46] tabular-nums">
                {targetMin30} responden
              </span>
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tahun Pelajaran Default
            </label>
            <input
              type="text"
              value={tahunPelajaranDefault}
              onChange={(e) => setTahunPelajaranDefault(e.target.value)}
              placeholder="2026/2027"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>
        </div>
      </div>

      {/* Kontrol Akses Menu Role User */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-emerald-50 text-[#065F46] shrink-0">
              <EyeOffIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Kontrol Akses Menu Role User (Sembunyikan Data Lain)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Atur formulir dan menu apa saja yang boleh dilihat saat staf/pengisi masuk menggunakan <strong>Password Portal (Role User)</strong>. Admin tetap melihat seluruh menu. Jangan lupa klik <strong>Tanam &amp; Publikasikan</strong> setelah mengubah.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-700 rounded-md shrink-0">
            {userAllowedViews.length} menu aktif untuk User
          </span>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setUserAllowedViews([...DEFAULT_USER_ALLOWED_VIEWS])}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              SUPERVISION_FORM_CODES.every((c) => userAllowedViews.includes(c)) &&
              userAllowedViews.length === SUPERVISION_FORM_CODES.length
                ? 'bg-[#065F46] text-white border-[#065F46]'
                : 'bg-emerald-50 text-[#065F46] border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            Hanya Supervisi &amp; Pemantauan (04.03–04.12)
          </button>
          <button
            type="button"
            onClick={() => setUserAllowedViews([...INPUT_ONLY_FORM_CODES])}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 cursor-pointer"
          >
            Semua Formulir Input (Tanpa Dashboard, Rekapan &amp; Arsip)
          </button>
          <button
            type="button"
            onClick={() => setUserAllowedViews([...ALL_USER_VISIBLE_VIEWS])}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg border bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 cursor-pointer"
          >
            Tampilkan Semua Menu
          </button>
        </div>

        {/* Executive & Analytics Toggles */}
        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Menu Analitik &amp; Arsip Pusat (Disarankan Tersembunyi dari User)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            {(
              [
                { key: 'dashboard', label: 'Dashboard Utama & KPI' },
                { key: 'layanan-survey', label: 'Rekapan Kepuasan Layanan' },
                { key: 'archive', label: 'Arsip & Riwayat Semua Dokumen' },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2 p-2 rounded-md bg-white border border-slate-200 cursor-pointer hover:border-slate-300"
              >
                <input
                  type="checkbox"
                  checked={userAllowedViews.includes(item.key)}
                  onChange={() => toggleAllowedView(item.key)}
                  className="rounded border-slate-300 text-[#065F46] focus:ring-[#065F46]"
                />
                <span className="font-medium text-slate-800">{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Grouped Forms Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(
            [
              'Supervisi & Pemantauan',
              'Akademik & Potensi Santri',
              'Penilaian Akhir Tahun',
              'Persepsi Pelanggan & Kuadran IPA',
            ] as FormCategory[]
          ).map((category) => {
            const items = FORMS_CATALOG.filter((f) => f.category === category);
            const allChecked = items.every((it) => userAllowedViews.includes(it.code));
            return (
              <div
                key={category}
                className="p-3.5 rounded-lg border border-slate-200 bg-white space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-900">{category}</span>
                  <button
                    type="button"
                    onClick={() => toggleCategoryViews(category)}
                    className="text-[11px] font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                  >
                    {allChecked ? 'Hapus Semua' : 'Pilih Semua'}
                  </button>
                </div>
                <div className="space-y-1.5">
                  {items.map((form) => {
                    const checked = userAllowedViews.includes(form.code);
                    const shortCode = form.code.replace('AIS-FRM-QLA.', '');
                    return (
                      <div
                        key={form.code}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <label className="flex items-center gap-2 min-w-0 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAllowedView(form.code)}
                            className="rounded border-slate-300 text-[#065F46] focus:ring-[#065F46] shrink-0"
                          />
                          <span className="font-mono text-[11px] text-slate-500 shrink-0">
                            {shortCode}
                          </span>
                          <span className="text-slate-700 truncate" title={form.shortTitle}>
                            {form.shortTitle}
                          </span>
                        </label>
                        {checked && (
                          <button
                            type="button"
                            onClick={() => void handleCopyFocusFormLink(form.code)}
                            title={`Salin link khusus agar User langsung membuka ${shortCode} saja`}
                            className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-[#065F46] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded shrink-0 cursor-pointer"
                          >
                            <Link2 className="w-2.5 h-2.5" />
                            <span>
                              {copiedFocusCode === form.code ? 'Tersalin' : 'Link Khusus'}
                            </span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Logo Institusi */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">Logo Institusi (Sidebar &amp; Kop 16 Dokumen)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Gunakan URL langsung logo Al-Andalus atau unggah file gambar lokal (PNG/JPG).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLogoUrl(DEFAULT_LOGO_URL)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Logo Default</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-24 h-24 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center p-2 shrink-0">
            <BrandLogo src={logoUrl} className="w-20 h-20 object-contain" />
          </div>
          <div className="flex-1 w-full space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">URL Gambar Logo</label>
              <input
                type="text"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Unggah Logo Lokal (PNG / JPG)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUploadLogo}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Sandi Khusus Admin Lain (Tanpa Akun Google / Firebase) */}
      {serverAuthMode === 'server' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-50 text-[#065F46] shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Sandi Khusus Admin Lain (Tanpa Akun Google/Firebase)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Admin lain (Mudir, Kepala Sekolah, Tim Mutu) dapat masuk sebagai Admin cukup menggunakan sandi khusus ini tanpa harus mendaftarkan akun Google atau UID Firebase.
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md shrink-0 ${
                adminConfigured
                  ? 'bg-emerald-50 text-[#065F46] border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {adminConfigured ? 'Aktif' : 'Belum Diatur'}
            </span>
          </div>

          {adminPwStatus && (
            <div
              className={`p-3 rounded-lg text-xs font-medium border ${
                adminPwStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {adminPwStatus.message}
            </div>
          )}

          {adminSource === 'env' ? (
            <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900">
              Sandi khusus Admin dikelola melalui variabel lingkungan <code className="font-mono font-semibold">SIPM_ADMIN_PASSWORD</code> di Secrets hosting.
            </div>
          ) : !adminConfigured ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Buat Sandi Khusus Admin (Min. 6 Karakter)
                  </label>
                  <input
                    type="password"
                    value={adminSetupPass}
                    onChange={(e) => setAdminSetupPass(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Masukkan sandi khusus Admin..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Konfirmasi Sandi Khusus Admin
                  </label>
                  <input
                    type="password"
                    value={adminSetupConfirm}
                    onChange={(e) => setAdminSetupConfirm(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Ulangi sandi khusus Admin..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => void handleSetupAdminPasscode()}
                  disabled={adminPwSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {adminPwSaving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <KeyRound className="w-3.5 h-3.5" />
                  )}
                  <span>Tetapkan Sandi Khusus Admin</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Sandi Admin Saat Ini
                  </label>
                  <input
                    type="password"
                    value={adminCurPass}
                    onChange={(e) => setAdminCurPass(e.target.value)}
                    autoComplete="current-password"
                    placeholder="Masukkan sandi Admin saat ini..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Sandi Admin Baru (Min. 6 Karakter)
                  </label>
                  <input
                    type="password"
                    value={adminNewPass}
                    onChange={(e) => setAdminNewPass(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Masukkan sandi Admin baru..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => void handleChangeAdminPasscode()}
                  disabled={adminPwSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {adminPwSaving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <KeyRound className="w-3.5 h-3.5" />
                  )}
                  <span>Perbarui Sandi Khusus Admin</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Manajemen Role Admin (Firebase UID) */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-blue-50 text-[#1E3A8A] shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Manajemen Akun Google Admin (Opsional via Firebase UID)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Akun utama <code className="font-mono font-semibold">{BOOTSTRAPPED_ADMIN_EMAIL}</code> selalu memiliki akses Admin Cloud. Jika tidak ingin memakai akun Google/Firebase, cukup gunakan <strong>Sandi Khusus Admin</strong> di atas.
            </p>
          </div>
        </div>

        {!firebaseUser ? (
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
            Pengelolaan daftar UID Firebase hanya tersedia saat masuk menggunakan Akun Google Admin utama (<code className="font-mono">{BOOTSTRAPPED_ADMIN_EMAIL}</code>).
          </div>
        ) : (
          <>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-slate-500">Akun Admin Aktif: </span>
                <span className="font-semibold text-slate-900">{firebaseUser.email}</span>
              </div>
              <div className="font-mono text-[11px] text-slate-600">UID: {firebaseUser.uid}</div>
            </div>

            {adminActionMsg && (
              <div
                className={`p-3 rounded-lg text-xs font-medium border ${
                  adminActionMsg.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border-red-200 text-red-900'
                }`}
              >
                {adminActionMsg.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={newAdminUid}
                onChange={(e) => setNewAdminUid(e.target.value)}
                placeholder="UID Firebase staf..."
                className="px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
              <input
                type="text"
                value={newAdminLabel}
                onChange={(e) => setNewAdminLabel(e.target.value)}
                placeholder="Label / Jabatan (mis. Kepala QA)"
                className="px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
              <button
                type="button"
                onClick={() => void handleAddAdmin()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Tambah Admin</span>
              </button>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-2.5 px-3">Admin / Jabatan</th>
                    <th className="py-2.5 px-3">UID Firebase</th>
                    <th className="py-2.5 px-3 w-20 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      Admin Utama ({BOOTSTRAPPED_ADMIN_EMAIL})
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">Terdaftar Otomatis</td>
                    <td className="py-2.5 px-3 text-center text-slate-400">Tetap</td>
                  </tr>
                  {adminsLoading ? (
                    <tr>
                      <td colSpan={3} className="py-3 px-3 text-center text-slate-500">
                        Memuat daftar admin...
                      </td>
                    </tr>
                  ) : (
                    admins.map((adm) => (
                      <tr key={adm.uid}>
                        <td className="py-2.5 px-3 font-medium text-slate-800">{adm.label}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">{adm.uid}</td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => void handleRemoveAdmin(adm.uid)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                            title="Hapus akses Admin"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Keamanan & Password Akses Portal (User) */}
      {authSource !== 'firebase' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-emerald-50 text-[#065F46] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Keamanan &amp; Password Portal (User)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {authSource === 'env'
                  ? 'Password akses User dikelola secara terpusat melalui Secret Server (SIPM_ACCESS_PASSWORD).'
                  : 'Password diverifikasi di sisi server (hash scrypt). Anda dapat mengganti password akses User kapan saja.'}
              </p>
            </div>
          </div>

          {authSource === 'env' ? (
            <div className="p-3.5 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-900">
              Password saat ini berasal dari konfigurasi variabel lingkungan <code className="font-mono font-semibold">SIPM_ACCESS_PASSWORD</code>. Untuk menggantinya, perbarui nilai Secret di pengaturan hosting Anda.
            </div>
          ) : (
            <div className="space-y-3">
              {pwStatus && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium border ${
                    pwStatus.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  {pwStatus.message}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Password Saat Ini
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    placeholder="Masukkan password saat ini..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Password Baru (Min. 6 Karakter)
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Masukkan password baru..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => void handleChangePassword()}
                  disabled={pwSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {pwSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
                  <span>Perbarui Password Akses</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
