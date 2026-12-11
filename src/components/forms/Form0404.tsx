import { Fragment, useState } from 'react';
import {
  FORM_0404_ASPECTS,
  FORM_BY_CODE,
  getForm0404Predicate,
} from '../../config/formsCatalog';
import { AppSettings, DocExportPayload, NavView } from '../../types/sipm';
import { FormShell } from '../FormShell';

const TOTAL_ITEMS = FORM_0404_ASPECTS.reduce((acc, a) => acc + a.items.length, 0); // 28
const MAX_SCORE = TOTAL_ITEMS * 4; // 112

interface Form0404Props {
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

export function Form0404({ settings, onNavigate, onArchiveUpdated }: Form0404Props) {
  const formCode = 'AIS-FRM-QLA.04.04';
  const catalog = FORM_BY_CODE[formCode];

  const [namaSekolah, setNamaSekolah] = useState('SMAIT Pesantren Islam Internasional Al-Andalus');
  const [namaGuru, setNamaGuru] = useState('');
  const [namaPelajaran, setNamaPelajaran] = useState('');
  const [kelasSemester, setKelasSemester] = useState('X / Ganjil');
  const [tahunPelajaran, setTahunPelajaran] = useState(settings.tahunPelajaranDefault);

  const [scores, setScores] = useState<number[]>(() => Array(TOTAL_ITEMS).fill(3));
  const [notes, setNotes] = useState<string[]>(() => Array(TOTAL_ITEMS).fill(''));
  const [kesimpulan, setKesimpulan] = useState(
    'Perangkat Rencana Pembelajaran (RPP/Modul Ajar) telah tersusun sistematis dan selaras dengan capaian pembelajaran. Disarankan memperkaya rubrik asesmen autentik dan variasi media interaktif.'
  );
  const [kepalaSekolah, setKepalaSekolah] = useState('');

  const totalSkor = scores.reduce((a, b) => a + b, 0);
  const nilai = (totalSkor / MAX_SCORE) * 100;
  const predikat = getForm0404Predicate(nilai);

  const buildDocPayload = (): DocExportPayload => {
    const styledRows: (string | { text: string; colSpan?: number; rowSpan?: number; align?: 'left' | 'center' | 'right'; bold?: boolean; shaded?: boolean })[][] = [];
    const tableRows: string[][] = [];
    let flatIdx = 0;

    for (const aspect of FORM_0404_ASPECTS) {
      styledRows.push([
        { text: `${aspect.code}.`, align: 'center', bold: true },
        { text: aspect.title, bold: true },
        { text: '', colSpan: 4, shaded: true },
      ]);
      tableRows.push([`${aspect.code}. ${aspect.title}`, '__SPAN__', '__SPAN__', '__SPAN__']);
      for (const item of aspect.items) {
        const s = scores[flatIdx];
        styledRows.push([
          { text: '', align: 'center' },
          { text: item },
          { text: s === 1 ? 'X' : '', align: 'center', bold: true },
          { text: s === 2 ? 'X' : '', align: 'center', bold: true },
          { text: s === 3 ? 'X' : '', align: 'center', bold: true },
          { text: s === 4 ? 'X' : '', align: 'center', bold: true },
        ]);
        tableRows.push([
          String(flatIdx + 1),
          item,
          String(s),
          notes[flatIdx] || '-',
        ]);
        flatIdx++;
      }
    }

    const c1 = scores.filter((s) => s === 1).length;
    const c2 = scores.filter((s) => s === 2).length * 2;
    const c3 = scores.filter((s) => s === 3).length * 3;
    const c4 = scores.filter((s) => s === 4).length * 4;

    styledRows.push([
      { text: '' },
      { text: 'Jumlah Skor', bold: true },
      { text: String(c1), align: 'center', bold: true },
      { text: String(c2), align: 'center', bold: true },
      { text: String(c3), align: 'center', bold: true },
      { text: String(c4), align: 'center', bold: true },
    ]);
    styledRows.push([
      { text: '' },
      { text: 'Total', bold: true },
      { text: `${totalSkor}`, colSpan: 4, align: 'center', bold: true },
    ]);

    return {
      action: 'exportToGoogleDoc',
      formCode,
      formTitle: catalog.fullTitle,
      revisi: catalog.revisi,
      tanggalTerbit: catalog.tanggalTerbit,
      halaman: catalog.halaman,
      metaLayout: 'boxed-2col',
      metaFields: [
        { label: 'Nama Sekolah', value: namaSekolah },
        { label: 'Kelas/Semester', value: kelasSemester },
        { label: 'Nama Guru', value: namaGuru },
        { label: 'Tahun Pelajaran', value: tahunPelajaran },
        { label: 'Nama Pelajaran', value: namaPelajaran },
      ],
      introBlock: {
        lines: [
          'Petunjuk : Berikan nilai (skor) pada aspek penilaian dengan cara menyilang (X) sel di bawah angka 1, 2, 3 atau 4. Semakin baik (lengkap) yang ditampilkan semakin tinggi nilainya.',
        ],
      },
      sections: [
        {
          type: 'table',
          compact: true,
          headers: ['No.', 'Aspek Penilaian', '1', '2', '3', '4'],
          headerRows: [
            [
              { label: 'No.', rowSpan: 2 },
              { label: 'Aspek Penilaian', rowSpan: 2 },
              { label: 'Skor', colSpan: 4 },
            ],
            [{ label: '1' }, { label: '2' }, { label: '3' }, { label: '4' }],
          ],
          rows: tableRows,
          styledRows,
          colAligns: ['center', 'left', 'center', 'center', 'center', 'center'],
        },
        {
          type: 'formula',
          threeColBox: {
            left: 'Nilai = Jumlah skor yang diperoleh x 100\nJumlah skor maksimal (112)',
            center: `Nilai = ${nilai.toFixed(1)} (${predikat})`,
            rightTitle: 'Keterangan:',
            rightLines: [
              '91 – 100 = Amat Baik',
              '76 – 90 = Baik',
              '61 – 75 = Cukup',
              '51 – 60 = Sedang',
              '≤ 50 = Kurang',
            ],
          },
        },
        {
          type: 'text',
          title: 'Kesimpulan:',
          content: kesimpulan,
        },
      ],
      summaryLines: [],
      signatures: [
        { roleLabel: '', position: '\u00A0', name: '' },
        { roleLabel: '', position: 'Kepala Sekolah', name: kepalaSekolah },
      ],
      signatureStyle: 'boxed',
      fileNameSuffix: `${(namaGuru || 'Guru').replace(/\s+/g, '_')}_${tahunPelajaran.replace(/\//g, '-')}`,
      periode: tahunPelajaran,
      ringkasan: `${namaGuru || 'Guru'} (${namaPelajaran || 'Mapel'}) · Nilai ${nilai.toFixed(1)} (${predikat})`,
    };
  };

  const buildSaveData = () => ({
    periode: tahunPelajaran,
    ringkasan: `${namaGuru || 'Guru'} · Skor ${totalSkor}/112 · Nilai ${nilai.toFixed(1)} (${predikat})`,
    data: {
      namaSekolah,
      namaGuru,
      namaPelajaran,
      kelasSemester,
      tahunPelajaran,
      scores,
      notes,
      totalSkor,
      nilai,
      predikat,
      kesimpulan,
      kepalaSekolah,
    },
  });

  let runningIdx = 0;

  return (
    <FormShell
      formCode={formCode}
      settings={settings}
      onNavigate={onNavigate}
      buildDocPayload={buildDocPayload}
      buildSaveData={buildSaveData}
      onArchiveUpdated={onArchiveUpdated}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Sekolah</label>
              <input
                type="text"
                value={namaSekolah}
                onChange={(e) => setNamaSekolah(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Guru</label>
              <input
                type="text"
                value={namaGuru}
                onChange={(e) => setNamaGuru(e.target.value)}
                placeholder="Nama lengkap guru..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mata Pelajaran</label>
              <input
                type="text"
                value={namaPelajaran}
                onChange={(e) => setNamaPelajaran(e.target.value)}
                placeholder="Mis. Matematika / Fiqih"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas / Semester</label>
              <input
                type="text"
                value={kelasSemester}
                onChange={(e) => setKelasSemester(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun Pelajaran</label>
              <input
                type="text"
                value={tahunPelajaran}
                onChange={(e) => setTahunPelajaran(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500">Nilai Akhir Rencana Pembelajaran</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono tabular-nums text-[#065F46]">
                  {nilai.toFixed(1)}
                </span>
                <span className="text-sm font-bold text-slate-900">{predikat}</span>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Jumlah Skor</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {totalSkor} / {MAX_SCORE}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Rumus</span>
                  <span className="font-mono text-slate-700">(Skor / 112) × 100</span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
              91–100 Amat Baik · 76–90 Baik · 61–75 Cukup · 51–60 Sedang · &lt;50 Kurang
            </div>
          </div>
        </div>

        {/* 28 Butir Aspek A-I */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Aspek A s.d. I (28 Butir Pengamatan)</h2>
              <p className="text-xs text-slate-500 mt-0.5">Skor 1 = Kurang · 2 = Cukup · 3 = Baik · 4 = Sangat Baik</p>
            </div>
            <button
              type="button"
              onClick={() => setScores(Array(TOTAL_ITEMS).fill(4))}
              className="px-3 py-1.5 text-xs font-semibold text-[#065F46] bg-emerald-50 hover:bg-emerald-100 rounded-lg cursor-pointer"
            >
              Isi Semua Skor 4
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4 w-12 text-center">No</th>
                  <th className="py-2.5 px-4">Aspek / Indikator Penilaian</th>
                  <th className="py-2.5 px-4 w-44 text-center">Skor (1–4)</th>
                  <th className="py-2.5 px-4 w-56">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {FORM_0404_ASPECTS.map((aspect) => (
                  <Fragment key={`asp-${aspect.code}`}>
                    <tr className="bg-slate-100/80">
                      <td colSpan={4} className="py-2 px-4 text-xs font-bold text-slate-800">
                        {aspect.code}. {aspect.title} ({aspect.items.length} butir)
                      </td>
                    </tr>
                    {aspect.items.map((item) => {
                      const idx = runningIdx++;
                      return (
                        <tr key={`item-${idx}`} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-4 text-center font-mono text-xs text-slate-500 tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-4 text-slate-800 text-xs sm:text-sm">{item}</td>
                          <td className="py-2.5 px-4 text-center">
                            <div className="inline-flex items-center gap-1">
                              {[1, 2, 3, 4].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    setScores((prev) => prev.map((s, i) => (i === idx ? val : s)))
                                  }
                                  className={`w-8 h-8 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                                    scores[idx] === val
                                      ? 'bg-[#1E3A8A] text-white'
                                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                  }`}
                                >
                                  {val}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="py-2.5 px-4">
                            <input
                              type="text"
                              value={notes[idx]}
                              onChange={(e) =>
                                setNotes((prev) => prev.map((n, i) => (i === idx ? e.target.value : n)))
                              }
                              placeholder="Opsional..."
                              className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-[#065F46]"
                            />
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

        {/* Kesimpulan & TTD */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <label className="block text-sm font-bold text-slate-900 mb-2">Kesimpulan Supervisi</label>
            <textarea
              rows={3}
              value={kesimpulan}
              onChange={(e) => setKesimpulan(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Penandatangan</h3>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Kepala Sekolah</label>
            <input
              type="text"
              value={kepalaSekolah}
              onChange={(e) => setKepalaSekolah(e.target.value)}
              placeholder="Nama lengkap Kepala Sekolah..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>
        </div>
      </div>
    </FormShell>
  );
}
