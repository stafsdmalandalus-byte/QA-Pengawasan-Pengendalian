import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  LabelList,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FORM_BY_CODE, formatIndonesianDate } from '../../config/formsCatalog';
import { computeIPAAnalysis, fetchLiveSurveyData, QUADRANT_META } from '../../services/gasApi';
import {
  AppSettings,
  DocExportPayload,
  IPAAnalysisSummary,
  IPAQuadrant,
  IPAStatementResult,
  NavView,
  SurveyFeedbackEntry,
  SurveyResponse,
  SurveySyncStatus,
} from '../../types/sipm';
import { FormShell } from '../FormShell';

interface Form0416Props {
  settings: AppSettings;
  surveyData: SurveyResponse[];
  precomputedAnalysis: IPAAnalysisSummary | null;
  precomputedFeedback: SurveyFeedbackEntry[];
  rawKeyPreview: string[];
  rawJsonSnippet: string;
  isLiveSurveyData: boolean;
  surveySyncStatus: SurveySyncStatus;
  surveySyncError: string | null;
  onRefreshLive: () => Promise<void>;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

const HUBUNGAN_FILTERS = ['ALL', 'Wali Santri', 'Santri/Wati', 'Tenaga Pendidik', 'Lainnya'] as const;

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: IPAStatementResult }>;
}

function IPAChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  const meta = QUADRANT_META[item.kuadran];
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3.5 max-w-xs text-xs">
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-mono font-bold text-slate-900">Item #{item.no}</span>
        <span className="font-semibold" style={{ color: meta.color }}>
          Kuadran {item.kuadran}
        </span>
      </div>
      <div className="text-[11px] font-medium text-slate-500 mb-1">{item.dimensi}</div>
      <p className="text-slate-800 leading-snug mb-2.5">{item.pernyataan}</p>
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 font-mono tabular-nums">
        <div>
          <span className="block text-[10px] text-slate-500">Kepuasan (X)</span>
          <span className="font-bold text-slate-900">{item.avgKepuasan.toFixed(2)}</span>
        </div>
        <div>
          <span className="block text-[10px] text-slate-500">Kepentingan (Y)</span>
          <span className="font-bold text-slate-900">{item.avgKepentingan.toFixed(2)}</span>
        </div>
        <div>
          <span className="block text-[10px] text-slate-500">Gap (X-Y)</span>
          <span className={`font-bold ${item.gap < 0 ? 'text-red-700' : 'text-emerald-700'}`}>
            {item.gap > 0 ? `+${item.gap.toFixed(2)}` : item.gap.toFixed(2)}
          </span>
        </div>
      </div>
      <div className="mt-2 pt-1.5 border-t border-slate-100 text-[11px] font-semibold" style={{ color: meta.color }}>
        {meta.shortLabel}
      </div>
    </div>
  );
}

function generateAutoConclusion(analysis: IPAAnalysisSummary): {
  kesimpulan: string;
  rekomendasi: string;
} {
  if (analysis.totalResponden === 0 || analysis.items.length === 0) {
    return {
      kesimpulan: 'Belum ada data responden yang tersedia untuk dianalisis pada periode ini.',
      rekomendasi: 'Tarik data survei dari Google Sheets atau pastikan responden telah mengisi kuesioner Form 04.15.',
    };
  }

  const q1 = analysis.byQuadrant.I;
  const q4 = analysis.byQuadrant.IV;

  const q1Nums = q1.map((i) => `#${i.no}`).join(', ') || '-';
  const q4Nums = q4.map((i) => `#${i.no}`).join(', ') || '-';

  const kesimpulan =
    `Berdasarkan rekapitulasi ${analysis.totalResponden} responden, rata-rata tingkat kepuasan pelanggan (X) sebesar ${analysis.grandMeanX.toFixed(2)} dan rata-rata tingkat kepentingan (Y) sebesar ${analysis.grandMeanY.toFixed(2)} (skala 1–5). ` +
    `Terdapat ${q1.length} indikator berada di Kuadran I — Pertahankan Kualitas (${q1Nums}), yang menunjukkan kekuatan utama layanan pesantren. ` +
    `Sementara itu, terdapat ${q4.length} indikator berada di Kuadran IV — Perbaikan Prioritas Utama (${q4Nums}) yang memiliki tingkat kepentingan tinggi namun kepuasannya masih di bawah rata-rata.`;

  const q4Bullets =
    q4.length > 0
      ? q4
          .map(
            (item, idx) =>
              `${idx + 1}. [Item #${item.no} — ${item.dimensi}] ${item.pernyataan} (Kepuasan ${item.avgKepuasan.toFixed(2)} vs Kepentingan ${item.avgKepentingan.toFixed(2)}).`
          )
          .join('\n')
      : 'Seluruh indikator berkepentingan tinggi telah melampaui rata-rata kepuasan. Pertahankan konsistensi mutu layanan.';

  const rekomendasi =
    `Fokus Rencana Tindak Lanjut Manajemen Mutu (Prioritas Kuadran IV):\n${q4Bullets}\n\n` +
    `Pertahankan standar layanan prima pada indikator Kuadran I (${q1Nums}) serta lakukan evaluasi efektivitas sumber daya secara berkala pada indikator Kuadran II.`;

  return { kesimpulan, rekomendasi };
}

export function Form0416({
  settings,
  surveyData,
  precomputedAnalysis,
  precomputedFeedback,
  rawKeyPreview,
  rawJsonSnippet,
  isLiveSurveyData,
  surveySyncStatus,
  surveySyncError,
  onRefreshLive,
  onNavigate,
  onArchiveUpdated,
}: Form0416Props) {
  const formCode = 'AIS-FRM-QLA.04.16';
  const catalog = FORM_BY_CODE[formCode];

  const [periode, setPeriode] = useState(settings.tahunPelajaranDefault);
  const [hubunganFilter, setHubunganFilter] = useState<(typeof HUBUNGAN_FILTERS)[number]>('ALL');
  const [manualRefreshing, setManualRefreshing] = useState(false);
  const [manualNotice, setManualNotice] = useState<string | null>(null);
  const [feedbackQuery, setFeedbackQuery] = useState('');

  const [kabidLitbang, setKabidLitbang] = useState('');
  const [kepalaQA, setKepalaQA] = useState('');
  const [mudirAam, setMudirAam] = useState('');

  const [filteredPrecomputed, setFilteredPrecomputed] = useState<{
    hubungan: string;
    analysis: IPAAnalysisSummary | null;
    feedback: SurveyFeedbackEntry[];
  } | null>(null);
  const [filterLoading, setFilterLoading] = useState(false);

  const isPrecomputedMode = Boolean(precomputedAnalysis && surveyData.length === 0);

  const activePrecomputedAnalysis =
    isPrecomputedMode && hubunganFilter !== 'ALL' && filteredPrecomputed?.hubungan === hubunganFilter
      ? filteredPrecomputed.analysis
      : precomputedAnalysis;

  const activePrecomputedFeedback =
    isPrecomputedMode && hubunganFilter !== 'ALL' && filteredPrecomputed?.hubungan === hubunganFilter
      ? filteredPrecomputed.feedback
      : precomputedFeedback;

  const handleSelectHubungan = async (opt: (typeof HUBUNGAN_FILTERS)[number]) => {
    setHubunganFilter(opt);
    setHasEditedNotes(false);
    if (!isPrecomputedMode || !settings.gasUrl.trim() || opt === 'ALL') {
      return;
    }
    setFilterLoading(true);
    try {
      const res = await fetchLiveSurveyData(settings.gasUrl, opt);
      setFilteredPrecomputed({
        hubungan: opt,
        analysis: res.precomputedAnalysis,
        feedback: res.precomputedFeedback,
      });
    } catch {
      setFilteredPrecomputed({
        hubungan: opt,
        analysis: null,
        feedback: [],
      });
    } finally {
      setFilterLoading(false);
    }
  };

  const filteredResponses = useMemo(() => {
    if (hubunganFilter === 'ALL') return surveyData;
    return surveyData.filter((r) => r.hubungan === hubunganFilter);
  }, [surveyData, hubunganFilter]);

  const analysis = useMemo(() => {
    if (isPrecomputedMode) {
      return (
        activePrecomputedAnalysis ?? {
          totalResponden: 0,
          grandMeanX: 0,
          grandMeanY: 0,
          items: [],
          quadrantCounts: { I: 0, II: 0, III: 0, IV: 0 },
          byQuadrant: { I: [], II: [], III: [], IV: [] },
        }
      );
    }
    return computeIPAAnalysis(filteredResponses);
  }, [isPrecomputedMode, activePrecomputedAnalysis, filteredResponses]);

  const autoText = useMemo(() => generateAutoConclusion(analysis), [analysis]);
  const [kesimpulanUmum, setKesimpulanUmum] = useState(autoText.kesimpulan);
  const [rekomendasiTindakLanjut, setRekomendasiTindakLanjut] = useState(autoText.rekomendasi);
  const [hasEditedNotes, setHasEditedNotes] = useState(false);

  useEffect(() => {
    if (!hasEditedNotes) {
      setKesimpulanUmum(autoText.kesimpulan);
      setRekomendasiTindakLanjut(autoText.rekomendasi);
    }
  }, [autoText, hasEditedNotes]);

  const targetMinSampel = Math.ceil(settings.totalSantriAktif * 0.3);
  const samplePercent =
    settings.totalSantriAktif > 0
      ? (analysis.totalResponden / settings.totalSantriAktif) * 100
      : 0;
  const isSampleSufficient = analysis.totalResponden >= targetMinSampel;

  const chartBounds = useMemo(() => {
    if (analysis.items.length === 0) {
      return { minX: 3.0, maxX: 5.0, minY: 3.0, maxY: 5.0 };
    }
    const xs = analysis.items.map((i) => i.avgKepuasan);
    const ys = analysis.items.map((i) => i.avgKepentingan);
    const minX = Math.max(1, Number((Math.min(...xs) - 0.28).toFixed(2)));
    const maxX = Math.min(5, Number((Math.max(...xs) + 0.25).toFixed(2)));
    const minY = Math.max(1, Number((Math.min(...ys) - 0.22).toFixed(2)));
    const maxY = Math.min(5, Number((Math.max(...ys) + 0.22).toFixed(2)));
    return { minX, maxX, minY, maxY };
  }, [analysis.items]);

  const feedbackList = useMemo(() => {
    const source: SurveyFeedbackEntry[] = isPrecomputedMode
      ? activePrecomputedFeedback
      : filteredResponses
          .filter((r) => r.kritikSaran && r.kritikSaran.trim().length > 0)
          .map((r) => ({
            id: r.id,
            nama: r.nama,
            hubungan: r.hubungan,
            kritikSaran: r.kritikSaran,
            timestamp: r.timestamp,
          }));

    const q = feedbackQuery.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (r) =>
        r.kritikSaran.toLowerCase().includes(q) ||
        r.nama.toLowerCase().includes(q) ||
        r.hubungan.toLowerCase().includes(q)
    );
  }, [isPrecomputedMode, activePrecomputedFeedback, filteredResponses, feedbackQuery]);

  const handlePullLive = async () => {
    setManualNotice(null);
    if (!settings.gasUrl.trim()) {
      onNavigate('settings');
      return;
    }
    setManualRefreshing(true);
    try {
      await onRefreshLive();
      if (isPrecomputedMode && hubunganFilter !== 'ALL') {
        await handleSelectHubungan(hubunganFilter);
      }
      setHasEditedNotes(false);
      setManualNotice('Sinkronisasi data live dari Google Sheets selesai diperbarui.');
    } finally {
      setManualRefreshing(false);
    }
  };

  const isLoading = surveySyncStatus === 'loading' || manualRefreshing || filterLoading;
  const quadrantOrder: IPAQuadrant[] = ['I', 'II', 'III', 'IV'];

  const buildDocPayload = (): DocExportPayload => ({
    action: 'exportToGoogleDoc',
    formCode,
    formTitle: catalog.fullTitle,
    revisi: catalog.revisi,
    tanggalTerbit: catalog.tanggalTerbit,
    halaman: catalog.halaman,
    metaFields: [
      { label: 'Periode Evaluasi', value: periode },
      { label: 'Filter Kategori Responden', value: hubunganFilter === 'ALL' ? 'Semua Responden' : hubunganFilter },
      {
        label: 'Jumlah Responden & Kecukupan Sampel PDM',
        value: `${analysis.totalResponden} responden (${samplePercent.toFixed(1)}% dari ${settings.totalSantriAktif} santri aktif — ${isSampleSufficient ? 'MEMENUHI SYARAT ≥ 30%' : `BELUM MEMENUHI TARGET MIN. ${targetMinSampel}`})`,
      },
      {
        label: 'Grand Mean IPA',
        value: `Rata-rata Kepuasan (X) = ${analysis.grandMeanX.toFixed(2)} | Rata-rata Kepentingan (Y) = ${analysis.grandMeanY.toFixed(2)}`,
      },
    ],
    sections: [
      {
        type: 'table',
        title: 'Tabel 1. Rekapitulasi 16 Pernyataan Evaluasi Persepsi Pelanggan',
        headers: ['No', 'Dimensi', 'Pernyataan', 'Kepuasan (X)', 'Kepentingan (Y)', 'Gap', 'Kuadran'],
        rows: analysis.items.map((it) => [
          String(it.no),
          it.dimensi,
          it.pernyataan,
          it.avgKepuasan.toFixed(2),
          it.avgKepentingan.toFixed(2),
          it.gap > 0 ? `+${it.gap.toFixed(2)}` : it.gap.toFixed(2),
          `Kuadran ${it.kuadran}`,
        ]),
        colAligns: ['center', 'left', 'left', 'right', 'right', 'right', 'center'],
        footerRow: [
          '',
          '',
          'RATA-RATA KESELURUHAN (GRAND MEAN)',
          analysis.grandMeanX.toFixed(2),
          analysis.grandMeanY.toFixed(2),
          (analysis.grandMeanX - analysis.grandMeanY).toFixed(2),
          '-',
        ],
      },
      {
        type: 'table',
        title: 'Tabel 2. Ringkasan Pemetaan Kuadran IPA (Kuadran I s.d. IV)',
        headers: ['Kuadran', 'Strategi Mutu', 'Jumlah Item', 'Nomor Pernyataan'],
        rows: quadrantOrder.map((q) => [
          `Kuadran ${q}`,
          QUADRANT_META[q].shortLabel,
          String(analysis.quadrantCounts[q]),
          analysis.byQuadrant[q].map((it) => `#${it.no}`).join(', ') || '-',
        ]),
        colAligns: ['center', 'left', 'center', 'left'],
      },
      {
        type: 'text',
        title: 'Kesimpulan Umum',
        content: kesimpulanUmum,
      },
      {
        type: 'text',
        title: 'Rekomendasi Tindak Lanjut Manajemen',
        content: rekomendasiTindakLanjut,
      },
    ],
    summaryLines: [
      `Sumber Data: ${isLiveSurveyData ? 'Live Google Sheets' : 'Data Sampel / Input Lokal'} · Total Responden: ${analysis.totalResponden}`,
      `Syarat PDM Rev-01 (Minimal 30% Santri Aktif = ${targetMinSampel} responden): ${isSampleSufficient ? 'TERPENUHI' : 'BELUM TERPENUHI'} (${samplePercent.toFixed(1)}%)`,
      `Grand Mean Kepuasan (X) = ${analysis.grandMeanX.toFixed(2)} | Grand Mean Kepentingan (Y) = ${analysis.grandMeanY.toFixed(2)} | Item Prioritas Utama (Kuadran IV) = ${analysis.quadrantCounts.IV} item`,
    ],
    signatures: [
      { roleLabel: 'Disiapkan oleh,', position: 'Kabid. Litbang', name: kabidLitbang },
      { roleLabel: 'Diperiksa oleh,', position: 'Kepala Quality Assurance', name: kepalaQA },
      {
        roleLabel: 'Diketahui oleh,',
        position: 'Mudir Aam',
        name: mudirAam,
        dateLocation: `Bogor, ${formatIndonesianDate()}`,
      },
    ],
    fileNameSuffix: `IPA_${periode.replace(/\//g, '-')}`,
    periode,
    ringkasan: `${analysis.totalResponden} Resp · X=${analysis.grandMeanX.toFixed(2)} Y=${analysis.grandMeanY.toFixed(2)} · Prioritas K-IV: ${analysis.quadrantCounts.IV} item`,
  });

  const buildSaveData = () => ({
    periode,
    ringkasan: `${analysis.totalResponden} Resp · Kepuasan ${analysis.grandMeanX.toFixed(2)} · Prioritas Utama ${analysis.quadrantCounts.IV} item`,
    data: {
      periode,
      hubunganFilter,
      grandMeanX: analysis.grandMeanX,
      grandMeanY: analysis.grandMeanY,
      totalResponden: analysis.totalResponden,
      quadrantCounts: analysis.quadrantCounts,
      kesimpulanUmum,
      rekomendasiTindakLanjut,
      signatures: { kabidLitbang, kepalaQA, mudirAam },
    },
  });

  const renderIPAChart = (heightClass = 'h-[430px]') => (
    <div className={`w-full ${heightClass}`}>
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 28, right: 28, bottom: 28, left: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />

          <ReferenceArea
            x1={analysis.grandMeanX}
            x2={chartBounds.maxX}
            y1={analysis.grandMeanY}
            y2={chartBounds.maxY}
            fill="#ECFDF5"
            fillOpacity={0.7}
          />
          <ReferenceArea
            x1={analysis.grandMeanX}
            x2={chartBounds.maxX}
            y1={chartBounds.minY}
            y2={analysis.grandMeanY}
            fill="#EFF6FF"
            fillOpacity={0.7}
          />
          <ReferenceArea
            x1={chartBounds.minX}
            x2={analysis.grandMeanX}
            y1={chartBounds.minY}
            y2={analysis.grandMeanY}
            fill="#F8FAFC"
            fillOpacity={0.85}
          />
          <ReferenceArea
            x1={chartBounds.minX}
            x2={analysis.grandMeanX}
            y1={analysis.grandMeanY}
            y2={chartBounds.maxY}
            fill="#FEF2F2"
            fillOpacity={0.75}
          />

          <XAxis
            type="number"
            dataKey="avgKepuasan"
            name="Kepuasan"
            domain={[chartBounds.minX, chartBounds.maxX]}
            tick={{ fontSize: 11, fill: '#475569' }}
            label={{
              value: 'Rata-rata Kinerja / Kepuasan (X) →',
              position: 'bottom',
              offset: 10,
              style: { fontSize: 12, fontWeight: 600, fill: '#0F172A' },
            }}
          />
          <YAxis
            type="number"
            dataKey="avgKepentingan"
            name="Kepentingan"
            domain={[chartBounds.minY, chartBounds.maxY]}
            tick={{ fontSize: 11, fill: '#475569' }}
            label={{
              value: 'Rata-rata Kepentingan (Y) →',
              angle: -90,
              position: 'insideLeft',
              offset: 2,
              style: { fontSize: 12, fontWeight: 600, fill: '#0F172A', textAnchor: 'middle' },
            }}
          />

          <ReferenceLine
            x={analysis.grandMeanX}
            stroke="#0F172A"
            strokeDasharray="6 4"
            strokeWidth={1.5}
            label={{
              value: `X̄ = ${analysis.grandMeanX.toFixed(2)}`,
              position: 'top',
              fill: '#0F172A',
              fontSize: 11,
              fontWeight: 700,
            }}
          />
          <ReferenceLine
            y={analysis.grandMeanY}
            stroke="#0F172A"
            strokeDasharray="6 4"
            strokeWidth={1.5}
            label={{
              value: `Ȳ = ${analysis.grandMeanY.toFixed(2)}`,
              position: 'right',
              fill: '#0F172A',
              fontSize: 11,
              fontWeight: 700,
            }}
          />

          <Tooltip content={<IPAChartTooltip />} cursor={{ strokeDasharray: '3 3' }} />

          <Scatter name="Pernyataan 1-16" data={analysis.items} isAnimationActive={false}>
            {analysis.items.map((entry) => (
              <Cell
                key={`cell-${entry.no}`}
                fill={QUADRANT_META[entry.kuadran].color}
                stroke="#FFFFFF"
                strokeWidth={2}
                r={9}
              />
            ))}
            <LabelList
              dataKey="no"
              position="top"
              offset={9}
              style={{ fontSize: 11, fontWeight: 700, fill: '#0F172A' }}
            />
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );

  return (
    <FormShell
      formCode={formCode}
      settings={settings}
      onNavigate={onNavigate}
      buildDocPayload={buildDocPayload}
      buildSaveData={buildSaveData}
      onArchiveUpdated={onArchiveUpdated}
      extraToolbarActions={
        <button
          type="button"
          onClick={handlePullLive}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#065F46] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
          <span>
            {settings.gasUrl.trim() ? 'Segarkan Data Live Google Sheets' : 'Hubungkan Google Sheets'}
          </span>
        </button>
      }
      extraPrintVisual={
        analysis.items.length > 0 ? (
          <div className="border border-black p-3">
            <div className="font-bold text-[12px] mb-2">Grafik Pemetaan Kuadran IPA (16 Pernyataan)</div>
            {renderIPAChart('h-[320px]')}
            <div className="grid grid-cols-2 gap-2 mt-2 text-[10px]">
              <div><strong>Kuadran IV (Kiri Atas):</strong> Perbaikan Prioritas Utama</div>
              <div><strong>Kuadran I (Kanan Atas):</strong> Pertahankan Kualitas</div>
              <div><strong>Kuadran III (Kiri Bawah):</strong> Prioritas Rendah</div>
              <div><strong>Kuadran II (Kanan Bawah):</strong> Evaluasi Alokasi Sumber Daya</div>
            </div>
          </div>
        ) : undefined
      }
    >
      <div className="space-y-5">
        {/* Status Banners */}
        {isLoading && (
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs font-medium">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>Mengambil data survei asli dari Google Sheets...</span>
          </div>
        )}

        {surveySyncStatus === 'error' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-900 text-xs">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Gagal mengambil data asli Google Sheets: </span>
                <span>{surveySyncError}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePullLive}
                className="px-3 py-1.5 font-semibold bg-white border border-red-200 rounded-md cursor-pointer"
              >
                Coba Lagi
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="px-3 py-1.5 font-semibold text-white bg-red-700 rounded-md cursor-pointer"
              >
                Uji Endpoint
              </button>
            </div>
          </div>
        )}

        {surveySyncStatus === 'empty' && (
          <div className="px-4 py-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-xs space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <div>
                  <p className="font-semibold">
                    Endpoint GAS merespons, tetapi jumlah responden yang terbaca masih 0.
                  </p>
                  <p className="mt-0.5 text-amber-800">
                    Pastikan URL Web App GAS (<code className="font-mono">/exec</code>, akses <strong>Anyone</strong>) sesuai dengan deployment terbaru dan tab <code className="font-mono font-bold">Form Responses 1</code> berisi respons valid.
                  </p>
                  {rawKeyPreview.length > 0 && (
                    <p className="mt-1 font-mono text-[11px]">
                      Kunci JSON diterima: {rawKeyPreview.join(', ')}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="px-3 py-1.5 font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-md shrink-0 cursor-pointer"
              >
                Salin Kode GAS Lengkap
              </button>
            </div>
            {rawJsonSnippet && (
              <details className="bg-white/80 border border-amber-200 rounded-md p-2.5" open>
                <summary className="cursor-pointer font-semibold text-amber-900">
                  Respons JSON Mentah dari GAS (getSurveyData)
                </summary>
                <pre className="mt-2 text-[11px] font-mono overflow-x-auto text-slate-800 whitespace-pre-wrap">
                  {rawJsonSnippet}
                </pre>
              </details>
            )}
          </div>
        )}

        {surveySyncStatus === 'success' && manualNotice && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{manualNotice}</span>
          </div>
        )}

        {/* Filter Bar & Sumber Data */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-slate-600">Filter Responden:</span>
            <div className="inline-flex flex-wrap items-center p-1 bg-slate-100 rounded-lg gap-0.5">
              {HUBUNGAN_FILTERS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => void handleSelectHubungan(opt)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    hubunganFilter === opt
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt === 'ALL' ? 'Semua' : opt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <label className="text-slate-500 font-medium">Periode:</label>
            <input
              type="text"
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              className="w-32 px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded-md"
            />
            <span className="text-slate-400">·</span>
            <span className="font-semibold text-slate-700">
              Sumber: {isLiveSurveyData ? 'Google Sheets Live' : 'Mode Pratinjau (Sampel)'}
            </span>
          </div>
        </div>

        {/* 5 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Total Responden</div>
            <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
              {isLoading ? '—' : analysis.totalResponden}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {hubunganFilter === 'ALL' ? 'Seluruh kategori' : hubunganFilter}
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Syarat Sampel PDM (≥30%)</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span
                className={`text-2xl font-bold font-mono tabular-nums ${
                  analysis.totalResponden === 0
                    ? 'text-slate-400'
                    : isSampleSufficient
                      ? 'text-[#065F46]'
                      : 'text-amber-700'
                }`}
              >
                {isLoading ? '—' : `${samplePercent.toFixed(1)}%`}
              </span>
              {!isLoading && analysis.totalResponden > 0 && (
                <span
                  className={`text-xs font-bold ${
                    isSampleSufficient ? 'text-[#065F46]' : 'text-amber-700'
                  }`}
                >
                  {isSampleSufficient ? 'Memenuhi' : 'Belum Cukup'}
                </span>
              )}
            </div>
            <div className="mt-1 text-xs text-slate-500 tabular-nums">
              Target min. {targetMinSampel} dari {settings.totalSantriAktif} santri
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Rata-rata Kepuasan (X̄)</div>
            <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#065F46]">
              {isLoading ? '—' : analysis.grandMeanX.toFixed(2)}
              <span className="text-xs font-normal text-slate-400"> / 5.00</span>
            </div>
            <div className="mt-1 text-xs text-slate-500">Kinerja layanan aktual</div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Rata-rata Kepentingan (Ȳ)</div>
            <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#1E3A8A]">
              {isLoading ? '—' : analysis.grandMeanY.toFixed(2)}
              <span className="text-xs font-normal text-slate-400"> / 5.00</span>
            </div>
            <div className="mt-1 text-xs text-slate-500">Ekspektasi pelanggan</div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Prioritas Utama (Kuadran IV)</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-red-700">
                {isLoading ? '—' : analysis.quadrantCounts.IV}
              </span>
              <span className="text-xs font-semibold text-red-700">Indikator</span>
            </div>
            <div className="mt-1 text-xs text-slate-500 truncate">
              {analysis.byQuadrant.IV.map((i) => `#${i.no}`).join(', ') || 'Tidak ada'}
            </div>
          </div>
        </div>

        {/* Empty / Loading Chart State vs Active Chart */}
        {analysis.items.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center">
            {isLoading ? (
              <div className="space-y-2">
                <Loader2 className="w-7 h-7 animate-spin text-[#065F46] mx-auto" />
                <div className="text-sm font-semibold text-slate-800">
                  Menghitung Koordinat Kuadran IPA dari Data Live...
                </div>
              </div>
            ) : (
              <div className="space-y-3 max-w-md mx-auto">
                <div className="text-sm font-bold text-slate-900">
                  Belum Ada Data Responden untuk Ditampilkan
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Pastikan sheet survei di Google Sheets sudah terisi responden, lalu tekan tombol Segarkan Data Live atau periksa struktur JSON di menu Pengaturan Backend.
                </p>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handlePullLive}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#065F46] rounded-lg cursor-pointer"
                  >
                    Tarik Data Ulang
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('settings')}
                    className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                  >
                    Pengaturan Backend
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Grafik Kuadran IPA Interaktif */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Grafik Kuadran Importance-Performance Analysis (IPA)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Arahkan kursor pada titik nomor 1–16 untuk melihat teks pernyataan, skor X/Y, dan strategi kuadran.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  <span className="font-semibold text-emerald-700">● K-I: Pertahankan ({analysis.quadrantCounts.I})</span>
                  <span className="font-semibold text-blue-700">● K-II: Evaluasi Alokasi ({analysis.quadrantCounts.II})</span>
                  <span className="font-semibold text-slate-600">● K-III: Prioritas Rendah ({analysis.quadrantCounts.III})</span>
                  <span className="font-semibold text-red-700">● K-IV: Prioritas Utama ({analysis.quadrantCounts.IV})</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3 text-xs">
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-red-50/70 border border-red-100 text-red-900">
                  <span className="font-bold">Kiri Atas · Kuadran IV (Perbaikan Prioritas Utama)</span>
                  <span className="font-mono font-semibold tabular-nums">{analysis.quadrantCounts.IV} item</span>
                </div>
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-emerald-50/70 border border-emerald-100 text-emerald-900">
                  <span className="font-bold">Kanan Atas · Kuadran I (Pertahankan Kualitas)</span>
                  <span className="font-mono font-semibold tabular-nums">{analysis.quadrantCounts.I} item</span>
                </div>
              </div>

              {renderIPAChart('h-[430px]')}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs">
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-100/80 border border-slate-200 text-slate-800">
                  <span className="font-bold">Kiri Bawah · Kuadran III (Prioritas Rendah)</span>
                  <span className="font-mono font-semibold tabular-nums">{analysis.quadrantCounts.III} item</span>
                </div>
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-blue-50/70 border border-blue-100 text-blue-900">
                  <span className="font-bold">Kanan Bawah · Kuadran II (Evaluasi Alokasi Sumber Daya)</span>
                  <span className="font-mono font-semibold tabular-nums">{analysis.quadrantCounts.II} item</span>
                </div>
              </div>
            </div>

            {/* Tabel Ringkasan Kuadran I - IV */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h2 className="text-sm font-bold text-slate-900">Ringkasan Kuadran I–IV (Format Form 04.16)</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <th className="py-3 px-4 w-32">Kuadran</th>
                      <th className="py-3 px-4 w-56">Kategori Strategi</th>
                      <th className="py-3 px-4 w-24 text-center">Jumlah</th>
                      <th className="py-3 px-4 w-40">Nomor Item</th>
                      <th className="py-3 px-4">Arahan Kebijakan Mutu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {quadrantOrder.map((q) => {
                      const meta = QUADRANT_META[q];
                      const items = analysis.byQuadrant[q];
                      return (
                        <tr key={q} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 font-bold" style={{ color: meta.color }}>
                            Kuadran {q}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-900">{meta.shortLabel}</td>
                          <td className="py-3 px-4 text-center font-mono font-bold tabular-nums text-slate-900">
                            {items.length}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-700">
                            {items.map((it) => `#${it.no}`).join(', ') || '-'}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{meta.action}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabel Rekapitulasi 16 Pernyataan */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100">
                <h2 className="text-sm font-bold text-slate-900">Tabel Rekapitulasi 16 Pernyataan</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <th className="py-3 px-3 w-12 text-center">No</th>
                      <th className="py-3 px-3 w-48">Dimensi</th>
                      <th className="py-3 px-3">Pernyataan</th>
                      <th className="py-3 px-3 w-24 text-right">Kepuasan (X)</th>
                      <th className="py-3 px-3 w-28 text-right">Kepentingan (Y)</th>
                      <th className="py-3 px-3 w-20 text-right">Gap</th>
                      <th className="py-3 px-3 w-44">Kuadran IPA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analysis.items.map((it) => {
                      const meta = QUADRANT_META[it.kuadran];
                      return (
                        <tr key={it.no} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3 text-center font-mono font-semibold text-slate-700 tabular-nums">
                            {it.no}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600">{it.dimensi}</td>
                          <td className="py-2.5 px-3 text-slate-900">{it.pernyataan}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                            {it.avgKepuasan.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums text-slate-900">
                            {it.avgKepentingan.toFixed(2)}
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right font-mono font-semibold tabular-nums ${
                              it.gap < 0 ? 'text-red-700' : 'text-emerald-700'
                            }`}
                          >
                            {it.gap > 0 ? `+${it.gap.toFixed(2)}` : it.gap.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 font-semibold" style={{ color: meta.color }}>
                            K-{it.kuadran} · {meta.shortLabel}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Kesimpulan Umum & Rekomendasi */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Kesimpulan Umum &amp; Rekomendasi Tindak Lanjut
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Terisi otomatis dari hasil Kuadran I &amp; Kuadran IV dan dapat disunting sebelum ekspor ke Google Docs.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setKesimpulanUmum(autoText.kesimpulan);
                    setRekomendasiTindakLanjut(autoText.rekomendasi);
                    setHasEditedNotes(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Segarkan Rumusan Otomatis</span>
                </button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kesimpulan Umum</label>
                  <textarea
                    rows={5}
                    value={kesimpulanUmum}
                    onChange={(e) => {
                      setKesimpulanUmum(e.target.value);
                      setHasEditedNotes(true);
                    }}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Rekomendasi Tindak Lanjut</label>
                  <textarea
                    rows={5}
                    value={rekomendasiTindakLanjut}
                    onChange={(e) => {
                      setRekomendasiTindakLanjut(e.target.value);
                      setHasEditedNotes(true);
                    }}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>
            </div>

            {/* Panel Rekap Kritik & Saran */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Rekap Kritik &amp; Saran Pelanggan ({feedbackList.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Daftar masukan kualitatif untuk pembahasan rapat evaluasi manajemen pesantren.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={feedbackQuery}
                    onChange={(e) => setFeedbackQuery(e.target.value)}
                    placeholder="Cari kata kunci (mis. tahfizh, asrama)..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              </div>
              <div className="overflow-x-auto">
                {feedbackList.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-500">
                    Tidak ada catatan kritik &amp; saran yang tersedia atau cocok dengan kata kunci pencarian.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                        <th className="py-2.5 px-4 w-12 text-center">No</th>
                        <th className="py-2.5 px-4 w-48">Responden</th>
                        <th className="py-2.5 px-4 w-36">Kategori</th>
                        <th className="py-2.5 px-4">Kritik &amp; Saran</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {feedbackList.map((fb, idx) => (
                        <tr key={fb.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 text-center font-mono text-slate-500 tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-800">{fb.nama}</div>
                            {fb.timestamp && (
                              <div className="text-[11px] font-mono text-slate-400 mt-0.5">{fb.timestamp}</div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{fb.hubungan}</td>
                          <td className="py-3 px-4 text-slate-800 leading-relaxed">{fb.kritikSaran}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )}

        {/* Penandatangan 3 Kolom */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Pejabat Penandatangan (Form 04.16)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Disiapkan (Kabid. Litbang)</label>
              <input
                type="text"
                value={kabidLitbang}
                onChange={(e) => setKabidLitbang(e.target.value)}
                placeholder="Nama Kabid. Litbang..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Diperiksa (Kepala Quality Assurance)</label>
              <input
                type="text"
                value={kepalaQA}
                onChange={(e) => setKepalaQA(e.target.value)}
                placeholder="Nama Kepala QA..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Diketahui (Mudir Aam)</label>
              <input
                type="text"
                value={mudirAam}
                onChange={(e) => setMudirAam(e.target.value)}
                placeholder="Nama Mudir Aam..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>
    </FormShell>
  );
}
