import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  MessageSquare,
  Printer,
  RefreshCw,
  Table2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  buildSampleRecapFromCatalog,
  LAYANAN_INSTRUMENT_META,
} from '../config/layananSurveyCatalog';
import {
  AppSettings,
  LayananInstrumentKey,
  LayananSurveyRecapResult,
  NavView,
  SurveySyncStatus,
} from '../types/sipm';
import { ADDON_LAYANAN_DOGET_SNIPPET } from './SettingsView';

interface LayananSurveyRecapViewProps {
  settings: AppSettings;
  liveRecap: LayananSurveyRecapResult | null;
  syncStatus: SurveySyncStatus;
  syncError: string | null;
  onRefreshLive: () => void;
  onNavigate: (view: NavView) => void;
}

function getScoreBadgeClasses(avg: number): string {
  if (avg >= 3.26) return 'bg-emerald-50 text-[#065F46] border-emerald-200';
  if (avg >= 2.51) return 'bg-blue-50 text-[#1E3A8A] border-blue-200';
  if (avg >= 1.76) return 'bg-amber-50 text-amber-800 border-amber-200';
  return 'bg-red-50 text-red-800 border-red-200';
}

function getBarColor(avg: number): string {
  if (avg >= 3.26) return '#059669';
  if (avg >= 2.51) return '#2563EB';
  if (avg >= 1.76) return '#D97706';
  return '#DC2626';
}

export function LayananSurveyRecapView({
  settings,
  liveRecap,
  syncStatus,
  syncError,
  onRefreshLive,
  onNavigate,
}: LayananSurveyRecapViewProps) {
  const [sampleInstrument, setSampleInstrument] =
    useState<LayananInstrumentKey>('asrama_santriwati');
  const [selectedAspect, setSelectedAspect] = useState<string>('ALL');
  const [copiedCode, setCopiedCode] = useState(false);

  const hasLiveData = Boolean(liveRecap && !liveRecap.isDemoSample && liveRecap.items.length > 0);
  const recap: LayananSurveyRecapResult = useMemo(() => {
    if (hasLiveData && liveRecap) return liveRecap;
    return buildSampleRecapFromCatalog(sampleInstrument);
  }, [hasLiveData, liveRecap, sampleInstrument]);

  const filteredItems = useMemo(() => {
    if (selectedAspect === 'ALL') return recap.items;
    return recap.items.filter((it) => it.aspect === selectedAspect);
  }, [recap.items, selectedAspect]);

  const priorityItems = useMemo(
    () =>
      [...recap.items]
        .filter((it) => it.avgScore > 0 && it.avgScore < 2.51)
        .sort((a, b) => a.avgScore - b.avgScore),
    [recap.items]
  );

  const topItems = useMemo(
    () =>
      [...recap.items]
        .filter((it) => it.avgScore >= 3.0)
        .sort((a, b) => b.avgScore - a.avgScore)
        .slice(0, 5),
    [recap.items]
  );

  const aspectChartData = useMemo(
    () =>
      recap.aspects.map((asp) => ({
        name: asp.aspect,
        avgScore: asp.avgScore,
        indexPercent: asp.indexPercent,
        itemCount: asp.itemCount,
      })),
    [recap.aspects]
  );

  const handleCopyCodeGs = async () => {
    try {
      await navigator.clipboard.writeText(ADDON_LAYANAN_DOGET_SNIPPET);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleExportCsv = () => {
    const header = [
      'No',
      'Aspek Layanan',
      'Sub-Aspek',
      'Pernyataan',
      'Sangat Tidak Puas (1)',
      'Tidak Puas (2)',
      'Puas (3)',
      'Sangat Puas (4)',
      'Responden Valid',
      'Rata-rata (1-4)',
      'Indeks (%)',
      'Predikat',
    ];
    const escapeCsv = (val: string | number) => {
      const s = String(val ?? '');
      return `"${s.replace(/"/g, '""')}"`;
    };
    const lines = [
      header.map(escapeCsv).join(','),
      ...filteredItems.map((it) =>
        [
          it.index,
          it.aspect,
          it.subAspect || '-',
          it.pernyataan,
          it.counts[1],
          it.counts[2],
          it.counts[3],
          it.counts[4],
          it.totalValid,
          it.avgScore.toFixed(2),
          `${it.indexPercent.toFixed(1)}%`,
          it.predikat,
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekapan_Kepuasan_Layanan_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const needsCodeGsUpdate =
    Boolean(syncError) &&
    /action tidak dikenal|getLayananSurveyData|sheet.*tidak ditemukan/i.test(syncError || '');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#065F46] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
              <Table2 className="w-3.5 h-3.5" />
              Sheet: {recap.sheetName}
            </span>
            <span>·</span>
            <span>Skala 1–4 (Sangat Tidak Puas s.d. Sangat Puas)</span>
            {recap.isDemoSample && (
              <>
                <span>·</span>
                <span className="font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                  Contoh Referensi PDF
                </span>
              </>
            )}
          </div>
          <h1 className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Rekapan Survei Kepuasan Layanan Pesantren
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Rekapitulasi otomatis hasil kuesioner layanan pesantren dari tab{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              Jawaban Formulir 2
            </code>{' '}
            (tampilan analitik non-formulir resmi).
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefreshLive}
            disabled={syncStatus === 'loading' || !settings.gasUrl.trim()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
          >
            {syncStatus === 'loading' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>Tarik Live Sheet</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak</span>
          </button>
        </div>
      </div>

      {/* Status Notice / Code.gs Update Banner */}
      {!settings.gasUrl.trim() && (
        <div className="no-print p-4 rounded-xl border border-amber-200 bg-amber-50/80 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <strong>URL Google Apps Script belum terpasang.</strong> Saat ini menampilkan contoh rekapan berdasarkan dokumen kuesioner PDF.
          </div>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="px-3 py-1.5 font-semibold bg-white border border-amber-300 hover:bg-amber-100 rounded-lg shrink-0 cursor-pointer"
          >
            Buka Pengaturan / Status
          </button>
        </div>
      )}

      {syncStatus === 'error' && syncError && (
        <div className="no-print p-4 rounded-xl border border-red-200 bg-red-50 text-xs text-red-950 space-y-2.5">
          <div className="flex items-start gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-700 mt-0.5" />
            <div>
              <div>Gagal menarik data live sheet &ldquo;Jawaban Formulir 2&rdquo;: {syncError}</div>
              {needsCodeGsUpdate && (
                <p className="mt-1 font-normal text-red-900">
                  Skrip <code className="font-mono font-semibold">Code.gs</code> Anda perlu diperbarui agar mengenali{' '}
                  <code className="font-mono font-semibold">action=getLayananSurveyData</code> untuk membaca tab{' '}
                  <code className="font-mono font-semibold">Jawaban Formulir 2</code>. Salin kode terbaru di bawah ke Apps Script lalu Deploy New Version.
                </p>
              )}
            </div>
          </div>
          {needsCodeGsUpdate && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyCodeGs()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-red-300 hover:bg-red-100 text-red-900 rounded-md cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedCode ? 'Tambahan doGet Tersalin!' : 'Salin Tambahan Aman doGet (Code.gs Lama Tetap Aman)'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="px-3 py-1.5 text-xs font-semibold bg-red-800 text-white hover:bg-red-900 rounded-md cursor-pointer"
              >
                Lihat Panduan di Pengaturan
              </button>
            </div>
          )}
        </div>
      )}

      {syncStatus === 'empty' && settings.gasUrl.trim() && (
        <div className="no-print p-4 rounded-xl border border-blue-200 bg-blue-50 text-xs text-blue-950">
          Sheet <strong>Jawaban Formulir 2</strong> terhubung, namun belum ada baris jawaban responden. Menampilkan contoh struktur referensi dari PDF kuesioner.
        </div>
      )}

      {/* Sample Instrument Switcher (only shown when viewing PDF reference preview) */}
      {recap.isDemoSample && (
        <div className="no-print bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
          <div className="text-xs font-semibold text-slate-700">
            Pratinjau Struktur Kuesioner Referensi PDF (otomatis menyesuaikan kolom asli saat sheet &ldquo;Jawaban Formulir 2&rdquo; terisi):
          </div>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(LAYANAN_INSTRUMENT_META) as LayananInstrumentKey[]).map((key) => {
              const meta = LAYANAN_INSTRUMENT_META[key];
              const active = sampleInstrument === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSampleInstrument(key);
                    setSelectedAspect('ALL');
                  }}
                  className={`px-3 py-2 rounded-lg text-left border text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#065F46] text-white border-[#065F46]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="font-semibold">{meta.label}</div>
                  <div className={`text-[10px] mt-0.5 ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                    {meta.badge}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Responden</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {recap.totalResponden}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {recap.isDemoSample ? 'Data sampel dokumen PDF' : `Baris valid dari ${recap.sheetName}`}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Rata-rata Kepuasan Keseluruhan</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-[#065F46]">
              {recap.overallAvg.toFixed(2)}
            </span>
            <span className="text-xs text-slate-400 font-mono">/ 4.00</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {recap.items.length} butir pernyataan dinilai
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Indeks Kepuasan Layanan</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-[#1E3A8A]">
            {recap.overallPercent.toFixed(1)}%
          </div>
          <div className="mt-1.5">
            <span
              className={`inline-block px-2 py-0.5 text-[11px] font-semibold border rounded ${getScoreBadgeClasses(
                recap.overallAvg
              )}`}
            >
              Predikat: {recap.overallPredikat}
            </span>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Butir Perlu Perhatian (&lt; 2.51)</div>
          <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-amber-700">
            {priorityItems.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Dari {recap.aspects.length} aspek layanan pesantren
          </div>
        </div>
      </div>

      {/* Aspect Recap Chart + Aspect Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#065F46]" />
                <span>Rata-rata Skor per Aspek Layanan (Skala 1–4)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Batas standar Puas minimal 2.51 · Sangat Puas mulai 3.26
              </p>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={aspectChartData}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" domain={[0, 4]} ticks={[1, 2, 3, 4]} tick={{ fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip
                  formatter={(value) => [`${Number(value).toFixed(2)} / 4.00`, 'Rata-rata']}
                  contentStyle={{
                    fontSize: '12px',
                    borderRadius: '8px',
                    borderColor: '#E2E8F0',
                  }}
                />
                <Bar dataKey="avgScore" radius={[0, 6, 6, 0]} barSize={24}>
                  {aspectChartData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={getBarColor(entry.avgScore)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Ringkasan per Aspek */}
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Ringkasan Nilai per Aspek</h2>
          <div className="space-y-2.5 max-h-[305px] overflow-y-auto pr-1">
            {recap.aspects.map((asp) => (
              <button
                key={asp.aspect}
                type="button"
                onClick={() =>
                  setSelectedAspect((prev) => (prev === asp.aspect ? 'ALL' : asp.aspect))
                }
                className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  selectedAspect === asp.aspect
                    ? 'border-[#065F46] bg-emerald-50/50'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{asp.aspect}</span>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-semibold border rounded ${getScoreBadgeClasses(
                      asp.avgScore
                    )}`}
                  >
                    {asp.avgScore.toFixed(2)} ({asp.indexPercent.toFixed(0)}%)
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, asp.indexPercent)}%`,
                      backgroundColor: getBarColor(asp.avgScore),
                    }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{asp.itemCount} butir pernyataan</span>
                  <span>{asp.predikat}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Priority & Strength Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-800">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Prioritas Perbaikan (Skor &lt; 2.51 / Tidak Puas)</span>
          </div>
          {priorityItems.length === 0 ? (
            <p className="text-xs text-slate-500">
              Tidak ada pernyataan dengan rata-rata skor di bawah 2.51.
            </p>
          ) : (
            <ul className="space-y-2">
              {priorityItems.map((it) => (
                <li
                  key={it.columnKey}
                  className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/80 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900">{it.pernyataan}</div>
                    <div className="text-[11px] text-slate-600">
                      {it.aspect}
                      {it.subAspect ? ` · ${it.subAspect}` : ''}
                    </div>
                  </div>
                  <span className="font-mono font-bold text-amber-900 shrink-0">
                    {it.avgScore.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#065F46]">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Layanan dengan Skor Tertinggi</span>
          </div>
          <ul className="space-y-2">
            {topItems.map((it) => (
              <li
                key={it.columnKey}
                className="p-2.5 rounded-lg bg-emerald-50/60 border border-emerald-200/70 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900">{it.pernyataan}</div>
                  <div className="text-[11px] text-slate-600">
                    {it.aspect}
                    {it.subAspect ? ` · ${it.subAspect}` : ''}
                  </div>
                </div>
                <span className="font-mono font-bold text-[#065F46] shrink-0">
                  {it.avgScore.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Detailed Recap Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tabel Rekapan Detail Per Pernyataan
            </h2>
            <p className="text-xs text-slate-500">
              Distribusi responden skala 1 (STP), 2 (TP), 3 (P), 4 (SP) dan rata-rata skor.
            </p>
          </div>
          <div className="no-print flex items-center gap-2">
            <label className="text-xs font-semibold text-slate-600">Filter Aspek:</label>
            <select
              value={selectedAspect}
              onChange={(e) => setSelectedAspect(e.target.value)}
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#065F46]"
            >
              <option value="ALL">Semua Aspek ({recap.items.length})</option>
              {recap.aspects.map((asp) => (
                <option key={asp.aspect} value={asp.aspect}>
                  {asp.aspect} ({asp.itemCount})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-2.5 px-3 w-10 text-center">No</th>
                <th className="py-2.5 px-3 w-44">Aspek Layanan</th>
                <th className="py-2.5 px-3">Pernyataan</th>
                <th className="py-2.5 px-2 w-12 text-center" title="Sangat Tidak Puas (1)">
                  1
                </th>
                <th className="py-2.5 px-2 w-12 text-center" title="Tidak Puas (2)">
                  2
                </th>
                <th className="py-2.5 px-2 w-12 text-center" title="Puas (3)">
                  3
                </th>
                <th className="py-2.5 px-2 w-12 text-center" title="Sangat Puas (4)">
                  4
                </th>
                <th className="py-2.5 px-3 w-20 text-center">Rata-rata</th>
                <th className="py-2.5 px-3 w-20 text-center">Indeks</th>
                <th className="py-2.5 px-3 w-32 text-center">Predikat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.map((it) => (
                <tr key={`${it.index}-${it.columnKey}`} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-3 text-center font-mono text-slate-500">{it.index}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-slate-800">{it.aspect}</div>
                    {it.subAspect && (
                      <div className="text-[11px] text-slate-500">{it.subAspect}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-slate-800 leading-relaxed">{it.pernyataan}</td>
                  <td className="py-2.5 px-2 text-center font-mono tabular-nums text-red-700">
                    {it.counts[1]}
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono tabular-nums text-amber-700">
                    {it.counts[2]}
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono tabular-nums text-blue-700">
                    {it.counts[3]}
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono tabular-nums text-emerald-700">
                    {it.counts[4]}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold tabular-nums text-slate-900">
                    {it.avgScore.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono tabular-nums text-slate-700">
                    {it.indexPercent.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <span
                      className={`inline-block px-2 py-0.5 text-[11px] font-semibold border rounded ${getScoreBadgeClasses(
                        it.avgScore
                      )}`}
                    >
                      {it.predikat}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feedback / Saran Terbuka (jika ada kolom Saran/Masukan di sheet) */}
      {recap.feedback.length > 0 && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <MessageSquare className="w-4 h-4 text-[#1E3A8A]" />
            <span>Catatan, Kritik &amp; Saran Responden ({recap.feedback.length})</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recap.feedback.map((fb) => (
              <div
                key={fb.id}
                className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2 font-semibold text-slate-800">
                  <span>{fb.responden}</span>
                  {fb.unit && <span className="text-[11px] text-slate-500">{fb.unit}</span>}
                </div>
                <p className="text-slate-700 leading-relaxed">{fb.catatan}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
