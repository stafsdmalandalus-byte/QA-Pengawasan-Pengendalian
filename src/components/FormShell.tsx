import { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Loader2,
  Printer,
  Save,
  Settings,
  X,
  AlertCircle,
} from 'lucide-react';
import { FORM_BY_CODE } from '../config/formsCatalog';
import { exportFormToGoogleDoc, saveFormToBackend } from '../services/gasApi';
import { AppSettings, DocExportPayload, FormCode, NavView } from '../types/sipm';
import { OfficialDocumentView } from './OfficialDocumentView';

interface FormShellProps {
  formCode: FormCode;
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  buildDocPayload: () => DocExportPayload;
  buildSaveData: () => { periode: string; ringkasan: string; data: unknown };
  children: React.ReactNode;
  extraPrintVisual?: React.ReactNode;
  extraToolbarActions?: React.ReactNode;
  onArchiveUpdated?: () => void;
}

export function FormShell({
  formCode,
  settings,
  onNavigate,
  buildDocPayload,
  buildSaveData,
  children,
  extraPrintVisual,
  extraToolbarActions,
  onArchiveUpdated,
}: FormShellProps) {
  const catalog = FORM_BY_CODE[formCode];
  const [activeTab, setActiveTab] = useState<'input' | 'preview'>('input');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [docModal, setDocModal] = useState<{
    mode: 'success' | 'needsConfig' | 'error';
    docUrl?: string;
    docName?: string;
    errorMessage?: string;
  } | null>(null);

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const saveInfo = buildSaveData();
      const result = await saveFormToBackend(settings.gasUrl, {
        action: 'saveForm',
        formCode,
        formTitle: catalog.fullTitle,
        periode: saveInfo.periode,
        ringkasan: saveInfo.ringkasan,
        data: saveInfo.data,
      });
      onArchiveUpdated?.();
      if (result.savedToCloud) {
        showToast('success', 'Data formulir berhasil disimpan ke Google Sheets & Arsip.');
      } else {
        showToast(
          'info',
          'Data disimpan di Arsip Lokal perangkat. Hubungkan URL Google Apps Script di Pengaturan untuk sinkronisasi cloud.'
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan data formulir.';
      showToast('error', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleExportDoc = async () => {
    if (!settings.gasUrl.trim()) {
      setDocModal({ mode: 'needsConfig' });
      return;
    }
    setExporting(true);
    try {
      const payload = buildDocPayload();
      const result = await exportFormToGoogleDoc(settings.gasUrl, payload);
      onArchiveUpdated?.();
      setDocModal({
        mode: 'success',
        docUrl: result.docUrl,
        docName: result.docName,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengekspor ke Google Docs.';
      setDocModal({ mode: 'error', errorMessage: msg });
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    if (activeTab !== 'preview') {
      setActiveTab('preview');
      window.setTimeout(() => {
        window.print();
      }, 150);
    } else {
      window.print();
    }
  };

  const docPayload = activeTab === 'preview' ? buildDocPayload() : null;

  return (
    <div className="space-y-5">
      {/* === HEADER FORM & ACTIONS (HIDDEN ON PRINT) === */}
      <div className="no-print bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
              <span className="font-mono font-semibold text-[#065F46]">{catalog.code}</span>
              <span aria-hidden="true">·</span>
              <span>Revisi {catalog.revisi}</span>
              <span aria-hidden="true">·</span>
              <span>Terbit {catalog.tanggalTerbit}</span>
              <span aria-hidden="true">·</span>
              <span>{catalog.category}</span>
            </div>
            <h1 className="mt-1.5 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {catalog.shortTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-3xl">
              {catalog.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {extraToolbarActions}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>{saving ? 'Menyimpan...' : 'Simpan Data'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportDoc}
              disabled={exporting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
              <span>{exporting ? 'Membuat Docs...' : 'Export ke Google Docs'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>

        {/* 2-Tab Mode Switcher */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveTab('input')}
              className={`inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'input'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Mode Input / Analisis</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Pratinjau Dokumen Resmi</span>
            </button>
          </div>

          <div className="text-xs text-slate-500">
            {activeTab === 'preview'
              ? 'Format A4 resmi sesuai Kop Surat Word Pesantren Islam Internasional Al-Andalus'
              : 'Skor, rata-rata, dan predikat dihitung otomatis secara real-time'}
          </div>
        </div>
      </div>

      {/* Inline Toast Feedback */}
      {toast && (
        <div
          className={`no-print flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-sm ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : toast.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-blue-50 border-blue-200 text-blue-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* === TAB CONTENT === */}
      {activeTab === 'input' ? (
        <div className="no-print">{children}</div>
      ) : (
        docPayload && (
          <OfficialDocumentView
            doc={docPayload}
            logoUrl={settings.logoUrl}
            extraVisualSlot={extraPrintVisual}
          />
        )
      )}

      {/* === GOOGLE DOCS EXPORT MODAL === */}
      {docModal && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {docModal.mode === 'success' ? (
                  <div className="p-2 rounded-lg bg-emerald-50 text-[#065F46]">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                ) : docModal.mode === 'needsConfig' ? (
                  <div className="p-2 rounded-lg bg-blue-50 text-[#1E3A8A]">
                    <Settings className="w-5 h-5" />
                  </div>
                ) : (
                  <div className="p-2 rounded-lg bg-red-50 text-red-700">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                )}
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {docModal.mode === 'success'
                      ? 'Google Docs Berhasil Dibuat'
                      : docModal.mode === 'needsConfig'
                        ? 'Backend Google Apps Script Belum Diatur'
                        : 'Gagal Export ke Google Docs'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{catalog.code}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDocModal(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 text-sm text-slate-600 leading-relaxed">
              {docModal.mode === 'success' && (
                <>
                  Dokumen resmi <span className="font-semibold text-slate-900">{docModal.docName}</span> telah
                  dibuat di Google Drive dan dicatat di Arsip Dokumen.
                </>
              )}
              {docModal.mode === 'needsConfig' && (
                <>
                  Untuk mengekspor dokumen langsung ke Google Docs, masukkan URL Web App Google Apps Script
                  (<code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">/exec</code>) di menu
                  Pengaturan Backend terlebih dahulu. Anda juga dapat langsung mencetak ke PDF sekarang.
                </>
              )}
              {docModal.mode === 'error' && (
                <p className="text-red-700">{docModal.errorMessage}</p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDocModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
              >
                Tutup
              </button>

              {docModal.mode === 'success' && docModal.docUrl && (
                <a
                  href={docModal.docUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg"
                >
                  <span>Buka Google Docs</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              {docModal.mode === 'needsConfig' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setDocModal(null);
                      handlePrint();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDocModal(null);
                      onNavigate('settings');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Buka Pengaturan</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
