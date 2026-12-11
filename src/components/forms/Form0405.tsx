import { Fragment, useState } from 'react';
import {
  FORM_0405_GROUPS,
  FORM_BY_CODE,
  getStandardPredicate,
} from '../../config/formsCatalog';
import { AppSettings, DocExportPayload, DocTableCell, NavView } from '../../types/sipm';
import { FormShell } from '../FormShell';

const TOTAL_ITEMS = FORM_0405_GROUPS.reduce((acc, g) => acc + g.items.length, 0); // 27
const MAX_SCORE = TOTAL_ITEMS * 4; // 108

interface Form0405Props {
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

export function Form0405({ settings, onNavigate, onArchiveUpdated }: Form0405Props) {
  const formCode = 'AIS-FRM-QLA.04.05';
  const catalog = FORM_BY_CODE[formCode];

  const [tahunPelajaran, setTahunPelajaran] = useState(settings.tahunPelajaranDefault);
  const [namaGuru, setNamaGuru] = useState('');
  const [namaSekolah, setNamaSekolah] = useState('SMAIT Pesantren Islam Internasional Al-Andalus');
  const [scores, setScores] = useState<number[]>(() => Array(TOTAL_ITEMS).fill(3));
  const [notes, setNotes] = useState<string[]>(() => Array(TOTAL_ITEMS).fill(''));
  const [kesimpulan, setKesimpulan] = useState(
    'Kelengkapan Buku Kerja 1 sampai 4 guru secara umum baik. Dokumen analisis butir soal dan evaluasi diri agar diperbarui secara berkala.'
  );
  const [kepalaSekolah, setKepalaSekolah] = useState('');

  const totalSkor = scores.reduce((a, b) => a + b, 0);
  const persentase = (totalSkor / MAX_SCORE) * 100;
  const predikat = getStandardPredicate(persentase);

  const buildDocPayload = (): DocExportPayload => {
    const styledRows: (string | DocTableCell)[][] = [];
    const tableRows: string[][] = [];
    let idx = 0;

    for (const grp of FORM_0405_GROUPS) {
      tableRows.push([`${grp.code}. ${grp.title}`, '__SPAN__', '__SPAN__', '__SPAN__']);
      const count = grp.items.length;
      grp.items.forEach((item, itemPos) => {
        const s = scores[idx];
        const rowCells: (string | DocTableCell)[] = [];
        if (itemPos === 0) {
          rowCells.push({ text: `${grp.code}.`, align: 'center', bold: true });
          rowCells.push({ text: `${grp.title} :`, rowSpan: count, bold: true });
        } else {
          rowCells.push({ text: '' });
        }
        rowCells.push({ text: item });
        rowCells.push({ text: s === 4 ? 'X' : '', align: 'center', bold: true });
        rowCells.push({ text: s === 3 ? 'X' : '', align: 'center', bold: true });
        rowCells.push({ text: s === 2 ? 'X' : '', align: 'center', bold: true });
        rowCells.push({ text: s === 1 ? 'X' : '', align: 'center', bold: true });
        rowCells.push({ text: s === 0 ? 'X' : '', align: 'center', bold: true });
        rowCells.push({ text: notes[idx] || '' });

        styledRows.push(rowCells);
        tableRows.push([String(idx + 1), item, String(s), notes[idx] || '-']);
        idx++;
      });
    }

    styledRows.push([
      { text: '' },
      { text: '' },
      { text: 'JUMLAH', bold: true },
      {
        text: `${totalSkor} / ${MAX_SCORE} (${persentase.toFixed(1)}%)`,
        colSpan: 5,
        align: 'center',
        bold: true,
      },
      { text: predikat, bold: true },
    ]);

    return {
      action: 'exportToGoogleDoc',
      formCode,
      formTitle: catalog.fullTitle,
      revisi: catalog.revisi,
      tanggalTerbit: catalog.tanggalTerbit,
      halaman: catalog.halaman,
      metaLayout: 'boxed-1col',
      metaFields: [
        { label: 'Tahun Pelajaran', value: tahunPelajaran },
        { label: 'Nama Guru', value: namaGuru },
        { label: 'Nama Sekolah', value: namaSekolah },
      ],
      introBlock: {
        lines: [
          'Petunjuk : Berilah tanda silang (X) pada kolom yang tersedia sesuai dengan Supervisi Saudara',
        ],
      },
      sections: [
        {
          type: 'table',
          compact: true,
          headers: ['No', 'Kode', 'Aspek yang dinilai', '4', '3', '2', '1', '0', 'Keterangan'],
          headerRows: [
            [
              { label: 'No', rowSpan: 2 },
              { label: 'Kode', rowSpan: 2 },
              { label: 'Aspek yang dinilai', rowSpan: 2 },
              { label: 'Skor Perolehan', colSpan: 5 },
              { label: 'Keterangan', rowSpan: 2 },
            ],
            [
              { label: '4' },
              { label: '3' },
              { label: '2' },
              { label: '1' },
              { label: '0' },
            ],
          ],
          rows: tableRows,
          styledRows,
          colAligns: ['center', 'left', 'left', 'center', 'center', 'center', 'center', 'center', 'left'],
        },
        {
          type: 'formula',
          tableTitle: 'Keterangan :',
          tableRows: [
            ['86 % - 100 %', '= baik sekali'],
            ['71 % - 85 %', '= baik'],
            ['55 % - 70 %', '= cukup'],
            ['< 55 %', '= kurang'],
          ],
        },
        {
          type: 'text',
          title: 'Kesimpulan:',
          content: kesimpulan,
        },
      ],
      summaryLines: [],
      signatures: [
        { roleLabel: '', position: 'Kepala Sekolah', name: kepalaSekolah },
        { roleLabel: '', position: 'Guru yang Disupervisi', name: namaGuru },
      ],
      signatureStyle: 'boxed',
      fileNameSuffix: `${(namaGuru || 'Guru').replace(/\s+/g, '_')}_${tahunPelajaran.replace(/\//g, '-')}`,
      periode: tahunPelajaran,
      ringkasan: `${namaGuru || 'Guru'} · Skor ${totalSkor}/108 (${persentase.toFixed(1)}% — ${predikat})`,
    };
  };

  const buildSaveData = () => ({
    periode: tahunPelajaran,
    ringkasan: `${namaGuru || 'Guru'} · Skor ${totalSkor}/108 · ${persentase.toFixed(1)}% (${predikat})`,
    data: { tahunPelajaran, namaGuru, namaSekolah, scores, notes, totalSkor, persentase, predikat, kesimpulan, kepalaSekolah },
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
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun Pelajaran</label>
              <input
                type="text"
                value={tahunPelajaran}
                onChange={(e) => setTahunPelajaran(e.target.value)}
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
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Sekolah</label>
              <input
                type="text"
                value={namaSekolah}
                onChange={(e) => setNamaSekolah(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500">Persentase Kelengkapan</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono tabular-nums text-[#065F46]">
                  {persentase.toFixed(1)}%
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
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
              Skor Perolehan (4 · 3 · 2 · 1 · 0) — 86–100% Baik Sekali · 71–85% Baik · 55–70% Cukup · &lt;55% Kurang
            </div>
          </div>
        </div>

        {/* 27 Items Buku Kerja 1-4 */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Buku Kerja 1 s.d. 4 (27 Komponen)</h2>
              <p className="text-xs text-slate-500 mt-0.5">Pilih skor perolehan (4, 3, 2, 1, atau 0) sesuai kondisi dokumen guru.</p>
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
                  <th className="py-2.5 px-4">Aspek yang dinilai</th>
                  <th className="py-2.5 px-4 w-52 text-center">Skor Perolehan (4–0)</th>
                  <th className="py-2.5 px-4 w-56">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {FORM_0405_GROUPS.map((grp) => (
                  <Fragment key={`bk-${grp.code}`}>
                    <tr className="bg-slate-100/80">
                      <td colSpan={4} className="py-2 px-4 text-xs font-bold text-slate-800">
                        {grp.code}. {grp.title} ({grp.items.length} item)
                      </td>
                    </tr>
                    {grp.items.map((item) => {
                      const idx = runningIdx++;
                      return (
                        <tr key={`bk-item-${idx}`} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-4 text-center font-mono text-xs text-slate-500 tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-4 text-slate-800 text-xs sm:text-sm">{item}</td>
                          <td className="py-2.5 px-4 text-center">
                            <div className="inline-flex items-center gap-1">
                              {[4, 3, 2, 1, 0].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    setScores((prev) => prev.map((s, i) => (i === idx ? val : s)))
                                  }
                                  className={`w-8 h-8 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                                    scores[idx] === val
                                      ? val === 0
                                        ? 'bg-red-600 text-white'
                                        : 'bg-[#1E3A8A] text-white'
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
                              placeholder="Catatan..."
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <label className="block text-sm font-bold text-slate-900 mb-2">Kesimpulan</label>
            <textarea
              rows={3}
              value={kesimpulan}
              onChange={(e) => setKesimpulan(e.target.value)}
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
              Guru yang Disupervisi: <span className="font-semibold text-slate-800">{namaGuru || '(otomatis mengikuti Nama Guru di atas)'}</span>
            </div>
          </div>
        </div>
      </div>
    </FormShell>
  );
}
