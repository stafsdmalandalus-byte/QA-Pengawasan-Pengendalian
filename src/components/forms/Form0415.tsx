import { Fragment, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { FORM_BY_CODE, formatIndonesianDate, SURVEY_STATEMENTS } from '../../config/formsCatalog';
import { appendLocalSurveyResponse } from '../../services/gasApi';
import { AppSettings, DocExportPayload, NavView, RespondentRelation } from '../../types/sipm';
import { FormShell } from '../FormShell';

const RELATIONS: RespondentRelation[] = [
  'Wali Santri',
  'Santri/Wati',
  'Tenaga Pendidik',
  'Lainnya',
];

const SCALE_LABELS = [
  { val: 1, short: '1', label: 'Sangat Tidak Penting/Tidak Puas' },
  { val: 2, short: '2', label: 'Tidak Penting/Kurang Puas' },
  { val: 3, short: '3', label: 'Cukup Penting/Cukup Puas' },
  { val: 4, short: '4', label: 'Penting/Puas' },
  { val: 5, short: '5', label: 'Sangat Penting/Sangat Puas' },
];

interface Form0415Props {
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
  onSurveySubmitted?: () => void;
}

export function Form0415({
  settings,
  onNavigate,
  onArchiveUpdated,
  onSurveySubmitted,
}: Form0415Props) {
  const formCode = 'AIS-FRM-QLA.04.15';
  const catalog = FORM_BY_CODE[formCode];

  const [nama, setNama] = useState('');
  const [hubungan, setHubungan] = useState<RespondentRelation>('Wali Santri');
  const [hubunganLainnya, setHubunganLainnya] = useState('');
  const [periode, setPeriode] = useState(settings.tahunPelajaranDefault);
  const [kepentingan, setKepentingan] = useState<number[]>(() => Array(16).fill(4));
  const [kepuasan, setKepuasan] = useState<number[]>(() => Array(16).fill(4));
  const [kritikSaran, setKritikSaran] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const avgImp = kepentingan.reduce((a, b) => a + b, 0) / 16;
  const avgSat = kepuasan.reduce((a, b) => a + b, 0) / 16;

  const handleRecordToSurveyPool = () => {
    appendLocalSurveyResponse({
      nama: nama.trim() || 'Responden Anonim',
      hubungan,
      kepentingan: [...kepentingan],
      kepuasan: [...kepuasan],
      kritikSaran: kritikSaran.trim(),
    });
    onSurveySubmitted?.();
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 5000);
  };

  // Group statements by dimension
  const dimensions = Array.from(new Set(SURVEY_STATEMENTS.map((s) => s.dimensi)));

  const buildDocPayload = (): DocExportPayload => {
    const rows: string[][] = [];
    for (const dim of dimensions) {
      rows.push([dim, '__SPAN__', '__SPAN__', '__SPAN__']);
      for (const stmt of SURVEY_STATEMENTS.filter((s) => s.dimensi === dim)) {
        rows.push([
          String(stmt.no),
          stmt.pernyataan,
          String(kepentingan[stmt.no - 1]),
          String(kepuasan[stmt.no - 1]),
        ]);
      }
    }

    const chk = (val: RespondentRelation) => (hubungan === val ? '✓' : ' ');
    const lainnyaText =
      hubungan === 'Lainnya' && hubunganLainnya.trim()
        ? hubunganLainnya.trim()
        : '___________________________';

    const sections: DocExportPayload['sections'] = [
      {
        type: 'table',
        headers: ['No', 'Pernyataan', 'Skor Kepentingan', 'Skor Kepuasan'],
        rows,
        colAligns: ['center', 'left', 'center', 'center'],
      },
    ];

    if (kritikSaran.trim()) {
      sections.push({
        type: 'text',
        title: 'Kritik, Masukan & Saran:',
        content: kritikSaran.trim(),
        plain: true,
      });
    }

    sections.push({
      type: 'text',
      title: '',
      content: `\nBogor, ${formatIndonesianDate()}`,
      plain: true,
    });

    return {
      action: 'exportToGoogleDoc',
      formCode,
      formTitle: catalog.fullTitle,
      revisi: catalog.revisi,
      tanggalTerbit: catalog.tanggalTerbit,
      halaman: catalog.halaman,
      metaLayout: 'inline-checklist',
      introBlock: {
        title: 'Petunjuk Pengisian:',
        lines: [
          'Isi setiap pertanyaan dengan memberi nilai sesuai tingkat kepentingan dan tingkat kinerja yang dirasakan.',
          'Skala penilaian:',
          '1 = Sangat Tidak Penting/Tidak Puas',
          '2 = Tidak Penting/Kurang Puas',
          '3 = Cukup Penting/Cukup Puas',
          '4 = Penting/Puas',
          '5 = Sangat Penting/Sangat Puas',
        ],
      },
      metaFields: [
        { label: 'Nama (Opsional)', value: nama.trim() || '___________________________' },
        {
          label: 'Hubungan dengan Pesantren',
          value: `[${chk('Wali Santri')}] Wali Santri    [${chk('Santri/Wati')}] Santri/Wati    [${chk('Tenaga Pendidik')}] Tenaga Pendidik    [${chk('Lainnya')}] Lainnya: ${lainnyaText}`,
        },
      ],
      sections,
      summaryLines: [],
      signatures: [],
      fileNameSuffix: `${hubungan.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}`,
      periode,
      ringkasan: `${hubungan} · Kepentingan ${avgImp.toFixed(2)} · Kepuasan ${avgSat.toFixed(2)}`,
    };
  };

  const buildSaveData = () => {
    handleRecordToSurveyPool();
    return {
      periode,
      ringkasan: `${hubungan} (${nama.trim() || 'Anonim'}) · Kepuasan ${avgSat.toFixed(2)} / Kepentingan ${avgImp.toFixed(2)}`,
      data: { nama: nama.trim() || 'Anonim', hubungan, periode, kepentingan, kepuasan, kritikSaran },
    };
  };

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
          onClick={handleRecordToSurveyPool}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#065F46] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Masukkan ke Rekap 04.16</span>
        </button>
      }
    >
      <div className="space-y-5">
        {submittedNotice && (
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-900 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Respons kuesioner berhasil ditambahkan ke kumpulan data Analisis Kuadran IPA (Form 04.16).</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('AIS-FRM-QLA.04.16')}
              className="text-xs font-bold underline cursor-pointer shrink-0"
            >
              Lihat Kuadran IPA
            </button>
          </div>
        )}

        {/* Identitas Responden */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Responden (Opsional)</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Boleh dikosongkan (Anonim)"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Periode Survei</label>
              <input
                type="text"
                value={periode}
                onChange={(e) => setPeriode(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Hubungan dengan Pesantren</label>
              <div className="flex flex-wrap gap-2">
                {RELATIONS.map((rel) => (
                  <button
                    key={rel}
                    type="button"
                    onClick={() => setHubungan(rel)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                      hubungan === rel
                        ? 'bg-[#065F46] text-white border-[#065F46]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {rel}
                  </button>
                ))}
              </div>
              {hubungan === 'Lainnya' && (
                <input
                  type="text"
                  value={hubunganLainnya}
                  onChange={(e) => setHubunganLainnya(e.target.value)}
                  placeholder="Sebutkan hubungan dengan pesantren..."
                  className="mt-2 w-full sm:w-80 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                />
              )}
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500">Ringkasan Skor Responden</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[11px] text-slate-500">Rata-rata Kepentingan (Y)</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-[#1E3A8A]">
                    {avgImp.toFixed(2)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Rata-rata Kepuasan (X)</div>
                  <div className="text-2xl font-bold font-mono tabular-nums text-[#065F46]">
                    {avgSat.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
              Skala 1 (Sangat Rendah) hingga 5 (Sangat Tinggi / Sangat Puas).
            </div>
          </div>
        </div>

        {/* 16 Pernyataan (4 Dimensi) */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">16 Pernyataan Kuesioner (4 Dimensi Layanan)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {SCALE_LABELS.map((s) => `${s.short} = ${s.label}`).join(' · ')}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 w-12 text-center">No</th>
                  <th className="py-3 px-4">Pernyataan Layanan</th>
                  <th className="py-3 px-4 w-52 text-center">Kepentingan (1–5)</th>
                  <th className="py-3 px-4 w-52 text-center">Kepuasan (1–5)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {dimensions.map((dim) => (
                  <Fragment key={dim}>
                    <tr className="bg-slate-100/80">
                      <td colSpan={4} className="py-2 px-4 text-xs font-bold text-slate-800">
                        {dim}
                      </td>
                    </tr>
                    {SURVEY_STATEMENTS.filter((s) => s.dimensi === dim).map((stmt) => {
                      const idx = stmt.no - 1;
                      return (
                        <tr key={stmt.no} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 text-center font-mono text-xs text-slate-500 tabular-nums">
                            {stmt.no}
                          </td>
                          <td className="py-3 px-4 text-xs sm:text-sm text-slate-800">
                            {stmt.pernyataan}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <div className="inline-flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    setKepentingan((prev) => prev.map((v, i) => (i === idx ? val : v)))
                                  }
                                  className={`w-8 h-8 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                                    kepentingan[idx] === val
                                      ? 'bg-[#1E3A8A] text-white'
                                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                  }`}
                                >
                                  {val}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center">
                            <div className="inline-flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    setKepuasan((prev) => prev.map((v, i) => (i === idx ? val : v)))
                                  }
                                  className={`w-8 h-8 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                                    kepuasan[idx] === val
                                      ? 'bg-[#065F46] text-white'
                                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                  }`}
                                >
                                  {val}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Kritik & Saran */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <label className="block text-sm font-bold text-slate-900 mb-2">
            Kritik, Masukan &amp; Saran Perbaikan Layanan Pesantren
          </label>
          <textarea
            rows={4}
            value={kritikSaran}
            onChange={(e) => setKritikSaran(e.target.value)}
            placeholder="Tuliskan masukan, apresiasi, atau usulan perbaikan dari responden..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
          />
        </div>
      </div>
    </FormShell>
  );
}
