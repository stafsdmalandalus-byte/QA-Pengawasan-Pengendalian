import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FORM_BY_CODE, formatIndonesianDate } from '../../config/formsCatalog';
import { AppSettings, DocExportPayload, NavView } from '../../types/sipm';
import { FormShell } from '../FormShell';

interface RKTLRow {
  id: string;
  jenisProgram: string;
  tanggalPelaksanaan: string;
  uraianKegiatan: string;
  penanggungJawab: string;
  hasilTindakLanjut: string;
}

const INITIAL_RKTL: RKTLRow[] = [
  {
    id: 'r1',
    jenisProgram: 'Workshop Penyusunan Modul Ajar & Rubrik HOTS',
    tanggalPelaksanaan: '15 Januari 2027',
    uraianKegiatan: 'Pendampingan guru menyusun modul ajar terintegrasi nilai kepesantrenan dan rubrik asesmen autentik.',
    penanggungJawab: 'Kasi. Kurikulum',
    hasilTindakLanjut: '100% guru mengumpulkan perangkat RPP/Modul Ajar dengan predikat minimal Baik.',
  },
  {
    id: 'r2',
    jenisProgram: 'Penertiban Inventaris Lab & Perpustakaan',
    tanggalPelaksanaan: '22 Januari 2027',
    uraianKegiatan: 'Pemutakhiran kartu pemeliharaan alat lab komputer dan katalogisasi digital buku perpustakaan.',
    penanggungJawab: 'Kepala TU & Kepala Lab',
    hasilTindakLanjut: 'Daftar Inventaris Ruang (DIR) dan catatan software tervalidasi lengkap.',
  },
  {
    id: 'r3',
    jenisProgram: 'Pembinaan Kedisiplinan & Supervisi Klinis Guru',
    tanggalPelaksanaan: '05 Februari 2027',
    uraianKegiatan: 'Tindak lanjut hasil pemantauan guru melalui coaching individu dan observasi pembelajaran kelas.',
    penanggungJawab: 'Kepala Sekolah',
    hasilTindakLanjut: 'Peningkatan skor rata-rata pemantauan guru di atas 85 (Baik Sekali).',
  },
];

interface Form0412Props {
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

export function Form0412({ settings, onNavigate, onArchiveUpdated }: Form0412Props) {
  const formCode = 'AIS-FRM-QLA.04.12';
  const catalog = FORM_BY_CODE[formCode];

  const [satuanPendidikan, setSatuanPendidikan] = useState('SMPIT & SMAIT Pesantren Islam Internasional Al-Andalus');
  const [tahunPelajaran, setTahunPelajaran] = useState(settings.tahunPelajaranDefault);
  const [semester, setSemester] = useState('Ganjil / Genap');
  const [tanggalTtd, setTanggalTtd] = useState(formatIndonesianDate());
  const [kepalaSekolah, setKepalaSekolah] = useState('');
  const [rows, setRows] = useState<RKTLRow[]>(INITIAL_RKTL);

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `r-${Date.now()}`,
        jenisProgram: '',
        tanggalPelaksanaan: '',
        uraianKegiatan: '',
        penanggungJawab: '',
        hasilTindakLanjut: '',
      },
    ]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const updateRow = (id: string, field: keyof RKTLRow, val: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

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
          'Jenis Program',
          'Tanggal',
          'Uraian Kegiatan',
          'Penanggung Jawab Pelaksanaan',
          'Hasil Tindak Lanjut',
        ],
        headerRows: [
          [
            { label: 'No', rowSpan: 2 },
            { label: 'Jenis Program', rowSpan: 2 },
            { label: 'Pelaksanaan Tindak Lanjut', colSpan: 2 },
            { label: 'Penanggung Jawab Pelaksanaan', rowSpan: 2 },
            { label: 'Hasil Tindak Lanjut', rowSpan: 2 },
          ],
          [
            { label: 'Tanggal' },
            { label: 'Uraian Kegiatan' },
          ],
        ],
        rows: rows.map((r, idx) => [
          String(idx + 1),
          r.jenisProgram || '-',
          r.tanggalPelaksanaan || '-',
          r.uraianKegiatan || '-',
          r.penanggungJawab || '-',
          r.hasilTindakLanjut || '-',
        ]),
        colAligns: ['center', 'left', 'center', 'left', 'left', 'left'],
      },
    ],
    summaryLines: [],
    signatures: [
      {
        roleLabel: '',
        position: 'Kepala Sekolah',
        name: kepalaSekolah,
        dateLocation: `Bogor, ${tanggalTtd}`,
      },
    ],
    signatureStyle: 'right-only',
    fileNameSuffix: tahunPelajaran.replace(/\//g, '-'),
    periode: tahunPelajaran,
    ringkasan: `${rows.length} Program RKTL (${satuanPendidikan})`,
  });

  const buildSaveData = () => ({
    periode: tahunPelajaran,
    ringkasan: `${rows.length} Program Tindak Lanjut · ${satuanPendidikan}`,
    data: { satuanPendidikan, tahunPelajaran, semester, tanggalTtd, kepalaSekolah, rows },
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
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Satuan Pendidikan</label>
            <input
              type="text"
              value={satuanPendidikan}
              onChange={(e) => setSatuanPendidikan(e.target.value)}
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
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
            <input
              type="text"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Daftar Program Tindak Lanjut ({rows.length})</h2>
              <p className="text-xs text-slate-500 mt-0.5">Tambahkan program perbaikan berdasarkan temuan supervisi.</p>
            </div>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Program</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 px-3 w-10 text-center">No</th>
                  <th className="py-3 px-3 min-w-[170px]">Jenis Program</th>
                  <th className="py-3 px-3 w-36">Tanggal Pelaksanaan</th>
                  <th className="py-3 px-3 min-w-[210px]">Uraian Kegiatan</th>
                  <th className="py-3 px-3 w-44">Penanggung Jawab</th>
                  <th className="py-3 px-3 min-w-[190px]">Hasil Tindak Lanjut</th>
                  <th className="py-3 px-2 w-10 text-center">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, idx) => (
                  <tr key={row.id} className="align-top hover:bg-slate-50/50">
                    <td className="py-3 px-3 text-center font-mono text-slate-500 tabular-nums">{idx + 1}</td>
                    <td className="py-2 px-2">
                      <textarea
                        rows={2}
                        value={row.jenisProgram}
                        onChange={(e) => updateRow(row.id, 'jenisProgram', e.target.value)}
                        placeholder="Jenis program..."
                        className="w-full p-2 text-xs border border-slate-200 rounded focus:outline-none focus:border-[#065F46]"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={row.tanggalPelaksanaan}
                        onChange={(e) => updateRow(row.id, 'tanggalPelaksanaan', e.target.value)}
                        placeholder="dd Bulan yyyy"
                        className="w-full p-2 text-xs border border-slate-200 rounded focus:outline-none focus:border-[#065F46]"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <textarea
                        rows={2}
                        value={row.uraianKegiatan}
                        onChange={(e) => updateRow(row.id, 'uraianKegiatan', e.target.value)}
                        placeholder="Uraian kegiatan..."
                        className="w-full p-2 text-xs border border-slate-200 rounded focus:outline-none focus:border-[#065F46]"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={row.penanggungJawab}
                        onChange={(e) => updateRow(row.id, 'penanggungJawab', e.target.value)}
                        placeholder="Jabatan / Nama"
                        className="w-full p-2 text-xs border border-slate-200 rounded focus:outline-none focus:border-[#065F46]"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <textarea
                        rows={2}
                        value={row.hasilTindakLanjut}
                        onChange={(e) => updateRow(row.id, 'hasilTindakLanjut', e.target.value)}
                        placeholder="Target / Hasil..."
                        className="w-full p-2 text-xs border border-slate-200 rounded focus:outline-none focus:border-[#065F46]"
                      />
                    </td>
                    <td className="py-3 px-2 text-center">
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
            </table>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Pengesahan (Bogor)</label>
            <input
              type="text"
              value={tanggalTtd}
              onChange={(e) => setTanggalTtd(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Kepala Sekolah</label>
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
