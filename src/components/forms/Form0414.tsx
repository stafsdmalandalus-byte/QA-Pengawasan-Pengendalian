import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FORM_BY_CODE, formatIndonesianDate } from '../../config/formsCatalog';
import { AppSettings, DocExportPayload, NavView } from '../../types/sipm';
import { FormShell } from '../FormShell';

interface WaliKelasSantriRow {
  id: string;
  nama: string;
  nilaiAkademik: number;
  nilaiNonAkademik: number;
  mapelTuntas: number;
  mapelTidakTuntas: number;
  catatan: string;
}

interface AspekKelasRow {
  aspek: string;
  rataRata: string;
  keterangan: string;
}

const INITIAL_STUDENTS: WaliKelasSantriRow[] = [
  {
    id: 'w1',
    nama: 'Abdullah Faqih Al-Ghifari',
    nilaiAkademik: 87.5,
    nilaiNonAkademik: 90,
    mapelTuntas: 14,
    mapelTidakTuntas: 0,
    catatan: 'Konsisten unggul di akademik dan tahfizh.',
  },
  {
    id: 'w2',
    nama: 'Hafizh Ramadhan',
    nilaiAkademik: 89.2,
    nilaiNonAkademik: 92,
    mapelTuntas: 14,
    mapelTidakTuntas: 0,
    catatan: 'Aktif kepengurusan OSIS dan berakhlak teladan.',
  },
  {
    id: 'w3',
    nama: 'Rasyid Ridha Kurniawan',
    nilaiAkademik: 76.4,
    nilaiNonAkademik: 84,
    mapelTuntas: 12,
    mapelTidakTuntas: 2,
    catatan: 'Perlu bimbingan intensif Matematika & Nahwu.',
  },
];

const INITIAL_ASPEK: AspekKelasRow[] = [
  { aspek: 'Sikap Spiritual', rataRata: 'A (Sangat Baik)', keterangan: 'Pembiasaan shalat berjamaah & dzikir terjaga' },
  { aspek: 'Sikap Sosial', rataRata: 'A (Sangat Baik)', keterangan: 'Adab pergaulan, tolong-menolong, dan disiplin baik' },
  { aspek: 'Kehadiran — Sakit (S)', rataRata: '1,4 hari / santri', keterangan: 'Tertangani di Poskestren Al-Andalus' },
  { aspek: 'Kehadiran — Izin (I)', rataRata: '0,8 hari / santri', keterangan: 'Izin resmi diketahui wali santri & pengasuhan' },
  { aspek: 'Kehadiran — Alpa (A)', rataRata: '0,0 hari / santri', keterangan: 'Nihil ketidakhadiran tanpa keterangan' },
  { aspek: 'Ekstrakurikuler', rataRata: '88,5 (Baik Sekali)', keterangan: 'Partisipasi aktif Pramuka, Panahan, dan English Club' },
];

interface Form0414Props {
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

export function Form0414({ settings, onNavigate, onArchiveUpdated }: Form0414Props) {
  const formCode = 'AIS-FRM-QLA.04.14';
  const catalog = FORM_BY_CODE[formCode];

  const [kelas, setKelas] = useState('X-A Putra');
  const [waliKelas, setWaliKelas] = useState('');
  const [tahunPelajaran, setTahunPelajaran] = useState(settings.tahunPelajaranDefault);
  const [rows, setRows] = useState<WaliKelasSantriRow[]>(INITIAL_STUDENTS);
  const [aspekKelas, setAspekKelas] = useState<AspekKelasRow[]>(INITIAL_ASPEK);

  const [kasiKurikulum, setKasiKurikulum] = useState('');
  const [kabidPengajaran, setKabidPengajaran] = useState('');

  const getKetuntasan = (r: WaliKelasSantriRow) => {
    const total = r.mapelTuntas + r.mapelTidakTuntas;
    return total > 0 ? (r.mapelTuntas / total) * 100 : 0;
  };

  const avgAkademik =
    rows.length > 0 ? rows.reduce((s, r) => s + r.nilaiAkademik, 0) / rows.length : 0;
  const avgNonAkademik =
    rows.length > 0 ? rows.reduce((s, r) => s + r.nilaiNonAkademik, 0) / rows.length : 0;
  const avgKetuntasan =
    rows.length > 0 ? rows.reduce((s, r) => s + getKetuntasan(r), 0) / rows.length : 0;

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: `w-${Date.now()}`,
        nama: '',
        nilaiAkademik: 0,
        nilaiNonAkademik: 0,
        mapelTuntas: 0,
        mapelTidakTuntas: 0,
        catatan: '',
      },
    ]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const updateRow = (id: string, field: keyof WaliKelasSantriRow, val: string | number) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  const updateAspek = (idx: number, field: keyof AspekKelasRow, val: string) => {
    setAspekKelas((prev) => prev.map((a, i) => (i === idx ? { ...a, [field]: val } : a)));
  };

  const buildDocPayload = (): DocExportPayload => ({
    action: 'exportToGoogleDoc',
    formCode,
    formTitle: catalog.fullTitle,
    revisi: catalog.revisi,
    tanggalTerbit: catalog.tanggalTerbit,
    halaman: catalog.halaman,
    metaFields: [
      { label: 'Kelas', value: kelas },
      { label: 'Wali Kelas', value: waliKelas },
      { label: 'Tahun Pelajaran', value: tahunPelajaran },
      { label: 'Jumlah Santri', value: `${rows.length} orang` },
    ],
    sections: [
      {
        type: 'table',
        title: 'Tabel 1. Rekapitulasi Nilai & Ketuntasan Santri Per Kelas',
        headers: [
          'No',
          'Nama Santri',
          'Nilai Akademik Rata-rata',
          'Nilai Non-Akademik',
          'Mapel Tuntas',
          'Mapel Tidak Tuntas',
          '% Ketuntasan',
          'Catatan Singkat Wali Kelas',
        ],
        rows: rows.map((r, idx) => [
          String(idx + 1),
          r.nama || '-',
          r.nilaiAkademik.toFixed(1),
          r.nilaiNonAkademik.toFixed(1),
          String(r.mapelTuntas),
          String(r.mapelTidakTuntas),
          `${getKetuntasan(r).toFixed(1)}%`,
          r.catatan || '-',
        ]),
        colAligns: ['center', 'left', 'right', 'right', 'center', 'center', 'right', 'left'],
        footerRow: [
          '',
          'RATA-RATA KELAS',
          avgAkademik.toFixed(1),
          avgNonAkademik.toFixed(1),
          '-',
          '-',
          `${avgKetuntasan.toFixed(1)}%`,
          `${rows.length} Santri`,
        ],
      },
      {
        type: 'table',
        title: 'Tabel 2. Rekapitulasi Aspek Sikap, Kehadiran & Ekstrakurikuler Kelas',
        headers: ['Aspek Penilaian Kelas', 'Rata-rata / Capaian Kelas', 'Keterangan'],
        rows: aspekKelas.map((a) => [a.aspek, a.rataRata, a.keterangan]),
        colAligns: ['left', 'center', 'left'],
      },
    ],
    summaryLines: [
      `Rata-rata Akademik Kelas: ${avgAkademik.toFixed(1)} | Rata-rata Non-Akademik: ${avgNonAkademik.toFixed(1)}`,
      `Rata-rata Persentase Ketuntasan Mapel: ${avgKetuntasan.toFixed(1)}%`,
    ],
    signatures: [
      { roleLabel: 'Disiapkan oleh,', position: 'Wali Kelas', name: waliKelas },
      { roleLabel: 'Diperiksa oleh,', position: 'Kasi. Kurikulum', name: kasiKurikulum },
      {
        roleLabel: 'Disetujui oleh,',
        position: 'Kabid. Pengajaran',
        name: kabidPengajaran,
        dateLocation: `Bogor, ${formatIndonesianDate()}`,
      },
    ],
    fileNameSuffix: `WaliKelas_${kelas.replace(/\s+/g, '_')}`,
    periode: tahunPelajaran,
    ringkasan: `Kelas ${kelas} · Akademik ${avgAkademik.toFixed(1)} · Ketuntasan ${avgKetuntasan.toFixed(1)}%`,
  });

  const buildSaveData = () => ({
    periode: tahunPelajaran,
    ringkasan: `Kelas ${kelas} (${rows.length} Santri) · Ketuntasan ${avgKetuntasan.toFixed(1)}%`,
    data: { kelas, waliKelas, tahunPelajaran, rows, aspekKelas, kasiKurikulum, kabidPengajaran },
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
          <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas</label>
              <input
                type="text"
                value={kelas}
                onChange={(e) => setKelas(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Wali Kelas</label>
              <input
                type="text"
                value={waliKelas}
                onChange={(e) => setWaliKelas(e.target.value)}
                placeholder="Nama lengkap..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun Pelajaran</label>
              <input
                type="text"
                value={tahunPelajaran}
                onChange={(e) => setTahunPelajaran(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-3 gap-2 text-center items-center">
            <div>
              <div className="text-[11px] text-slate-500">Akademik</div>
              <div className="text-xl font-bold font-mono tabular-nums text-[#065F46]">
                {avgAkademik.toFixed(1)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Non-Akad.</div>
              <div className="text-xl font-bold font-mono tabular-nums text-[#1E3A8A]">
                {avgNonAkademik.toFixed(1)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500">Ketuntasan</div>
              <div className="text-xl font-bold font-mono tabular-nums text-slate-900">
                {avgKetuntasan.toFixed(0)}%
              </div>
            </div>
          </div>
        </div>

        {/* Tabel 1: Santri */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Rekap Nilai &amp; Ketuntasan Santri ({rows.length})</h2>
              <p className="text-xs text-slate-500 mt-0.5">Persentase ketuntasan dihitung otomatis dari jumlah mapel tuntas &amp; tidak tuntas.</p>
            </div>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Santri</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-3 px-3 w-10 text-center">No</th>
                  <th className="py-3 px-3 min-w-[170px]">Nama Santri</th>
                  <th className="py-3 px-2 w-24 text-center">Akademik</th>
                  <th className="py-3 px-2 w-24 text-center">Non-Akad.</th>
                  <th className="py-3 px-2 w-20 text-center">Tuntas</th>
                  <th className="py-3 px-2 w-20 text-center">Tdk Tuntas</th>
                  <th className="py-3 px-2 w-24 text-center">% Tuntas</th>
                  <th className="py-3 px-3 min-w-[180px]">Catatan Wali Kelas</th>
                  <th className="py-3 px-2 w-10 text-center">Hapus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, idx) => {
                  const pct = getKetuntasan(row);
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/50">
                      <td className="py-2.5 px-3 text-center font-mono text-slate-500 tabular-nums">{idx + 1}</td>
                      <td className="py-2 px-2">
                        <input
                          type="text"
                          value={row.nama}
                          onChange={(e) => updateRow(row.id, 'nama', e.target.value)}
                          placeholder="Nama santri..."
                          className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded"
                        />
                      </td>
                      <td className="py-2 px-1.5">
                        <input
                          type="number"
                          step="0.1"
                          value={row.nilaiAkademik}
                          onChange={(e) => updateRow(row.id, 'nilaiAkademik', Number(e.target.value) || 0)}
                          className="w-18 mx-auto block px-1.5 py-1.5 text-center font-mono tabular-nums border border-slate-200 rounded"
                        />
                      </td>
                      <td className="py-2 px-1.5">
                        <input
                          type="number"
                          step="0.1"
                          value={row.nilaiNonAkademik}
                          onChange={(e) => updateRow(row.id, 'nilaiNonAkademik', Number(e.target.value) || 0)}
                          className="w-18 mx-auto block px-1.5 py-1.5 text-center font-mono tabular-nums border border-slate-200 rounded"
                        />
                      </td>
                      <td className="py-2 px-1.5">
                        <input
                          type="number"
                          min={0}
                          value={row.mapelTuntas}
                          onChange={(e) => updateRow(row.id, 'mapelTuntas', Number(e.target.value) || 0)}
                          className="w-14 mx-auto block px-1.5 py-1.5 text-center font-mono tabular-nums border border-slate-200 rounded"
                        />
                      </td>
                      <td className="py-2 px-1.5">
                        <input
                          type="number"
                          min={0}
                          value={row.mapelTidakTuntas}
                          onChange={(e) => updateRow(row.id, 'mapelTidakTuntas', Number(e.target.value) || 0)}
                          className="w-14 mx-auto block px-1.5 py-1.5 text-center font-mono tabular-nums border border-slate-200 rounded"
                        />
                      </td>
                      <td className={`py-2.5 px-2 text-center font-mono font-bold tabular-nums ${pct >= 100 ? 'text-[#065F46]' : 'text-amber-700'}`}>
                        {pct.toFixed(1)}%
                      </td>
                      <td className="py-2 px-2">
                        <input
                          type="text"
                          value={row.catatan}
                          onChange={(e) => updateRow(row.id, 'catatan', e.target.value)}
                          placeholder="Catatan singkat..."
                          className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded"
                        />
                      </td>
                      <td className="py-2.5 px-2 text-center">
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

        {/* Tabel 2: Aspek Kelas */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Aspek Sikap, Kehadiran &amp; Ekstrakurikuler Kelas</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2.5 px-4 w-56">Aspek Kelas</th>
                  <th className="py-2.5 px-4 w-56">Rata-rata / Capaian Kelas</th>
                  <th className="py-2.5 px-4">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {aspekKelas.map((item, idx) => (
                  <tr key={item.aspek}>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">{item.aspek}</td>
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={item.rataRata}
                        onChange={(e) => updateAspek(idx, 'rataRata', e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={item.keterangan}
                        onChange={(e) => updateAspek(idx, 'keterangan', e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Penandatangan 3 Kolom */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-3">Pejabat Penandatangan (Rev A/1)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Disiapkan (Wali Kelas)</label>
              <input
                type="text"
                value={waliKelas}
                onChange={(e) => setWaliKelas(e.target.value)}
                placeholder="Nama Wali Kelas..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Diperiksa (Kasi. Kurikulum)</label>
              <input
                type="text"
                value={kasiKurikulum}
                onChange={(e) => setKasiKurikulum(e.target.value)}
                placeholder="Nama Kasi. Kurikulum..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Disetujui (Kabid. Pengajaran)</label>
              <input
                type="text"
                value={kabidPengajaran}
                onChange={(e) => setKabidPengajaran(e.target.value)}
                placeholder="Nama Kabid. Pengajaran..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>
    </FormShell>
  );
}
