import { Fragment, useState } from 'react';
import { FORM_BY_CODE } from '../../config/formsCatalog';
import { AppSettings, DocExportPayload, NavView } from '../../types/sipm';
import { FormShell } from '../FormShell';

const UMUM_SUBJECTS = ['Bahasa Inggris', 'Bahasa Indonesia', 'Matematika', 'IPA', 'PKN', 'TIK'];
const SYARI_SUBJECTS = ['Aqidah', 'Fiqih', 'Al\'qur\'an', 'Hadist', 'Bahasa Arab', 'Ilmu Nahwu', 'Ilmu Shorob'];

const ROW_TEMPLATES = [
  { id: 'smp_sem1', no: '1', group: 'SMP (Tsanawiyah)', label: 'Semester I Kelas VII', isMeta: false },
  { id: 'smp_sem2', no: '2', group: 'SMP (Tsanawiyah)', label: 'Semester II Kelas VII', isMeta: false },
  { id: 'smp_kkm', no: '3', group: 'SMP (Tsanawiyah)', label: 'KKM Mata Pelajaran', isMeta: true },
  { id: 'smp_kinerja', no: '4', group: 'SMP (Tsanawiyah)', label: 'Kinerja (Pencapaian)', isComputed: true },
  { id: 'sma_sem1', no: '1', group: 'SMA (Aliyah)', label: 'Semester I Kelas XI', isMeta: false },
  { id: 'sma_sem2', no: '2', group: 'SMA (Aliyah)', label: 'Semester II Kelas XI', isMeta: false },
  { id: 'sma_kkm', no: '3', group: 'SMA (Aliyah)', label: 'KKM Mata Pelajaran', isMeta: true },
  { id: 'sma_kinerja', no: '4', group: 'SMA (Aliyah)', label: 'Kinerja (Pencapaian)', isComputed: true },
];

type ScoreGrid = Record<string, number[]>;

function createInitialGrid(colCount: number, baseValues: Record<string, number>): ScoreGrid {
  const grid: ScoreGrid = {};
  for (const r of ROW_TEMPLATES) {
    if (r.isComputed) continue;
    const base = baseValues[r.id] ?? 78;
    grid[r.id] = Array.from({ length: colCount }, (_, i) => base + ((i * 2) % 5) - 1);
  }
  return grid;
}

interface Form0402Props {
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

export function Form0402({ settings, onNavigate, onArchiveUpdated }: Form0402Props) {
  const formCode = 'AIS-FRM-QLA.04.02';
  const catalog = FORM_BY_CODE[formCode];

  const [periodeTahun, setPeriodeTahun] = useState(settings.tahunPelajaranDefault);
  const [umumGrid, setUmumGrid] = useState<ScoreGrid>(() =>
    createInitialGrid(UMUM_SUBJECTS.length, {
      smp_sem1: 81,
      smp_sem2: 84,
      smp_kkm: 75,
      sma_sem1: 82,
      sma_sem2: 85,
      sma_kkm: 76,
    })
  );
  const [syariGrid, setSyariGrid] = useState<ScoreGrid>(() =>
    createInitialGrid(SYARI_SUBJECTS.length, {
      smp_sem1: 83,
      smp_sem2: 86,
      smp_kkm: 75,
      sma_sem1: 84,
      sma_sem2: 87,
      sma_kkm: 78,
    })
  );
  const [umumKet, setUmumKet] = useState<Record<string, string>>({
    smp_sem1: 'Tercapai',
    smp_sem2: 'Meningkat',
    smp_kkm: 'Standar',
    smp_kinerja: 'Melampaui KKM',
    sma_sem1: 'Tercapai',
    sma_sem2: 'Meningkat',
    sma_kkm: 'Standar',
    sma_kinerja: 'Melampaui KKM',
  });
  const [syariKet, setSyariKet] = useState<Record<string, string>>({
    smp_sem1: 'Tercapai',
    smp_sem2: 'Meningkat',
    smp_kkm: 'Standar',
    smp_kinerja: 'Melampaui KKM',
    sma_sem1: 'Tercapai',
    sma_sem2: 'Meningkat',
    sma_kkm: 'Standar',
    sma_kinerja: 'Melampaui KKM',
  });

  const [catatanAnalisis, setCatatanAnalisis] = useState(
    'Capaian pembelajaran semester II pada jenjang Tsanawiyah (SMP) dan Aliyah (SMA) menunjukkan peningkatan konsisten di atas KKM pada kelompok Mata Pelajaran Umum maupun Syar\'i. Perlu penguatan tambahan pada mata pelajaran eksakta dan Ilmu Shorob untuk optimalisasi capaian semester depan.'
  );

  const [kabidPengajaran, setKabidPengajaran] = useState('');
  const [mudirDirektorat, setMudirDirektorat] = useState('');
  const [mudirAam, setMudirAam] = useState('');

  const getRowValues = (grid: ScoreGrid, rowId: string, colCount: number): number[] => {
    if (rowId === 'smp_kinerja') {
      const s2 = grid.smp_sem2 || Array(colCount).fill(0);
      const kkm = grid.smp_kkm || Array(colCount).fill(0);
      return s2.map((v, i) => Number((v - kkm[i]).toFixed(1)));
    }
    if (rowId === 'sma_kinerja') {
      const s2 = grid.sma_sem2 || Array(colCount).fill(0);
      const kkm = grid.sma_kkm || Array(colCount).fill(0);
      return s2.map((v, i) => Number((v - kkm[i]).toFixed(1)));
    }
    return grid[rowId] || Array(colCount).fill(0);
  };

  const rowAvg = (vals: number[]) =>
    vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;

  const updateCell = (
    setter: React.Dispatch<React.SetStateAction<ScoreGrid>>,
    rowId: string,
    colIdx: number,
    value: number
  ) => {
    setter((prev) => ({
      ...prev,
      [rowId]: (prev[rowId] || []).map((v, i) => (i === colIdx ? value : v)),
    }));
  };

  const buildTableRows = (
    subjects: string[],
    grid: ScoreGrid,
    ketMap: Record<string, string>,
    showGroupRows: boolean
  ): string[][] => {
    const out: string[][] = [];
    let lastGroup = '';
    for (const r of ROW_TEMPLATES) {
      if (r.group !== lastGroup) {
        if (showGroupRows) {
          out.push([r.group, ...Array(subjects.length + 3).fill('__SPAN__')]);
        } else if (lastGroup !== '') {
          out.push(['', ...Array(subjects.length + 3).fill('')]);
        }
        lastGroup = r.group;
      }
      const vals = getRowValues(grid, r.id, subjects.length);
      const avg = rowAvg(vals);
      out.push([
        r.no,
        r.label,
        ...vals.map((v) => (r.isComputed && v > 0 ? `+${v.toFixed(1)}` : v.toFixed(1))),
        r.isComputed && avg > 0 ? `+${avg.toFixed(1)}` : avg.toFixed(1),
        ketMap[r.id] || '-',
      ]);
    }
    return out;
  };

  const umumAvgSmp = rowAvg(getRowValues(umumGrid, 'smp_sem2', UMUM_SUBJECTS.length));
  const umumAvgSma = rowAvg(getRowValues(umumGrid, 'sma_sem2', UMUM_SUBJECTS.length));
  const syariAvgSmp = rowAvg(getRowValues(syariGrid, 'smp_sem2', SYARI_SUBJECTS.length));
  const syariAvgSma = rowAvg(getRowValues(syariGrid, 'sma_sem2', SYARI_SUBJECTS.length));

  const buildDocPayload = (): DocExportPayload => ({
    action: 'exportToGoogleDoc',
    formCode,
    formTitle: catalog.fullTitle,
    revisi: catalog.revisi,
    tanggalTerbit: catalog.tanggalTerbit,
    halaman: catalog.halaman,
    metaFields: [{ label: 'Periode Tahun', value: periodeTahun }],
    sections: [
      {
        type: 'table',
        headers: ['No', 'Jenjang Kelas SMP & SMA', ...UMUM_SUBJECTS, 'Rata-rata Mata Pelajaran', 'Keterangan'],
        headerRows: [
          [
            { label: 'No', rowSpan: 2 },
            { label: 'Jenjang Kelas SMP & SMA', rowSpan: 2 },
            { label: 'Nilai Raport Rata-rata Mata Pelajaran Umum', colSpan: UMUM_SUBJECTS.length },
            { label: 'Rata-rata Mata Pelajaran', rowSpan: 2 },
            { label: 'Keterangan', rowSpan: 2 },
          ],
          UMUM_SUBJECTS.map((s) => ({ label: s })),
        ],
        rows: buildTableRows(UMUM_SUBJECTS, umumGrid, umumKet, true),
        colAligns: ['center', 'left', ...UMUM_SUBJECTS.map(() => 'center' as const), 'center', 'left'],
      },
      {
        type: 'table',
        title: 'Halaman 2 — Nilai Raport Rata-rata Mata Pelajaran Syar\'i',
        headers: ['No', 'Santri baru Tsanawiyah & Aliyah (Kelas)', ...SYARI_SUBJECTS, 'Rata-rata Mata Pelajaran', 'Keterangan'],
        headerRows: [
          [
            { label: 'No', rowSpan: 2 },
            { label: 'Santri baru Tsanawiyah & Aliyah (Kelas)', rowSpan: 2 },
            { label: 'Nilai Raport Rata-rata Mata Pelajaran Syar\'i', colSpan: SYARI_SUBJECTS.length },
            { label: 'Rata-rata Mata Pelajaran', rowSpan: 2 },
            { label: 'Keterangan', rowSpan: 2 },
          ],
          SYARI_SUBJECTS.map((s) => ({ label: s })),
        ],
        rows: buildTableRows(SYARI_SUBJECTS, syariGrid, syariKet, true),
        colAligns: ['center', 'left', ...SYARI_SUBJECTS.map(() => 'center' as const), 'center', 'left'],
      },
      {
        type: 'text',
        title: 'Catatan Analisis :',
        content: catatanAnalisis,
      },
    ],
    summaryLines: [],
    signatures: [
      { roleLabel: 'Disiapkan,', position: 'Kabid Pengajaran', name: kabidPengajaran },
      { roleLabel: 'Diperiksa,', position: 'Mudir Direktorat', name: mudirDirektorat },
      { roleLabel: 'Diketahui,', position: 'Mudir Aam', name: mudirAam },
    ],
    signatureStyle: 'boxed',
    fileNameSuffix: periodeTahun.replace(/\//g, '-'),
    periode: periodeTahun,
    ringkasan: `Umum (SMP ${umumAvgSmp.toFixed(1)} / SMA ${umumAvgSma.toFixed(1)}) · Syar'i (SMP ${syariAvgSmp.toFixed(1)} / SMA ${syariAvgSma.toFixed(1)})`,
  });

  const buildSaveData = () => ({
    periode: periodeTahun,
    ringkasan: `Umum SMP ${umumAvgSmp.toFixed(1)}/SMA ${umumAvgSma.toFixed(1)} · Syar'i SMP ${syariAvgSmp.toFixed(1)}/SMA ${syariAvgSma.toFixed(1)}`,
    data: {
      periodeTahun,
      umumGrid,
      syariGrid,
      umumKet,
      syariKet,
      catatanAnalisis,
      signatures: { kabidPengajaran, mudirDirektorat, mudirAam },
    },
  });

  const renderGridCard = (
    title: string,
    colHeading: string,
    groupHeading: string,
    subjects: string[],
    grid: ScoreGrid,
    setGrid: React.Dispatch<React.SetStateAction<ScoreGrid>>,
    ketMap: Record<string, string>,
    setKetMap: React.Dispatch<React.SetStateAction<Record<string, string>>>
  ) => (
    <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-100">
        <h2 className="text-sm font-bold text-slate-900">{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
              <th rowSpan={2} className="py-2.5 px-3 w-10 text-center border-r border-slate-200">No</th>
              <th rowSpan={2} className="py-2.5 px-3 min-w-[175px] border-r border-slate-200">{colHeading}</th>
              <th colSpan={subjects.length} className="py-2 px-2 text-center border-b border-r border-slate-200 bg-emerald-50/50 text-[#065F46]">
                {groupHeading}
              </th>
              <th rowSpan={2} className="py-2.5 px-2.5 text-center border-r border-slate-200 bg-emerald-50/50 text-[#065F46]">
                Rata-rata Mata Pelajaran
              </th>
              <th rowSpan={2} className="py-2.5 px-3 min-w-[130px]">Keterangan</th>
            </tr>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
              {subjects.map((subj) => (
                <th key={subj} className="py-2 px-2 text-center border-r border-slate-200 whitespace-nowrap">
                  {subj}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ROW_TEMPLATES.map((row, rIdx) => {
              const showGroupHeader = rIdx === 0 || ROW_TEMPLATES[rIdx - 1].group !== row.group;
              const vals = getRowValues(grid, row.id, subjects.length);
              const avg = rowAvg(vals);
              return (
                <Fragment key={row.id}>
                  {showGroupHeader && (
                    <tr className="bg-slate-100/80">
                      <td
                        colSpan={subjects.length + 4}
                        className="py-2 px-3 font-bold text-slate-800 text-xs"
                      >
                        {row.group}
                      </td>
                    </tr>
                  )}
                  <tr
                    className={row.isComputed ? 'bg-blue-50/40 font-semibold' : 'hover:bg-slate-50/60'}
                  >
                    <td className="py-2 px-3 text-center font-mono text-slate-500 border-r border-slate-100">
                      {row.no}
                    </td>
                    <td className="py-2 px-3 border-r border-slate-100 font-medium text-slate-800">
                      {row.label}
                    </td>
                    {vals.map((val, cIdx) => (
                      <td key={`${row.id}-${cIdx}`} className="py-1.5 px-1.5 text-center border-r border-slate-100">
                        {row.isComputed ? (
                          <span
                            className={`font-mono tabular-nums font-bold ${
                              val >= 0 ? 'text-[#065F46]' : 'text-red-600'
                            }`}
                          >
                            {val > 0 ? `+${val.toFixed(1)}` : val.toFixed(1)}
                          </span>
                        ) : (
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step="0.5"
                            value={val}
                            onChange={(e) =>
                              updateCell(setGrid, row.id, cIdx, Number(e.target.value) || 0)
                            }
                            className="w-16 mx-auto block px-1.5 py-1 text-center font-mono tabular-nums border border-slate-200 rounded focus:outline-none focus:border-[#065F46]"
                          />
                        )}
                      </td>
                    ))}
                    <td className="py-2 px-2 text-center font-mono font-bold tabular-nums border-r border-slate-100 text-[#065F46] bg-emerald-50/30">
                      {row.isComputed && avg > 0 ? `+${avg.toFixed(1)}` : avg.toFixed(1)}
                    </td>
                    <td className="py-1.5 px-2">
                      <input
                        type="text"
                        value={ketMap[row.id] || ''}
                        onChange={(e) =>
                          setKetMap((prev) => ({ ...prev, [row.id]: e.target.value }))
                        }
                        className="w-full px-2 py-1 text-xs border border-slate-200 rounded focus:outline-none focus:border-[#065F46]"
                      />
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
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
    >
      <div className="space-y-5">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-wrap items-end justify-between gap-4">
          <div className="w-full sm:w-72">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Periode Tahun
            </label>
            <input
              type="text"
              value={periodeTahun}
              onChange={(e) => setPeriodeTahun(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>
          <div className="flex flex-wrap gap-6 text-xs">
            <div>
              <span className="text-slate-500 block">Mapel Umum (Sem II)</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                SMP {umumAvgSmp.toFixed(1)} · SMA {umumAvgSma.toFixed(1)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Mapel Syar&apos;i (Sem II)</span>
              <span className="font-mono font-bold text-[#065F46] tabular-nums">
                SMP {syariAvgSmp.toFixed(1)} · SMA {syariAvgSma.toFixed(1)}
              </span>
            </div>
          </div>
        </div>

        {renderGridCard(
          'Halaman 1 — Mata Pelajaran Umum',
          'Jenjang Kelas SMP & SMA',
          'Nilai Raport Rata-rata Mata Pelajaran Umum',
          UMUM_SUBJECTS,
          umumGrid,
          setUmumGrid,
          umumKet,
          setUmumKet
        )}
        {renderGridCard(
          'Halaman 2 — Mata Pelajaran Syar\'i',
          'Santri baru Tsanawiyah & Aliyah (Kelas)',
          'Nilai Raport Rata-rata Mata Pelajaran Syar\'i',
          SYARI_SUBJECTS,
          syariGrid,
          setSyariGrid,
          syariKet,
          setSyariKet
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <label className="block text-sm font-bold text-slate-900 mb-2">Catatan Analisis :</label>
            <textarea
              rows={4}
              value={catatanAnalisis}
              onChange={(e) => setCatatanAnalisis(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Pejabat Penandatangan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Disiapkan, Kabid Pengajaran</label>
                <input
                  type="text"
                  value={kabidPengajaran}
                  onChange={(e) => setKabidPengajaran(e.target.value)}
                  placeholder="Nama..."
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Diperiksa, Mudir Direktorat</label>
                <input
                  type="text"
                  value={mudirDirektorat}
                  onChange={(e) => setMudirDirektorat(e.target.value)}
                  placeholder="Nama..."
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Diketahui, Mudir Aam</label>
                <input
                  type="text"
                  value={mudirAam}
                  onChange={(e) => setMudirAam(e.target.value)}
                  placeholder="Nama..."
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </FormShell>
  );
}
