import { useState } from 'react';
import { ClipboardPaste, Plus, Trash2, X } from 'lucide-react';
import { FORM_BY_CODE, getKKMPredicate } from '../../config/formsCatalog';
import { AppSettings, DocExportPayload, NavView } from '../../types/sipm';
import { FormShell } from '../FormShell';

interface NilaiRow {
  id: string;
  nama: string;
  kkm: number;
  ganjil: number;
  genap: number;
}

interface LegacyMapelRow {
  no: number;
  kode: string;
  nama: string;
  kkm: number;
  harian1: string;
  harian2: string;
  harian3: string;
  k4: string;
  sikap: string;
  pts: string;
}

interface LegacyEkskulRow {
  no: number;
  sifat: string;
  nama: string;
  nilai: string;
  predikat: string;
}

interface LegacyAbsensiRow {
  no: number;
  jenis: string;
  jam: number;
  persentase: string;
}

const INITIAL_NILAI: NilaiRow[] = [
  { id: 'n1', nama: 'Abdullah Faqih Al-Ghifari', kkm: 75, ganjil: 86, genap: 88 },
  { id: 'n2', nama: 'Hafizh Ramadhan', kkm: 75, ganjil: 91, genap: 93 },
  { id: 'n3', nama: 'Naufal Dzaky Pratama', kkm: 75, ganjil: 78, genap: 82 },
  { id: 'n4', nama: 'Rasyid Ridha Kurniawan', kkm: 75, ganjil: 70, genap: 74 },
  { id: 'n5', nama: 'Zaidan Al-Mubarak', kkm: 75, ganjil: 84, genap: 86 },
];

const INITIAL_LEGACY_MAPEL: LegacyMapelRow[] = [
  { no: 1, kode: 'A', nama: 'Akidah', kkm: 73, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 2, kode: 'B', nama: 'Hadits Wa Ulumuhu', kkm: 73, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 3, kode: 'C', nama: 'Fiqh', kkm: 73, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 4, kode: 'D', nama: 'Siroh', kkm: 73, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 5, kode: 'E', nama: 'Bahasa Arab', kkm: 73, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 6, kode: 'F', nama: 'Qowa\'id & Imla', kkm: 73, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 7, kode: 'G', nama: 'Matematika', kkm: 71, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 8, kode: 'H', nama: 'Bahasa Indonesia', kkm: 71, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 9, kode: 'I', nama: 'Bahasa Inggris', kkm: 71, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 10, kode: 'J', nama: 'IPA', kkm: 71, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 11, kode: 'K', nama: 'PKN', kkm: 71, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
  { no: 12, kode: 'L', nama: 'Informatika', kkm: 71, harian1: '-', harian2: '-', harian3: '-', k4: '-', sikap: '-', pts: '-' },
];

const INITIAL_LEGACY_EKSKUL: LegacyEkskulRow[] = [
  { no: 1, sifat: 'Wajib', nama: 'Pramuka / Kepanduan', nilai: '0', predikat: '-' },
  { no: 2, sifat: 'Pilihan', nama: '', nilai: '0', predikat: '-' },
  { no: 3, sifat: 'Pilihan', nama: '', nilai: '0', predikat: '-' },
  { no: 4, sifat: 'Pilihan', nama: '', nilai: '0', predikat: '-' },
];

const INITIAL_LEGACY_ABSENSI: LegacyAbsensiRow[] = [
  { no: 1, jenis: 'Sakit', jam: 0, persentase: '0 %' },
  { no: 2, jenis: 'Izin', jam: 0, persentase: '0 %' },
  { no: 3, jenis: 'Alpa', jam: 0, persentase: '0 %' },
];

interface Form0413Props {
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

export function Form0413({ settings, onNavigate, onArchiveUpdated }: Form0413Props) {
  const formCode = 'AIS-FRM-QLA.04.13';
  const catalog = FORM_BY_CODE[formCode];

  const [revMode, setRevMode] = useState<'A/1' | 'A/0'>('A/1');

  // Rev A/1 (01 Juli 2025)
  const [guruMapel, setGuruMapel] = useState('');
  const [mataPelajaran, setMataPelajaran] = useState('Matematika');
  const [kelas, setKelas] = useState('X-A Putra');
  const [tahunPelajaran, setTahunPelajaran] = useState(settings.tahunPelajaranDefault);
  const [defaultKkm, setDefaultKkm] = useState(75);
  const [rows, setRows] = useState<NilaiRow[]>(INITIAL_NILAI);
  const [waliKelas, setWaliKelas] = useState('');
  const [kasiKurikulum, setKasiKurikulum] = useState('');

  // Rev A/0 (01 Juli 2024)
  const [santriNama, setSantriNama] = useState('');
  const [semesterA0, setSemesterA0] = useState('Genap/Ganjil');
  const [legacyMapel, setLegacyMapel] = useState<LegacyMapelRow[]>(INITIAL_LEGACY_MAPEL);
  const [legacyEkskul, setLegacyEkskul] = useState<LegacyEkskulRow[]>(INITIAL_LEGACY_EKSKUL);
  const [legacyAbsensi, setLegacyAbsensi] = useState<LegacyAbsensiRow[]>(INITIAL_LEGACY_ABSENSI);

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

  const totalJamAbsensi = legacyAbsensi.reduce((sum, a) => sum + (Number(a.jam) || 0), 0);

  const buildDocPayload = (): DocExportPayload => {
    if (revMode === 'A/0') {
      return {
        action: 'exportToGoogleDoc',
        formCode,
        formTitle: catalog.fullTitle,
        revisi: 'A/0',
        tanggalTerbit: '01 Juli 2024',
        halaman: '2 dari 2',
        metaLayout: 'boxed-2col',
        metaFields: [
          { label: 'Nama', value: santriNama },
          { label: 'Semester', value: semesterA0 },
          { label: 'Kelas', value: kelas },
          { label: 'Tahun Ajaran', value: tahunPelajaran },
        ],
        sections: [
          {
            type: 'table',
            title: 'A. Nilai Akademik',
            compact: true,
            headers: ['No', 'Kode', 'Nama', 'KKM', 'H1', 'H2', 'H3', 'K4*', 'Sikap', 'PTS'],
            headerRows: [
              [
                { label: 'No', rowSpan: 2 },
                { label: 'Mata Pelajaran', colSpan: 2 },
                { label: 'Nilai', colSpan: 7 },
              ],
              [
                { label: 'Kode' },
                { label: 'Nama' },
                { label: 'KKM' },
                { label: 'Harian 1' },
                { label: 'Harian 2' },
                { label: 'Harian 3' },
                { label: 'K4*' },
                { label: 'Sikap' },
                { label: 'PTS' },
              ],
            ],
            rows: legacyMapel.map((m) => [
              String(m.no),
              m.kode,
              m.nama,
              String(m.kkm),
              m.harian1,
              m.harian2,
              m.harian3,
              m.k4,
              m.sikap,
              m.pts,
            ]),
            colAligns: ['center', 'center', 'left', 'center', 'center', 'center', 'center', 'center', 'center', 'center'],
          },
          {
            type: 'formula',
            footnote: '* Nilai Keterampilan',
          },
          {
            type: 'table',
            title: 'B. Nilai Ekstrakurikuler',
            compact: true,
            headers: ['No', 'Sifat', 'Nama Kegiatan', 'Nilai', 'Predikat'],
            rows: legacyEkskul.map((e) => [String(e.no), e.sifat, e.nama || '-', e.nilai, e.predikat]),
            colAligns: ['center', 'left', 'left', 'center', 'center'],
          },
          {
            type: 'table',
            title: 'C. Absensi*',
            compact: true,
            headers: ['No', 'Ketidakhadiran', 'Jam Pelajaran', 'Persentase'],
            rows: [
              ...legacyAbsensi.map((a) => [String(a.no), a.jenis, `${a.jam} jam pelajaran`, a.persentase]),
              ['4', 'Total', `${totalJamAbsensi} jam pelajaran`, '-'],
            ],
            colAligns: ['center', 'left', 'center', 'center'],
          },
          {
            type: 'formula',
            footnote: '* Total jam pelajaran',
          },
        ],
        summaryLines: [],
        signatures: [],
        fileNameSuffix: `RevA0_${(santriNama || kelas).replace(/\s+/g, '_')}`,
        periode: tahunPelajaran,
        ringkasan: `Rev A/0 · ${santriNama || 'Santri'} (${kelas})`,
      };
    }

    return {
      action: 'exportToGoogleDoc',
      formCode,
      formTitle: catalog.fullTitle,
      revisi: 'A/1',
      tanggalTerbit: '01 Juli 2025',
      halaman: '2 dari 2',
      metaFields: [
        { label: 'Nama Guru Mapel', value: guruMapel },
        { label: 'Mata Pelajaran', value: mataPelajaran },
        { label: 'Kelas', value: kelas },
        { label: 'Tahun Pelajaran', value: tahunPelajaran },
        { label: 'Jumlah Santri', value: `${jumlahSantri}` },
      ],
      sections: [
        {
          type: 'table',
          headers: [
            'No',
            'Nama Santri',
            'KKM',
            'Nilai Semester Ganjil',
            'Nilai Semester Genap',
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
          colAligns: ['center', 'left', 'center', 'center', 'center', 'center', 'center'],
        },
        {
          type: 'table',
          headers: ['Uraian', 'Jumlah', 'Persentase'],
          rows: [
            ['Jumlah Santri', `${jumlahSantri}`, '100%'],
            ['Jumlah Tuntas', `${jumlahTuntas}`, `${persenTuntas.toFixed(1)}%`],
            ['Jumlah Tidak Tuntas', `${jumlahTidakTuntas}`, `${persenTidakTuntas.toFixed(1)}%`],
            ['Nilai Rata-rata Kelas', rataRataKelas.toFixed(1), '-'],
          ],
          colAligns: ['left', 'center', 'center'],
        },
      ],
      summaryLines: [],
      signatures: [
        { roleLabel: 'Disiapkan', position: 'Guru Mapel', name: guruMapel },
        { roleLabel: 'Diperiksa', position: 'Wali Kelas', name: waliKelas },
        { roleLabel: 'Diketahui,', position: 'Kasi. Kurikulum', name: kasiKurikulum },
      ],
      fileNameSuffix: `${mataPelajaran.replace(/\s+/g, '_')}_${kelas.replace(/\s+/g, '_')}`,
      periode: tahunPelajaran,
      ringkasan: `${mataPelajaran} (${kelas}) · Tuntas ${persenTuntas.toFixed(1)}% · Rata-rata ${rataRataKelas.toFixed(1)}`,
    };
  };

  const buildSaveData = () => ({
    periode: tahunPelajaran,
    ringkasan:
      revMode === 'A/0'
        ? `Rev A/0 · ${santriNama || 'Santri'} (${kelas})`
        : `${mataPelajaran} (${kelas}) · ${jumlahTuntas}/${jumlahSantri} Tuntas (${persenTuntas.toFixed(1)}%)`,
    data:
      revMode === 'A/0'
        ? { revMode, santriNama, kelas, semesterA0, tahunPelajaran, legacyMapel, legacyEkskul, legacyAbsensi }
        : { revMode, guruMapel, mataPelajaran, kelas, tahunPelajaran, rows, waliKelas, kasiKurikulum },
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
        {/* Version Switcher (Rev A/1 Terbaru vs Rev A/0) */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-slate-900">Pilih Versi Template Resmi</div>
            <div className="text-[11px] text-slate-500">
              Rev A/1 (01 Juli 2025) untuk rekap Guru Mapel per kelas · Rev A/0 (01 Juli 2024) untuk rapor per santri.
            </div>
          </div>
          <div className="inline-flex p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setRevMode('A/1')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                revMode === 'A/1' ? 'bg-white text-[#065F46] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rev A/1 (01 Juli 2025)
            </button>
            <button
              type="button"
              onClick={() => setRevMode('A/0')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                revMode === 'A/0' ? 'bg-white text-[#065F46] shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rev A/0 (01 Juli 2024)
            </button>
          </div>
        </div>

        {revMode === 'A/1' ? (
          <>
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
                    <span>Jumlah Tuntas</span>
                    <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                      {jumlahTuntas} ({persenTuntas.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Jumlah Tidak Tuntas</span>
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
                      <th className="py-3 px-3 w-32 text-center">Nilai Semester Ganjil</th>
                      <th className="py-3 px-3 w-32 text-center">Nilai Semester Genap</th>
                      <th className="py-3 px-3 w-32 text-center">Nilai Akhir Tahun</th>
                      <th className="py-3 px-4 w-44">Predikat</th>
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Diketahui, (Kasi. Kurikulum)</label>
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
          </>
        ) : (
          <>
            {/* Rev A/0 Input Mode */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama</label>
                <input
                  type="text"
                  value={santriNama}
                  onChange={(e) => setSantriNama(e.target.value)}
                  placeholder="Nama santri..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                <input
                  type="text"
                  value={semesterA0}
                  onChange={(e) => setSemesterA0(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun Ajaran</label>
                <input
                  type="text"
                  value={tahunPelajaran}
                  onChange={(e) => setTahunPelajaran(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100">
                <h2 className="text-sm font-bold text-slate-900">A. Nilai Akademik (Rev A/0)</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                      <th className="py-2.5 px-3 text-center w-10">No</th>
                      <th className="py-2.5 px-2 text-center w-14">Kode</th>
                      <th className="py-2.5 px-3 min-w-[160px]">Mata Pelajaran</th>
                      <th className="py-2.5 px-2 text-center w-16">KKM</th>
                      <th className="py-2.5 px-2 text-center">Harian 1</th>
                      <th className="py-2.5 px-2 text-center">Harian 2</th>
                      <th className="py-2.5 px-2 text-center">Harian 3</th>
                      <th className="py-2.5 px-2 text-center">K4*</th>
                      <th className="py-2.5 px-2 text-center">Sikap</th>
                      <th className="py-2.5 px-2 text-center">PTS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {legacyMapel.map((m, idx) => (
                      <tr key={m.kode}>
                        <td className="py-2 px-3 text-center font-mono">{m.no}</td>
                        <td className="py-2 px-2 text-center font-semibold">{m.kode}</td>
                        <td className="py-2 px-3 font-medium text-slate-800">{m.nama}</td>
                        <td className="py-1.5 px-2">
                          <input
                            type="number"
                            value={m.kkm}
                            onChange={(e) =>
                              setLegacyMapel((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, kkm: Number(e.target.value) || 0 } : it))
                              )
                            }
                            className="w-14 mx-auto block px-1.5 py-1 text-center font-mono border border-slate-200 rounded"
                          />
                        </td>
                        {(['harian1', 'harian2', 'harian3', 'k4', 'sikap', 'pts'] as const).map((k) => (
                          <td key={k} className="py-1.5 px-1.5">
                            <input
                              type="text"
                              value={m[k]}
                              onChange={(e) =>
                                setLegacyMapel((prev) =>
                                  prev.map((it, i) => (i === idx ? { ...it, [k]: e.target.value } : it))
                                )
                              }
                              className="w-14 mx-auto block px-1.5 py-1 text-center font-mono border border-slate-200 rounded"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900">B. Nilai Ekstrakurikuler</h3>
                </div>
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <th className="py-2 px-3 w-10 text-center">No</th>
                      <th className="py-2 px-3 w-20">Sifat</th>
                      <th className="py-2 px-3">Nama Ekstrakurikuler</th>
                      <th className="py-2 px-2 w-16 text-center">Nilai</th>
                      <th className="py-2 px-2 w-20 text-center">Predikat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {legacyEkskul.map((e, idx) => (
                      <tr key={e.no}>
                        <td className="py-2 px-3 text-center font-mono">{e.no}</td>
                        <td className="py-2 px-3">{e.sifat}</td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={e.nama}
                            onChange={(ev) =>
                              setLegacyEkskul((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, nama: ev.target.value } : it))
                              )
                            }
                            className="w-full px-2 py-1 border border-slate-200 rounded"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={e.nilai}
                            onChange={(ev) =>
                              setLegacyEkskul((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, nilai: ev.target.value } : it))
                              )
                            }
                            className="w-14 mx-auto block px-1.5 py-1 text-center border border-slate-200 rounded"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={e.predikat}
                            onChange={(ev) =>
                              setLegacyEkskul((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, predikat: ev.target.value } : it))
                              )
                            }
                            className="w-16 mx-auto block px-1.5 py-1 text-center border border-slate-200 rounded"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900">C. Absensi*</h3>
                </div>
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                      <th className="py-2 px-3 w-10 text-center">No</th>
                      <th className="py-2 px-3">Ketidakhadiran</th>
                      <th className="py-2 px-3 w-28 text-center">Jam Pelajaran</th>
                      <th className="py-2 px-3 w-24 text-center">Persentase</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {legacyAbsensi.map((a, idx) => (
                      <tr key={a.no}>
                        <td className="py-2 px-3 text-center font-mono">{a.no}</td>
                        <td className="py-2 px-3 font-medium">{a.jenis}</td>
                        <td className="py-1.5 px-2">
                          <input
                            type="number"
                            min={0}
                            value={a.jam}
                            onChange={(ev) =>
                              setLegacyAbsensi((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, jam: Number(ev.target.value) || 0 } : it))
                              )
                            }
                            className="w-20 mx-auto block px-2 py-1 text-center font-mono border border-slate-200 rounded"
                          />
                        </td>
                        <td className="py-1.5 px-2">
                          <input
                            type="text"
                            value={a.persentase}
                            onChange={(ev) =>
                              setLegacyAbsensi((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, persentase: ev.target.value } : it))
                              )
                            }
                            className="w-20 mx-auto block px-2 py-1 text-center border border-slate-200 rounded"
                          />
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td className="py-2 px-3 text-center font-mono">4</td>
                      <td className="py-2 px-3">Total</td>
                      <td className="py-2 px-3 text-center font-mono">{totalJamAbsensi} jam pelajaran</td>
                      <td className="py-2 px-3 text-center">-</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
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
