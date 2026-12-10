import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  FileText,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { FORMS_CATALOG } from '../config/formsCatalog';
import { deleteLocalArchiveItem, fetchLiveSubmissions } from '../services/gasApi';
import { AppSettings, ArchiveRecord, NavView } from '../types/sipm';

interface ArchiveViewProps {
  settings: AppSettings;
  records: ArchiveRecord[];
  onRefreshLocal: () => void;
  onMergeCloudRecords: (cloudRecords: ArchiveRecord[]) => void;
  onNavigate: (view: NavView) => void;
}

export function ArchiveView({
  settings,
  records,
  onRefreshLocal,
  onMergeCloudRecords,
  onNavigate,
}: ArchiveViewProps) {
  const [query, setQuery] = useState('');
  const [formFilter, setFormFilter] = useState<string>('ALL');
  const [loadingCloud, setLoadingCloud] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [cloudStatus, setCloudStatus] = useState<string | null>(null);

  const handleFetchCloud = async () => {
    setCloudError(null);
    setCloudStatus(null);
    if (!settings.gasUrl.trim()) {
      setCloudError('URL Google Apps Script belum diatur di menu Pengaturan Backend.');
      return;
    }
    setLoadingCloud(true);
    try {
      const cloudList = await fetchLiveSubmissions(settings.gasUrl);
      onMergeCloudRecords(cloudList);
      setCloudStatus(`Sinkronisasi selesai: ${cloudList.length} riwayat ditemukan di Google Sheets.`);
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Gagal menarik riwayat dokumen.');
    } finally {
      setLoadingCloud(false);
    }
  };

  const handleDeleteLocal = (id: string) => {
    deleteLocalArchiveItem(id);
    onRefreshLocal();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((rec) => {
      if (formFilter !== 'ALL' && rec.formCode !== formFilter) return false;
      if (!q) return true;
      return (
        rec.formCode.toLowerCase().includes(q) ||
        rec.formTitle.toLowerCase().includes(q) ||
        rec.ringkasan.toLowerCase().includes(q) ||
        rec.periode.toLowerCase().includes(q)
      );
    });
  }, [records, query, formFilter]);

  const formatTimestamp = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Arsip Mutu · Riwayat Simpan &amp; Ekspor Google Docs
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Arsip &amp; Riwayat Dokumen
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Menampilkan seluruh formulir yang telah disimpan serta tautan langsung Google Docs yang telah diterbitkan.
          </p>
        </div>

        <button
          type="button"
          onClick={handleFetchCloud}
          disabled={loadingCloud}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loadingCloud ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          <span>Sinkronkan dari Google Sheets</span>
        </button>
      </div>

      {cloudError && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-900 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{cloudError}</span>
          </div>
          {!settings.gasUrl && (
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="font-bold underline cursor-pointer shrink-0"
            >
              Atur Backend
            </button>
          )}
        </div>
      )}

      {cloudStatus && (
        <div className="px-4 py-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900 text-xs font-medium">
          {cloudStatus}
        </div>
      )}

      {/* Filter & Search */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kode form, periode, atau ringkasan..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
          />
        </div>

        <select
          value={formFilter}
          onChange={(e) => setFormFilter(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-[#065F46]"
        >
          <option value="ALL">Semua Kode Formulir</option>
          {FORMS_CATALOG.map((f) => (
            <option key={f.code} value={f.code}>
              {f.code} — {f.shortTitle}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">Belum Ada Riwayat Dokumen</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
              Simpan data pada salah satu dari 16 formulir atau lakukan Export ke Google Docs untuk mencatat arsip secara otomatis di sini.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg cursor-pointer"
            >
              Pilih Formulir di Dashboard
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 px-4 w-40">Waktu</th>
                  <th className="py-3 px-4 w-44">Kode Form</th>
                  <th className="py-3 px-4 w-28">Periode</th>
                  <th className="py-3 px-4">Ringkasan Hasil</th>
                  <th className="py-3 px-4 w-28 text-center">Sumber</th>
                  <th className="py-3 px-4 w-44 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                      {formatTimestamp(rec.timestamp)}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onNavigate(rec.formCode)}
                        className="font-mono font-semibold text-[#065F46] hover:underline cursor-pointer text-left"
                      >
                        {rec.formCode}
                      </button>
                      <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                        {rec.formTitle}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">{rec.periode}</td>
                    <td className="py-3 px-4 text-slate-800">{rec.ringkasan}</td>
                    <td className="py-3 px-4 text-center text-[11px] font-semibold">
                      <span className={rec.source === 'cloud' ? 'text-[#065F46]' : 'text-slate-500'}>
                        {rec.source === 'cloud' ? 'Cloud Sheets' : 'Lokal'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {rec.docUrl ? (
                          <a
                            href={rec.docUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#1E40AF] rounded-md whitespace-nowrap"
                          >
                            <span>Buka Docs</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onNavigate(rec.formCode)}
                            className="text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                          >
                            Buka Form
                          </button>
                        )}
                        {rec.source === 'local' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteLocal(rec.id)}
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                            aria-label="Hapus arsip lokal"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
