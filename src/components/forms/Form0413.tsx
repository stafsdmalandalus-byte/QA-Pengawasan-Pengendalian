import { useState } from 'react';
import { ClipboardPaste, Plus, Trash2, X } from 'lucide-react';
import { FORM_BY_CODE, formatIndonesianDate, getKKMPredicate } from '../../config/formsCatalog';
import { AppSettings, DocExportPayload, NavView } from '../../types/sipm';
import { FormShell } from '../FormShell';

interface NilaiRow {
  id: string;
  nama: string;
  kkm: number;
  ganjil: number;
  genap: number;
}

const INITIAL_NILAI: NilaiRow[] = [
  { id: 'n1', nama: 'Abdullah Faqih Al-Ghifari', kkm: 75, ganjil: 86, genap: 88 },
  { id: 'n2', nama: 'Hafizh Ramadhan', kkm: 75, ganjil: 91, genap: 93 },
  { id: 'n3', nama: 'Naufal Dzaky Pratama', kkm: 75, ganjil: 78, genap: 82 },
  { id: 'n4', nama: 'Rasyid Ridha Kurniawan', kkm: 75, ganjil: 70, genap: 74 },
  { id: 'n5', nama: 'Zaidan Al-Mubarak', kkm: 75, ganjil: 84, genap: 86 },
];

interface Form0413Props {
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

export function Form0413({ settings, onNavigate, onArchiveUpdated }: Form0413Props) {
  const formCode = 'AIS-FRM-QLA.04.13';
  const catalog = FORM_BY_CODE[formCode];

  const [guruMapel, setGuruMapel] = useState('');
  const [mataPelajaran, setMataPelajaran] = useState('Matematika');
  const [kelas, setKelas] = useState('X-A Putra');
  const [tahunPelajaran, setTahunPelajaran] = useState(settings.tahunPelajaranDefault);
  const [defaultKkm, setDefaultKkm] = useState(75);
  const [rows, setRows] = useState<NilaiRow[]>(INITIAL_NILAI);

  const [waliKelas, setWaliKelas] = useState('');
  const [kasiKurikulum, setKasiKurikulum] = useState('');

  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState('');

  const getNilaiAkhir = (r: NilaiRow) => Number(((r.ganjil + r.genap) / 2).toFixed(1));

  const jumlahSantri = rows.length;
  const jumlahTuntas = rows.filter((r) => getNilaiAkhir(r) >= r.kkm).length;
  const jumlahTidakTuntas = jumlahSantri - jumlahTuntas;
  const persenTuntas = jumlahSantri > 0 ? (jumlahTuntas / jumlahSantri) * 100 : 0;
  const persenTidakTuntas = jumlahSantri > 0 ? (jumlahTidakTuntas / jumlahSantri) * 100 : 0;
  const rataRataKelas =
    jumlahSantri > 0
      ? rows.reduce((sum, r) => sum + getNilaiAkhir(r), 0) / jumlahSantri
      : 0;

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: `n-${Date.now()}`, nama: '', kkm: defaultKkm, ganjil: 0, genap: 0 },
    ]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const updateRow = (id: string, field: keyof NilaiRow, value: string | number) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const applyDefaultKkm = () => {
    setRows((prev) => prev.map((r) => ({ ...r, kkm: defaultKkm })));
  };

  const handlePaste = () => {
    const lines = pasteText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const parsed: NilaiRow[] = lines.map((line, idx) => {
      const cols = line.includes('\t') ? line.split('\t') : line.split(',');
      const num = (i: number, fallback = 0) => {
        const v = Number((cols[i] || '').replace(/[^\d.]/g, ''));
        return Number.isFinite(v) ? Math.min(100, Math.max(0, v)) : fallback;
      };
      return {
        id: `np-${Date.now()}-${idx}`,
        nama: (cols[0] || `Santri ${idx + 1}`).trim(),
        kkm: cols.length >= 4 ? num(1, defaultKkm) : defaultKkm,
        ganjil: cols.length >= 4 ? num(2) : num(1),
        genap: cols.length >= 4 ? num(3) : num(2),
      };
    });
    setRows(parsed);
    setPasteText('');
    setShowPaste(false);
  };

  const buildDocPayload = (): DocExportPayload => ({
    action: 'exportToGoogleDoc',
    formCode,
    formTitle: catalog.fullTitle,
    revisi: catalog.revisi,
    tanggalTerbit: catalog.tanggalTerbit,
    halaman: catalog.halaman,
    metaFields: [
      { label: 'Nama Guru Mapel', value: guruMapel },
      { label: 'Mata Pelajaran', value: mataPelajaran },
      { label: 'Kelas', value: kelas },
      { label: 'Tahun Pelajaran', value: tahunPelajaran },
      { label: 'Jumlah Santri', value: `${jumlahSantri} orang` },
    ],
    sections: [
      {
        type: 'table',
        title: 'Daftar Nilai Akhir Tahun Santri',
        headers: [
          'No',
          'Nama Santri',
          'KKM',
          'Nilai Sem. Ganjil',
          'Nilai Sem. Genap',
          'Nilai Akhir Tahun',
          'Predikat',
        ],
        rows: rows.map((r, idx) => {
          const na = getNilaiAkhir(r);
          return [
            String(idx + 1),
            r.nama || '-',
            String(r.kkm),
            String(r.ganjil),
            String(r.genap),
            na.toFixed(1),
            getKKMPredicate(na, r.kkm),
          ];
        }),
        colAligns: ['center', 'left', 'center', 'right', 'right', 'right', 'center'],
      },
      {
        type: 'table',
        title: 'Rekapitulasi Ketuntasan Kelas',
        headers: ['Indikator Rekap', 'Jumlah / Nilai', 'Persentase'],
        rows: [
          ['Jumlah Santri', `${jumlahSantri} santri`, '100,0%'],
          ['Jumlah Santri Tuntas (Nilai Akhir ≥ KKM)', `${jumlahTuntas} santri`, `${persenTuntas.toFixed(1)}%`],
          ['Jumlah Santri Tidak Tuntas (Nilai Akhir < KKM)', `${jumlahTidakTuntas} santri`, `${persenTidakTuntas.toFixed(1)}%`],
          ['Nilai Rata-rata Kelas', rataRataKelas.toFixed(1), '-'],
        ],
        colAligns: ['left', 'center', 'center'],
      },
    ],
    summaryLines: [
      `Nilai Akhir Tahun = (Nilai Semester Ganjil + Nilai Semester Genap) / 2`,
      `Ketuntasan Klasikal: ${jumlahTuntas} dari ${jumlahSantri} santri (${persenTuntas.toFixed(1)}%) — Rata-rata Kelas: ${rataRataKelas.toFixed(1)}`,
    ],
    signatures: [
      { roleLabel: 'Disiapkan oleh,', position: 'Guru Mata Pelajaran', name: guruMapel },
      { roleLabel: 'Diperiksa oleh,', position: 'Wali Kelas', name: waliKelas },
      {
        roleLabel: 'Diketahui oleh,',
        position: 'Kasi. Kurikulum',
        name: kasiKurikulum,
        dateLocation: `Bogor, ${formatIndonesianDate()}`,
      },
    ],
    fileNameSuffix: `${mataPelajaran.replace(/\s+/g, '_')}_${kelas.replace(/\s+/g, '_')}`,
    periode: tahunPelajaran,
    ringkasan: `${mataPelajaran} (${kelas}) · Tuntas ${persenTuntas.toFixed(1)}% · Rata-rata ${rataRataKelas.toFixed(1)}`,
  });

  const buildSaveData = () => ({
    periode: tahunPelajaran,
    ringkasan: `${mataPelajaran} (${kelas}) · ${jumlahTuntas}/${jumlahSantri} Tuntas (${persenTuntas.toFixed(1)}%)`,
    data: { guruMapel, mataPelajaran, kelas, tahunPelajaran, rows, waliKelas, kasiKurikulum },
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
        {/* Identitas & Rekap Otomatis */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Guru Mapel</label>
              <input
                type="text"
                value={guruMapel}
                onChange={(e) => setGuruMapel(e.target.value)}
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
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas</label>
              <input
                type="text"
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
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

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2.5">
            <div className="text-xs font-semibold text-slate-500">Rekap Ketuntasan Kelas Otomatis</div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="text-[11px] text-slate-500">Rata-rata Kelas</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#065F46]">
                  {rataRataKelas.toFixed(1)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">Ketuntasan</div>
                <div className="text-2xl font-bold font-mono tabular-nums text-[#1E3A8A]">
                  {persenTuntas.toFixed(0)}%
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              <div className="flex justify-between">
                <span>Jumlah Santri</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{jumlahSantri}</span>
              </div>
              <div className="flex justify-between">
                <span>Tuntas</span>
                <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                  {jumlahTuntas} ({persenTuntas.toFixed(1)}%)
                </span>
              </div>
              <div className="flex justify-between">
                <span>Tidak Tuntas</span>
                <span className="font-mono font-semibold text-red-700 tabular-nums">
                  {jumlahTidakTuntas} ({persenTidakTuntas.toFixed(1)}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabel Nilai Santri */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Set KKM Massal:</span>
              <input
                type="number"
                min={0}
                max={100}
                value={defaultKkm}
                onChange={(e) => setDefaultKkm(Number(e.target.value) || 75)}
                className="w-16 px-2 py-1 text-xs font-mono text-center border border-slate-300 rounded-md"
              />
              <button
                type="button"
                onClick={applyDefaultKkm}
                className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
              >
                Terapkan
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPaste(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>Tempel Excel/CSV</span>
              </button>
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Santri</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 px-4 w-12 text-center">No</th>
                  <th className="py-3 px-4">Nama Santri</th>
                  <th className="py-3 px-3 w-24 text-center">KKM</th>
                  <th className="py-3 px-3 w-32 text-center">Sem. Ganjil</th>
                  <th className="py-3 px-3 w-32 text-center">Sem. Genap</th>
                  <th className="py-3 px-3 w-32 text-center">Nilai Akhir</th>
                  <th className="py-3 px-4 w-44">Predikat (KKM)</th>
                  <th className="py-3 px-3 w-12 text-center">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, idx) => {
                  const na = getNilaiAkhir(row);
                  const isTuntas = na >= row.kkm;
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-4 text-center font-mono text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          value={row.nama}
                          onChange={(e) => updateRow(row.id, 'nama', e.target.value)}
                          placeholder="Nama santri..."
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded focus:outline-none focus:border-[#065F46]"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={row.kkm}
                          onChange={(e) => updateRow(row.id, 'kkm', Number(e.target.value) || 0)}
                          className="w-16 mx-auto block px-2 py-1.5 text-center font-mono tabular-nums border border-slate-200 rounded"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={row.ganjil}
                          onChange={(e) => updateRow(row.id, 'ganjil', Number(e.target.value) || 0)}
                          className="w-20 mx-auto block px-2 py-1.5 text-center font-mono tabular-nums border border-slate-200 rounded"
                        />
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={row.genap}
                          onChange={(e) => updateRow(row.id, 'genap', Number(e.target.value) || 0)}
                          className="w-20 mx-auto block px-2 py-1.5 text-center font-mono tabular-nums border border-slate-200 rounded"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold tabular-nums text-slate-900">
                        {na.toFixed(1)}
                      </td>
                      <td className="py-2.5 px-4 font-semibold">
                        <span className={isTuntas ? 'text-[#065F46]' : 'text-red-700'}>
                          {getKKMPredicate(na, row.kkm)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => removeRow(row.id)}
                          disabled={rows.length <= 1}
                          className="p-1 text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                          aria-label="Hapus santri"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Penandatangan 3 Kolom */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Pejabat Penandatangan (Rev A/1)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Disiapkan (Guru Mapel)</label>
              <input
                type="text"
                value={guruMapel}
                onChange={(e) => setGuruMapel(e.target.value)}
                placeholder="Nama Guru Mapel..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Diperiksa (Wali Kelas)</label>
              <input
                type="text"
                value={waliKelas}
                onChange={(e) => setWaliKelas(e.target.value)}
                placeholder="Nama Wali Kelas..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Diketahui (Kasi. Kurikulum)</label>
              <input
                type="text"
                value={kasiKurikulum}
                onChange={(e) => setKasiKurikulum(e.target.value)}
                placeholder="Nama Kasi. Kurikulum..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {showPaste && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900">Tempel Daftar Nilai dari Excel/CSV</h3>
              <button
                type="button"
                onClick={() => setShowPaste(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Format: <span className="font-mono">Nama Santri, KKM, Nilai Ganjil, Nilai Genap</span> (atau tanpa KKM: Nama, Ganjil, Genap).
            </p>
            <textarea
              rows={6}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={`Ahmad Fauzan, 75, 84, 88\nMuhammad Iqbal, 75, 79, 83`}
              className="w-full p-3 text-xs font-mono border border-slate-300 rounded-lg"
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
                onClick={handlePaste}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#065F46] rounded-lg cursor-pointer"
              >
                Terapkan
              </button>
            </div>
          </div>
        </div>
      )}
    </FormShell>
  );
}
