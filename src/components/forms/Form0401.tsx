import { useState } from 'react';
import { ClipboardPaste, Plus, Trash2, X } from 'lucide-react';
import { FORM_BY_CODE, formatIndonesianDate } from '../../config/formsCatalog';
import { AppSettings, DocExportPayload, NavView } from '../../types/sipm';
import { FormShell } from '../FormShell';

interface SantriRow {
  id: string;
  nama: string;
  bInggris: number;
  bIndonesia: number;
  matematika: number;
  ipa: number;
  hafalanQuran: number;
  bacaanQuran: number;
  bArab: number;
  selQuran: number;
  selUmum: number;
}

const INITIAL_ROWS: SantriRow[] = [
  {
    id: 's1',
    nama: 'Ahmad Zaki Al-Faruq',
    bInggris: 86,
    bIndonesia: 88,
    matematika: 84,
    ipa: 85,
    hafalanQuran: 90,
    bacaanQuran: 88,
    bArab: 82,
    selQuran: 89,
    selUmum: 85,
  },
  {
    id: 's2',
    nama: 'Fatimah Azzahra Putri',
    bInggris: 90,
    bIndonesia: 91,
    matematika: 87,
    ipa: 89,
    hafalanQuran: 92,
    bacaanQuran: 90,
    bArab: 85,
    selQuran: 91,
    selUmum: 89,
  },
  {
    id: 's3',
    nama: 'Muhammad Farhan Hakim',
    bInggris: 80,
    bIndonesia: 83,
    matematika: 79,
    ipa: 82,
    hafalanQuran: 86,
    bacaanQuran: 84,
    bArab: 78,
    selQuran: 85,
    selUmum: 81,
  },
];

interface Form0401Props {
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

export function Form0401({ settings, onNavigate, onArchiveUpdated }: Form0401Props) {
  const formCode = 'AIS-FRM-QLA.04.01';
  const catalog = FORM_BY_CODE[formCode];

  const [tahunPelajaran, setTahunPelajaran] = useState(settings.tahunPelajaranDefault);
  const [jenjang, setJenjang] = useState('SMPIT & SMAIT Al-Andalus');
  const [rows, setRows] = useState<SantriRow[]>(INITIAL_ROWS);
  const [catatan, setCatatan] = useState(
    'Rata-rata potensi akademik dan Al-Qur\'an santri baru berada pada kategori baik sebagai dasar penempatan kelas dan program matrikulasi.'
  );
  const [penanggungJawab, setPenanggungJawab] = useState('');
  const [mengetahui, setMengetahui] = useState('');

  // Paste from Excel / CSV modal
  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState('');

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}`,
        nama: '',
        bInggris: 0,
        bIndonesia: 0,
        matematika: 0,
        ipa: 0,
        hafalanQuran: 0,
        bacaanQuran: 0,
        bArab: 0,
        selQuran: 0,
        selUmum: 0,
      },
    ]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const updateField = (id: string, field: keyof SantriRow, value: string | number) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const handleApplyPaste = () => {
    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: SantriRow[] = lines.map((line, idx) => {
      const cols = line.includes('\t') ? line.split('\t') : line.split(',');
      const num = (i: number) => {
        const v = Number((cols[i] || '').replace(/[^\d.]/g, ''));
        return Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : 0;
      };
      return {
        id: `paste-${Date.now()}-${idx}`,
        nama: (cols[0] || `Santri ${idx + 1}`).trim(),
        bInggris: num(1),
        bIndonesia: num(2),
        matematika: num(3),
        ipa: num(4),
        hafalanQuran: num(5),
        bacaanQuran: num(6),
        bArab: num(7),
        selQuran: num(8),
        selUmum: num(9),
      };
    });

    setRows(parsed);
    setPasteText('');
    setShowPaste(false);
  };

  const getHasilSeleksi = (r: SantriRow) => (r.selQuran + r.selUmum) / 2;

  const avg = (getter: (r: SantriRow) => number) => {
    if (rows.length === 0) return 0;
    return rows.reduce((acc, r) => acc + getter(r), 0) / rows.length;
  };

  const avgIng = avg((r) => r.bInggris);
  const avgInd = avg((r) => r.bIndonesia);
  const avgMtk = avg((r) => r.matematika);
  const avgIpa = avg((r) => r.ipa);
  const avgHaf = avg((r) => r.hafalanQuran);
  const avgBac = avg((r) => r.bacaanQuran);
  const avgArb = avg((r) => r.bArab);
  const avgSelQ = avg((r) => r.selQuran);
  const avgSelU = avg((r) => r.selUmum);
  const avgHasil = avg((r) => getHasilSeleksi(r));

  const buildDocPayload = (): DocExportPayload => ({
    action: 'exportToGoogleDoc',
    formCode,
    formTitle: catalog.fullTitle,
    revisi: catalog.revisi,
    tanggalTerbit: catalog.tanggalTerbit,
    halaman: catalog.halaman,
    metaFields: [],
    sections: [
      {
        type: 'table',
        headers: [
          'No',
          'Nama Santri/wati',
          'Bahasa Inggris',
          'Bahasa Indonesia',
          'Matematika',
          'IPA',
          'Hafalan Qur\'an',
          'Bacaan Al Qur\'an',
          'Bahasa Arab',
          'Al-Qur\'an',
          'Nilai Umum',
          'Hasil Seleksi',
        ],
        headerRows: [
          [
            { label: 'No', rowSpan: 2 },
            { label: 'Nama Santri/wati', rowSpan: 2 },
            { label: 'Nilai Rapor Mata Pelajaran Umum & Al Qur\'an Santri Baru', colSpan: 7 },
            { label: 'Nilai Rata-rata Hasil Seleksi', colSpan: 3 },
          ],
          [
            { label: 'Bahasa Inggris' },
            { label: 'Bahasa Indonesia' },
            { label: 'Matematika' },
            { label: 'IPA' },
            { label: 'Hafalan Qur\'an' },
            { label: 'Bacaan Al Qur\'an' },
            { label: 'Bahasa Arab' },
            { label: 'Al-Qur\'an' },
            { label: 'Nilai Umum' },
            { label: 'Hasil Seleksi' },
          ],
        ],
        rows: rows.map((r, idx) => [
          String(idx + 1),
          r.nama || '-',
          String(r.bInggris),
          String(r.bIndonesia),
          String(r.matematika),
          String(r.ipa),
          String(r.hafalanQuran),
          String(r.bacaanQuran),
          String(r.bArab),
          String(r.selQuran),
          String(r.selUmum),
          getHasilSeleksi(r).toFixed(1),
        ]),
        colAligns: [
          'center',
          'left',
          'center',
          'center',
          'center',
          'center',
          'center',
          'center',
          'center',
          'center',
          'center',
          'center',
        ],
        footerRow: [
          '',
          'Rata-rata',
          avgIng.toFixed(1),
          avgInd.toFixed(1),
          avgMtk.toFixed(1),
          avgIpa.toFixed(1),
          avgHaf.toFixed(1),
          avgBac.toFixed(1),
          avgArb.toFixed(1),
          avgSelQ.toFixed(1),
          avgSelU.toFixed(1),
          avgHasil.toFixed(1),
        ],
      },
    ],
    summaryLines: [],
    signatures:
      penanggungJawab.trim() || mengetahui.trim()
        ? [
            { roleLabel: 'Disiapkan oleh,', position: 'Panitia PSB / Kasi. Kurikulum', name: penanggungJawab },
            {
              roleLabel: 'Mengetahui,',
              position: 'Kepala Sekolah / Kabid. Pengajaran',
              name: mengetahui,
              dateLocation: `Bogor, ${formatIndonesianDate()}`,
            },
          ]
        : [],
    fileNameSuffix: tahunPelajaran.replace(/\//g, '-'),
    periode: tahunPelajaran,
    ringkasan: `${rows.length} Santri · Rata-rata Hasil Seleksi ${avgHasil.toFixed(1)}`,
  });

  const buildSaveData = () => ({
    periode: tahunPelajaran,
    ringkasan: `${rows.length} Santri · Rata-rata Seleksi ${avgHasil.toFixed(1)}`,
    data: { tahunPelajaran, jenjang, rows, catatan, penanggungJawab, mengetahui },
  });

  const numericCols: { key: keyof SantriRow; label: string; group: 'rapor' | 'seleksi' }[] = [
    { key: 'bInggris', label: 'Bahasa Inggris', group: 'rapor' },
    { key: 'bIndonesia', label: 'Bahasa Indonesia', group: 'rapor' },
    { key: 'matematika', label: 'Matematika', group: 'rapor' },
    { key: 'ipa', label: 'IPA', group: 'rapor' },
    { key: 'hafalanQuran', label: 'Hafalan Qur\'an', group: 'rapor' },
    { key: 'bacaanQuran', label: 'Bacaan Al Qur\'an', group: 'rapor' },
    { key: 'bArab', label: 'Bahasa Arab', group: 'rapor' },
    { key: 'selQuran', label: 'Al-Qur\'an', group: 'seleksi' },
    { key: 'selUmum', label: 'Nilai Umum', group: 'seleksi' },
  ];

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
        {/* Identitas & Ringkasan */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Tahun Pelajaran</label>
              <input
                type="text"
                value={tahunPelajaran}
                onChange={(e) => setTahunPelajaran(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Jenjang / Unit</label>
              <input
                type="text"
                value={jenjang}
                onChange={(e) => setJenjang(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500">Rata-rata Hasil Seleksi</div>
              <div className="mt-1 text-3xl font-bold font-mono tabular-nums text-[#065F46]">
                {avgHasil.toFixed(1)}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {rows.length} santri · Qur&apos;an {avgSelQ.toFixed(1)} · Umum {avgSelU.toFixed(1)}
              </div>
            </div>
          </div>
        </div>

        {/* Tabel Input Santri */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Data Nilai Raport &amp; Seleksi Santri/wati Baru</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Kolom Hasil Seleksi &amp; baris Rata-rata dihitung otomatis.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPaste(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Tempel dari Excel/CSV</span>
              </button>
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Santri</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 text-center w-10">No</th>
                  <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 min-w-[180px]">Nama Santri/wati</th>
                  <th colSpan={7} className="py-2 px-2 border-b border-r border-slate-200 text-center bg-emerald-50/60 text-[#065F46]">
                    Nilai Rapor Mata Pelajaran Umum &amp; Al Qur&apos;an Santri Baru
                  </th>
                  <th colSpan={3} className="py-2 px-2 border-b border-r border-slate-200 text-center bg-blue-50/60 text-[#1E3A8A]">
                    Nilai Rata-rata Hasil Seleksi
                  </th>
                  <th rowSpan={2} className="py-2.5 px-2 w-10 text-center">Hapus</th>
                </tr>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  {numericCols.map((c) => (
                    <th key={c.key} className="py-2 px-1.5 border-r border-slate-200 text-center whitespace-nowrap">
                      {c.label}
                    </th>
                  ))}
                  <th className="py-2 px-2 border-r border-slate-200 text-center whitespace-nowrap">Hasil Seleksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50/60">
                    <td className="py-2 px-3 text-center font-mono text-slate-500 tabular-nums border-r border-slate-100">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-2 border-r border-slate-100">
                      <input
                        type="text"
                        value={row.nama}
                        onChange={(e) => updateField(row.id, 'nama', e.target.value)}
                        placeholder="Nama lengkap santri..."
                        className="w-full px-2 py-1 text-xs border border-slate-200 rounded focus:outline-none focus:border-[#065F46]"
                      />
                    </td>
                    {numericCols.map((c) => (
                      <td key={c.key} className="py-2 px-1 border-r border-slate-100">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={row[c.key] as number}
                          onChange={(e) => updateField(row.id, c.key, Number(e.target.value) || 0)}
                          className="w-14 mx-auto block px-1.5 py-1 text-center font-mono tabular-nums border border-slate-200 rounded focus:outline-none focus:border-[#065F46]"
                        />
                      </td>
                    ))}
                    <td className="py-2 px-2 text-center font-mono font-bold text-[#1E3A8A] tabular-nums border-r border-slate-100 bg-blue-50/30">
                      {getHasilSeleksi(row).toFixed(1)}
                    </td>
                    <td className="py-2 px-2 text-center">
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        disabled={rows.length <= 1}
                        className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                        aria-label="Hapus baris"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100/90 border-t border-slate-200 font-bold text-slate-900">
                  <td colSpan={2} className="py-2.5 px-3 text-right border-r border-slate-200">
                    RATA-RATA KESELURUHAN
                  </td>
                  <td className="py-2.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-200">{avgIng.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-200">{avgInd.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-200">{avgMtk.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-200">{avgIpa.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-200">{avgHaf.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-200">{avgBac.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-200">{avgArb.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-200">{avgSelQ.toFixed(1)}</td>
                  <td className="py-2.5 px-1.5 text-center font-mono tabular-nums border-r border-slate-200">{avgSelU.toFixed(1)}</td>
                  <td className="py-2.5 px-2 text-center font-mono tabular-nums text-[#065F46] border-r border-slate-200">{avgHasil.toFixed(1)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Catatan & TTD */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <label className="block text-sm font-bold text-slate-900 mb-2">Catatan Evaluasi</label>
            <textarea
              rows={3}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Penandatangan</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Panitia PSB / Kasi. Kurikulum</label>
              <input
                type="text"
                value={penanggungJawab}
                onChange={(e) => setPenanggungJawab(e.target.value)}
                placeholder="Nama lengkap..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kepala Sekolah / Kabid. Pengajaran</label>
              <input
                type="text"
                value={mengetahui}
                onChange={(e) => setMengetahui(e.target.value)}
                placeholder="Nama lengkap..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Modal Tempel Excel / CSV */}
      {showPaste && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900">Tempel Data Cepat dari Excel / CSV</h3>
              <button
                type="button"
                onClick={() => setShowPaste(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Urutan kolom per baris (pisahkan dengan Tab dari Excel atau koma):{' '}
              <span className="font-mono text-slate-800">
                Nama, B.Ing, B.Ind, MTK, IPA, Hafalan, Bacaan, B.Arab, Sel.Qur&apos;an, Sel.Umum
              </span>
            </p>
            <textarea
              rows={7}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={`Contoh:\nAbdullah Azzam, 85, 88, 82, 84, 90, 88, 80, 89, 85\nKhadijah Humaira, 92, 90, 88, 87, 94, 91, 86, 92, 89`}
              className="w-full p-3 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPaste(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleApplyPaste}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg cursor-pointer"
              >
                Terapkan ke Tabel
              </button>
            </div>
          </div>
        </div>
      )}
    </FormShell>
  );
}
