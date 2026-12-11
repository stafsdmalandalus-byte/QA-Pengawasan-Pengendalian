import { useState } from 'react';
import {
  FORM_0406_ITEMS,
  FORM_BY_CODE,
  formatIndonesianDate,
  getForm0406Predicate,
} from '../../config/formsCatalog';
import { AppSettings, DocExportPayload, NavView } from '../../types/sipm';
import { FormShell } from '../FormShell';

const MAX_SCORE = FORM_0406_ITEMS.length * 4; // 56

interface Form0406Props {
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

export function Form0406({ settings, onNavigate, onArchiveUpdated }: Form0406Props) {
  const formCode = 'AIS-FRM-QLA.04.06';
  const catalog = FORM_BY_CODE[formCode];

  const [namaGuru, setNamaGuru] = useState('');
  const [mataPelajaran, setMataPelajaran] = useState('');
  const [periodeTahun, setPeriodeTahun] = useState(settings.tahunPelajaranDefault);
  const [kelasSemester, setKelasSemester] = useState('VIII / Genap');
  const [hariTanggal, setHariTanggal] = useState(formatIndonesianDate());
  const [scores, setScores] = useState<number[]>(() => FORM_0406_ITEMS.map(() => 3));
  const [rekomendasi, setRekomendasi] = useState(
    'Pertahankan keteladanan adab, kedisiplinan kehadiran, dan pendekatan tarbawi kepada santri. Tingkatkan variasi metode interaktif di kelas.'
  );
  const [kepalaSekolah, setKepalaSekolah] = useState('');

  const totalSkor = scores.reduce((a, b) => a + b, 0);
  const nilai = (totalSkor / MAX_SCORE) * 100;
  const predikat = getForm0406Predicate(nilai);

  const buildDocPayload = (): DocExportPayload => {
    const styledRows: (string | { text: string; colSpan?: number; rowSpan?: number; align?: 'left' | 'center' | 'right'; bold?: boolean; shaded?: boolean })[][] = [];

    FORM_0406_ITEMS.forEach((it, idx) => {
      const s = scores[idx];
      const isFirstOfGroup = idx === 0 || FORM_0406_ITEMS[idx - 1].kategori !== it.kategori;
      const groupSpan = isFirstOfGroup
        ? FORM_0406_ITEMS.filter((x) => x.kategori === it.kategori).length
        : 0;

      const row: (string | { text: string; colSpan?: number; rowSpan?: number; align?: 'left' | 'center' | 'right'; bold?: boolean })[] = [];
      if (isFirstOfGroup) {
        row.push({ text: it.kategori, rowSpan: groupSpan, align: 'center', bold: true });
      }
      row.push({ text: `${it.no}.`, align: 'center' });
      row.push({ text: it.pernyataan });
      row.push({ text: s === 1 ? 'X' : '', align: 'center', bold: true });
      row.push({ text: s === 2 ? 'X' : '', align: 'center', bold: true });
      row.push({ text: s === 3 ? 'X' : '', align: 'center', bold: true });
      row.push({ text: s === 4 ? 'X' : '', align: 'center', bold: true });
      styledRows.push(row);
    });

    styledRows.push([
      { text: 'Jumlah Total', colSpan: 3, bold: true },
      { text: String(totalSkor), colSpan: 4, align: 'center', bold: true },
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
        { label: 'Nama Guru', value: namaGuru },
        { label: 'Kelas/Semester', value: kelasSemester },
        { label: 'Mata Pelajaran', value: mataPelajaran },
        { label: 'Hari / Tanggal', value: hariTanggal },
        { label: 'Periode Tahun', value: periodeTahun },
      ],
      sections: [
        {
          type: 'table',
          compact: true,
          headers: ['Aspek Penilaian', 'No', 'Pernyataan', '1', '2', '3', '4'],
          headerRows: [
            [
              { label: 'Aspek Penilaian', rowSpan: 2 },
              { label: 'No', rowSpan: 2 },
              { label: 'Pernyataan', rowSpan: 2 },
              { label: 'Pilihan Skore', colSpan: 4 },
            ],
            [{ label: '1' }, { label: '2' }, { label: '3' }, { label: '4' }],
          ],
          rows: FORM_0406_ITEMS.map((it, idx) => [
            it.kategori,
            String(it.no),
            it.pernyataan,
            String(scores[idx]),
          ]),
          styledRows,
          colAligns: ['center', 'center', 'left', 'center', 'center', 'center', 'center'],
        },
        {
          type: 'formula',
          lines: [
            `Nilai = (${totalSkor} / 56) x 100 = ${nilai.toFixed(1)} (${predikat})`,
          ],
          tableTitle: 'Keterangan Nilai :',
          tableCols: 3,
          tableRows: [
            [nilai >= 81 ? 'X' : '', '81 – 100', 'Baik Sekali'],
            [nilai >= 66 && nilai < 81 ? 'X' : '', '66 – 80', 'Baik'],
            [nilai >= 51 && nilai < 66 ? 'X' : '', '51 – 65', 'Cukup'],
            [nilai < 51 ? 'X' : '', '20 – 50', 'Kurang'],
          ],
          footnote: '*) Isi (X) kolom sesuai range dari angka nilai yang diperoleh',
        },
        {
          type: 'text',
          title: 'Rekomendasi Pemantau',
          content: rekomendasi,
        },
      ],
      summaryLines: [],
      signatures: [
        { roleLabel: '', position: 'Kepala Sekolah', name: kepalaSekolah },
        { roleLabel: '', position: 'Guru yang Dipantau', name: namaGuru },
      ],
      signatureStyle: 'boxed',
      fileNameSuffix: `${(namaGuru || 'Guru').replace(/\s+/g, '_')}_${periodeTahun.replace(/\//g, '-')}`,
      periode: periodeTahun,
      ringkasan: `${namaGuru || 'Guru'} · Skor ${totalSkor}/56 · Nilai ${nilai.toFixed(1)} (${predikat})`,
    };
  };

  const buildSaveData = () => ({
    periode: periodeTahun,
    ringkasan: `${namaGuru || 'Guru'} · Nilai ${nilai.toFixed(1)} (${predikat})`,
    data: {
      namaGuru,
      mataPelajaran,
      periodeTahun,
      kelasSemester,
      hariTanggal,
      scores,
      totalSkor,
      nilai,
      predikat,
      rekomendasi,
      kepalaSekolah,
    },
  });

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
                value={mataPelajaran}
                onChange={(e) => setMataPelajaran(e.target.value)}
                placeholder="Mata pelajaran..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Periode Tahun</label>
              <input
                type="text"
                value={periodeTahun}
                onChange={(e) => setPeriodeTahun(e.target.value)}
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
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Hari / Tanggal</label>
              <input
                type="text"
                value={hariTanggal}
                onChange={(e) => setHariTanggal(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500">Nilai Pemantauan Guru</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono tabular-nums text-[#065F46]">
                  {nilai.toFixed(1)}
                </span>
                <span className="text-sm font-bold text-slate-900">{predikat}</span>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between text-xs text-slate-600">
                <span>Jumlah Skor</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {totalSkor} / {MAX_SCORE}
                </span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
              81–100 Baik Sekali · 66–80 Baik · 51–65 Cukup · 20–50 Kurang
            </div>
          </div>
        </div>

        {/* 14 Pernyataan */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">14 Pernyataan Pemantauan Kinerja &amp; Kepribadian Guru</h2>
            <button
              type="button"
              onClick={() => setScores(FORM_0406_ITEMS.map(() => 4))}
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
                  <th className="py-2.5 px-4 w-48">Aspek</th>
                  <th className="py-2.5 px-4">Pernyataan</th>
                  <th className="py-2.5 px-4 w-44 text-center">Skor (1–4)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {FORM_0406_ITEMS.map((item, idx) => (
                  <tr key={item.no} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-center font-mono text-xs text-slate-500 tabular-nums">
                      {item.no}
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-slate-700">{item.kategori}</td>
                    <td className="py-3 px-4 text-xs sm:text-sm text-slate-800">{item.pernyataan}</td>
                    <td className="py-3 px-4 text-center">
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <label className="block text-sm font-bold text-slate-900 mb-2">Rekomendasi Pemantau</label>
            <textarea
              rows={3}
              value={rekomendasi}
              onChange={(e) => setRekomendasi(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Penandatangan</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kepala Sekolah</label>
              <input
                type="text"
                value={kepalaSekolah}
                onChange={(e) => setKepalaSekolah(e.target.value)}
                placeholder="Nama lengkap Kepala Sekolah..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div className="text-xs text-slate-500">
              Guru yang Dipantau: <span className="font-semibold text-slate-800">{namaGuru || '(otomatis mengikuti Nama Guru)'}</span>
            </div>
          </div>
        </div>
      </div>
    </FormShell>
  );
}
