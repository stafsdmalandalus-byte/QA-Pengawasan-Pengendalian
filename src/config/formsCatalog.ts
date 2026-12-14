import { FormCatalogItem, FormCode, UserVisibleView } from '../types/sipm';

export const DEFAULT_LOGO_URL =
  'https://lh3.googleusercontent.com/d/12Iqr7Uz9_ehuHyAnklx3m6wmUzHYcytW';

export const FORMS_CATALOG: FormCatalogItem[] = [
  // 1. Akademik & Potensi Santri
  {
    code: 'AIS-FRM-QLA.04.01',
    shortTitle: 'Nilai Raport & Seleksi Santri Baru',
    fullTitle: 'EVALUASI NILAI RAPORT DAN HASIL SELEKSI SANTRI/WATI BARU',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 1',
    category: 'Akademik & Potensi Santri',
    description: 'Evaluasi nilai raport mata pelajaran umum, Al-Qur\'an, dan rata-rata hasil seleksi santri/wati baru.',
  },
  {
    code: 'AIS-FRM-QLA.04.02',
    shortTitle: 'Capaian Pembelajaran Semester',
    fullTitle: 'CAPAIAN PEMBELAJARAN SEMESTER',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 2',
    category: 'Akademik & Potensi Santri',
    description: 'Evaluasi capaian nilai raport rata-rata Mapel Umum dan Mapel Syar\'i jenjang SMP (Tsanawiyah) & SMA (Aliyah).',
  },
  // 2. Supervisi & Pemantauan
  {
    code: 'AIS-FRM-QLA.04.03',
    shortTitle: 'Supervisi Administrasi Kurikulum',
    fullTitle: 'INSTRUMEN SUPERVISI ADMINISTRASI KURIKULUM',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '2 dari 2',
    category: 'Supervisi & Pemantauan',
    description: 'Pemeriksaan 12 komponen dokumen kurikulum, ATP/CP, SK mengajar, buku induk, mutasi, dan prestasi.',
  },
  {
    code: 'AIS-FRM-QLA.04.04',
    shortTitle: 'Supervisi Rencana Pembelajaran',
    fullTitle: 'INSTRUMEN SUPERVISI RENCANA PEMBELAJARAN',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '2 dari 2',
    category: 'Supervisi & Pemantauan',
    description: 'Telaah 28 butir aspek A s.d. I rencana pembelajaran dengan skor maksimal 112.',
  },
  {
    code: 'AIS-FRM-QLA.04.05',
    shortTitle: 'Supervisi Administrasi Guru',
    fullTitle: 'INSTRUMEN SUPERVISI ADMINISTRASI GURU',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '2 dari 2',
    category: 'Supervisi & Pemantauan',
    description: 'Audit 27 komponen kelengkapan administrasi pengajaran guru mencakup Buku Kerja 1, 2, 3, dan 4.',
  },
  {
    code: 'AIS-FRM-QLA.04.06',
    shortTitle: 'Penilaian Pemantauan Guru',
    fullTitle: 'PENILAIAN PEMANTAUAN GURU',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '2 dari 2',
    category: 'Supervisi & Pemantauan',
    description: 'Pemantauan sikap, sopan santun, kedisiplinan, tanggung jawab, jiwa pendidik, dan kepribadian guru (14 butir).',
  },
  {
    code: 'AIS-FRM-QLA.04.07',
    shortTitle: 'Supervisi Perpustakaan',
    fullTitle: 'INSTRUMEN SUPERVISI PERPUSTAKAAN',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '2 dari 2',
    category: 'Supervisi & Pemantauan',
    description: 'Audit 8 komponen pengelolaan, buku induk, kartu buku, klasifikasi, peminjaman, dan tata tertib perpustakaan.',
  },
  {
    code: 'AIS-FRM-QLA.04.08',
    shortTitle: 'Supervisi Lab Komputer',
    fullTitle: 'INSTRUMEN SUPERVISI LAB KOMPUTER',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '2 dari 2',
    category: 'Supervisi & Pemantauan',
    description: 'Supervisi 5 komponen struktur pengelolaan, jadwal, tata tertib, pencatatan alat, dan software lab komputer.',
  },
  {
    code: 'AIS-FRM-QLA.04.09',
    shortTitle: 'Supervisi Sarana & Prasarana',
    fullTitle: 'INSTRUMEN SUPERVISI SARANA DAN PRASARANA PENDIDIKAN',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 1',
    category: 'Supervisi & Pemantauan',
    description: 'Pemeriksaan 10 komponen sertifikat tanah, SK pendirian, buku inventaris, pemeliharaan, dan penghapusan barang.',
  },
  {
    code: 'AIS-FRM-QLA.04.10',
    shortTitle: 'Supervisi Administrasi Pengasuhan',
    fullTitle: 'INSTRUMEN SUPERVISI ADMINISTRASI PENGASUHAN',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '2 dari 2',
    category: 'Supervisi & Pemantauan',
    description: 'Audit 13 komponen administrasi pengasuhan, PSB, mutasi, absensi kamar, OSIS, tahfizh, dan konseling.',
  },
  {
    code: 'AIS-FRM-QLA.04.11',
    shortTitle: 'Supervisi Administrasi Keuangan',
    fullTitle: 'INSTRUMEN SUPERVISI ADMINISTRASI KEUANGAN',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 1',
    category: 'Supervisi & Pemantauan',
    description: 'Supervisi 8 komponen RKAS, Buku Kas Umum, pembantu kas/bank/pajak, laporan keuangan, dan SSP.',
  },
  {
    code: 'AIS-FRM-QLA.04.12',
    shortTitle: 'RKTL Kepala Sekolah',
    fullTitle: 'RENCANA KERJA TINDAKLANJUT KEPALA SEKOLAH (SMPIT & SMAIT)',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '2 dari 2',
    category: 'Supervisi & Pemantauan',
    description: 'Penyusunan program, pelaksanaan tindak lanjut, penanggung jawab, dan hasil tindak lanjut kepala sekolah.',
  },
  // 3. Penilaian Akhir Tahun
  {
    code: 'AIS-FRM-QLA.04.13',
    shortTitle: 'Blangko Nilai Mata Pelajaran',
    fullTitle: 'BLANGKO NILAI MATA PELAJARAN',
    revisi: 'A/1',
    tanggalTerbit: '01 Juli 2025',
    halaman: '2 dari 2',
    category: 'Penilaian Akhir Tahun',
    description: 'Blangko nilai semester ganjil/genap, nilai akhir tahun, predikat KKM, dan rekap ketuntasan (tersedia Rev A/1 & A/0).',
  },
  {
    code: 'AIS-FRM-QLA.04.14',
    shortTitle: 'Nilai Mata Pelajaran Wali Kelas',
    fullTitle: 'NILAI MATA PELAJARAN WALI KELAS',
    revisi: 'A/1',
    tanggalTerbit: '01 Juli 2025',
    halaman: '2 dari 2',
    category: 'Penilaian Akhir Tahun',
    description: 'Rekapitulasi nilai akademik, non-akademik, ketuntasan, sikap, kehadiran, dan ekskul (tersedia Rev A/1 & A/0).',
  },
  // 4. Persepsi Pelanggan & Kuadran IPA
  {
    code: 'AIS-FRM-QLA.04.15',
    shortTitle: 'Evaluasi Persepsi Pelanggan',
    fullTitle: 'EVALUASI PERSEPSI PELANGGAN',
    revisi: 'A/1',
    tanggalTerbit: '10 Januari 2025',
    halaman: '2 dari 2',
    category: 'Persepsi Pelanggan & Kuadran IPA',
    description: 'Kuesioner skor kepentingan dan kepuasan (skala 1–5) mencakup 16 pernyataan dalam 4 dimensi layanan.',
  },
  {
    code: 'AIS-FRM-QLA.04.16',
    shortTitle: 'Rekapitulasi Persepsi Pelanggan',
    fullTitle: 'REKAPITULASI EVALUASI PERSEPSI PELANGGAN',
    revisi: 'A/1',
    tanggalTerbit: '10 Januari 2025',
    halaman: '1 dari 1',
    category: 'Persepsi Pelanggan & Kuadran IPA',
    description: 'Rekapitulasi tingkat kepentingan & kinerja serta pemetaan Kuadran IPA terhubung live dengan Google Sheets.',
  },
];

export const FORM_BY_CODE: Record<FormCode, FormCatalogItem> = FORMS_CATALOG.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<FormCode, FormCatalogItem>
);

export const ALL_FORM_CODES: FormCode[] = FORMS_CATALOG.map((f) => f.code);

export const SUPERVISION_FORM_CODES: FormCode[] = FORMS_CATALOG.filter(
  (f) => f.category === 'Supervisi & Pemantauan'
).map((f) => f.code);

export const INPUT_ONLY_FORM_CODES: FormCode[] = ALL_FORM_CODES.filter(
  (code) => code !== 'AIS-FRM-QLA.04.16'
);

export const ALL_USER_VISIBLE_VIEWS: UserVisibleView[] = [
  'dashboard',
  'layanan-survey',
  ...ALL_FORM_CODES,
  'archive',
];

export const DEFAULT_USER_ALLOWED_VIEWS: UserVisibleView[] = [...SUPERVISION_FORM_CODES];

const USER_VISIBLE_VIEW_SET = new Set<string>(ALL_USER_VISIBLE_VIEWS);

export function sanitizeUserAllowedViews(raw: unknown): UserVisibleView[] {
  if (!Array.isArray(raw)) return [...DEFAULT_USER_ALLOWED_VIEWS];
  const deduped: UserVisibleView[] = [];
  for (const item of raw) {
    if (
      typeof item === 'string' &&
      USER_VISIBLE_VIEW_SET.has(item) &&
      !deduped.includes(item as UserVisibleView)
    ) {
      deduped.push(item as UserVisibleView);
    }
    if (deduped.length >= ALL_USER_VISIBLE_VIEWS.length) break;
  }
  return deduped.length > 0 ? deduped : [...DEFAULT_USER_ALLOWED_VIEWS];
}

// === CHECKLIST SUPERVISION RUBRICS (04.03, 04.07, 04.08, 04.09, 04.10, 04.11) ===
export interface ChecklistFormConfig {
  code: FormCode;
  metaFields: {
    key: string;
    label: string;
    placeholder: string;
    defaultValue?: string;
    includeInDoc?: boolean;
  }[];
  components: string[];
  avgLabel: string;
  signatures: { roleLabel: string; position: string; defaultName: string }[];
}

export const CHECKLIST_FORM_CONFIGS: Partial<Record<FormCode, ChecklistFormConfig>> = {
  'AIS-FRM-QLA.04.03': {
    code: 'AIS-FRM-QLA.04.03',
    metaFields: [
      { key: 'namaSekolah', label: 'Nama Sekolah', placeholder: 'SMPIT / SMAIT Al-Andalus', defaultValue: 'SMAIT Pesantren Islam Internasional Al-Andalus', includeInDoc: true },
      { key: 'hariTanggal', label: 'Hari /Tanggal', placeholder: 'Senin, 10 Desember 2026', includeInDoc: true },
      { key: 'tahunPelajaran', label: 'Tahun Pelajaran', placeholder: '2026/2027', defaultValue: '2026/2027', includeInDoc: false },
    ],
    components: [
      'Dokumen Kurikulum',
      'ATP, CP',
      'SK Pembagian Tugas Mengajar Guru',
      'Program Peningkatan Pencapaian Nilai UN',
      'File Nilai UN tahun pelajaran sebelumnya',
      'File Nilai Ijazah/STTB siswa tahun sebelumnya',
      'File foto kopi SKHUN dan Ijazah tahun sebelumnya',
      'Buku daftar kelas / buku leger',
      'Buku induk siswa',
      'Buku Mutasi',
      'Program Pengembangan Diri Siswa (Kegiatan Ekstrakurikuler)',
      'Buku Catatan Prestasi Siswa',
    ],
    avgLabel: 'Nilai rata-rata = Jumlah. skor perolehan : 12',
    signatures: [
      { roleLabel: '', position: 'Kepala Sekolah', defaultName: '' },
      { roleLabel: '', position: 'Kepala TU', defaultName: '' },
    ],
  },
  'AIS-FRM-QLA.04.07': {
    code: 'AIS-FRM-QLA.04.07',
    metaFields: [
      { key: 'hariTanggal', label: 'Hari /Tanggal', placeholder: 'Senin, 10 Desember 2026', includeInDoc: true },
      { key: 'tahunPelajaran', label: 'Tahun Pelajaran', placeholder: '2026/2027', defaultValue: '2026/2027', includeInDoc: false },
    ],
    components: [
      'Struktur pengelolaan perpustakaan',
      'Program pemanfaatan perpustakaan',
      'Buku induk buku perpustakaan',
      'Kartu buku perpustakaan',
      'Daftar klasifikasi buku',
      'Buku peminjaman',
      'Catatan/data kunjungan perpustakaan',
      'Tata tertib perpustakaan',
    ],
    avgLabel: 'Nilai rata-rata = Jml. skor perolehan : 8',
    signatures: [
      { roleLabel: '', position: 'Kepala Sekolah', defaultName: '' },
      { roleLabel: '', position: 'Kepala Perpustakaan', defaultName: '' },
    ],
  },
  'AIS-FRM-QLA.04.08': {
    code: 'AIS-FRM-QLA.04.08',
    metaFields: [
      { key: 'hariTanggal', label: 'Hari /Tanggal', placeholder: 'Senin, 10 Desember 2026', includeInDoc: true },
      { key: 'tahunPelajaran', label: 'Tahun Pelajaran', placeholder: '2026/2027', defaultValue: '2026/2027', includeInDoc: false },
    ],
    components: [
      'Struktur pengelolaan laboratorium',
      'Jadwal pemakaian laboratorium',
      'Tata tertib pemakaian laboratorium',
      'Buku catatan alat pada laboratorium',
      'Buku catatan software pada laboratorium',
    ],
    avgLabel: 'Nilai rata-rata = Jlh. skor perolehan : 5',
    signatures: [
      { roleLabel: '', position: 'Kepala Sekolah', defaultName: '' },
      { roleLabel: '', position: 'Kepala Lab. Komputer', defaultName: '' },
    ],
  },
  'AIS-FRM-QLA.04.09': {
    code: 'AIS-FRM-QLA.04.09',
    metaFields: [
      { key: 'hariTanggal', label: 'Hari / Tanggal', placeholder: 'Senin, 10 Desember 2026', includeInDoc: true },
      { key: 'tahunPelajaran', label: 'Tahun Pelajaran', placeholder: '2026/2027', defaultValue: '2026/2027', includeInDoc: false },
    ],
    components: [
      'Sertifikat kepemilikan tanah',
      'SK pendirian madrasah',
      'Buku induk barang inventaris',
      'Buku golongan barang inventaris',
      'Buku pembelian barang',
      'Buku penerimaan barang',
      'Daftar inventaris ruang',
      'Buku stok barang',
      'Kartu pemeliharaan barang',
      'Catatan penghapusan barang',
    ],
    avgLabel: 'Nilai rata-rata= Jlh. skor perolehan : 10',
    signatures: [
      { roleLabel: '', position: 'Kepala Sekolah', defaultName: '' },
      { roleLabel: '', position: 'Kepala TU', defaultName: '' },
    ],
  },
  'AIS-FRM-QLA.04.10': {
    code: 'AIS-FRM-QLA.04.10',
    metaFields: [
      { key: 'hariTanggal', label: 'Hari /Tanggal', placeholder: 'Senin, 10 Desember 2026', includeInDoc: true },
      { key: 'tahunPelajaran', label: 'Tahun Pelajaran', placeholder: '2026/2027', defaultValue: '2026/2027', includeInDoc: false },
    ],
    components: [
      'Program Penerimaan Siswa Baru (PSB)',
      'Laporan PSB',
      'Buku Mutasi Siswa',
      'Daftar Siswa per-kamar',
      'Daftar Absen Siswa per-kamar',
      'Tata tertib Siswa',
      'Struktur Organisasi OSIS',
      'Uraian Tugas Organisasi OSIS',
      'SK Penetapan Pengurus OSIS',
      'Program Kerja OSIS',
      'Laporan/Dokumentasi Kegiatan OSIS',
      'Program Pengembangan Diri Siswa (Tahfizh)',
      'Program Pengembangan Diri Siswa (kegiatan layanan konseling)',
    ],
    avgLabel: 'Nilai rata-rata = Jumlah skor perolehan : 13',
    signatures: [
      { roleLabel: '', position: 'Kepala Bidang Pengasuhan', defaultName: '' },
      { roleLabel: '', position: 'Sekretaris Bidang', defaultName: '' },
    ],
  },
  'AIS-FRM-QLA.04.11': {
    code: 'AIS-FRM-QLA.04.11',
    metaFields: [
      { key: 'hariTanggal', label: 'Hari /Tanggal', placeholder: 'Senin, 10 Desember 2026', includeInDoc: true },
      { key: 'tahunPelajaran', label: 'Tahun Anggaran', placeholder: '2026/2027', defaultValue: '2026/2027', includeInDoc: false },
    ],
    components: [
      'Rencana Kerja Anggaran Sekolah (RKAS)',
      'Rincian penggunaan dana perjenis anggaran',
      'Buku Kas Umum',
      'Buku Pembantu Kas Tunai',
      'Buku Pembantu Bank',
      'Buku Pembantu Pajak',
      'Laporan penerimaan dan pengeluaran uang',
      'Surat setoran pajak (SSP)',
    ],
    avgLabel: 'Nilai rata-rata = Jlh. skor perolehan : 8',
    signatures: [
      { roleLabel: '', position: 'Kepala Sekolah', defaultName: '' },
      { roleLabel: '', position: 'Bendahara', defaultName: '' },
    ],
  },
};

// === FORM 04.04: INSTRUMEN SUPERVISI RENCANA PEMBELAJARAN (28 BUTIR, ASPEK A–I) ===
export interface GroupedRubricAspect {
  code: string;
  title: string;
  items: string[];
}

export const FORM_0404_ASPECTS: GroupedRubricAspect[] = [
  {
    code: 'A',
    title: 'Identitas',
    items: [
      'Terdapat: satuan pendidikan, mata pelajaran, kelas, semester, materi pokok, dan alokasi waktu (jumlah pertemuan).',
    ],
  },
  {
    code: 'B',
    title: 'Perumusan Tujuan',
    items: [
      'Kesesuaian dengan proses dan hasil belajar yang diharapkan dicapai.',
      'Kesesuaian dengan kompetensi dasar.',
      'Terdapat unsur audiens, behaviour, condition, dan degree (ABCD).',
    ],
  },
  {
    code: 'C',
    title: 'Perumusan Indikator Pencapaian Kompetensi',
    items: [
      'Kesesuaian dengan kompetensi dasar.',
      'Kesesuaian penggunaan kata kerja operasional dengan kompetensi yang diukur.',
      'Kesesuaian dengan aspek sikap, pengetahuan, dan keterampilan.',
    ],
  },
  {
    code: 'D',
    title: 'Pemilihan Materi Pembelajaran',
    items: [
      'Memuat fakta, konsep, prinsip, dan prosedur yang relevan.',
      'Kesesuaian dengan tujuan pembelajaran.',
      'Kesesuaian dengan karakteristik peserta didik.',
      'Kesesuaian dengan alokasi waktu.',
    ],
  },
  {
    code: 'E',
    title: 'Pemilihan Metode/Model/Pendekatan Pembelajaran',
    items: [
      'Kesesuaian dengan tujuan pembelajaran.',
      'Kesesuaian dengan karakteristik dan perkembangan peserta didik.',
      'Kesesuaian dengan alokasi waktu.',
    ],
  },
  {
    code: 'F',
    title: 'Pemilihan Media Pembelajaran',
    items: [
      'Kesesuaian dengan tujuan pembelajaran.',
      'Kesesuaian dengan materi pembelajaran.',
      'Kesesuaian dengan karakteristik peserta didik.',
    ],
  },
  {
    code: 'G',
    title: 'Pemilihan Sumber Belajar',
    items: [
      'Kesesuaian dengan kompetensi dasar.',
      'Kesesuaian dengan materi pembelajaran.',
      'Kesesuaian dengan karakteristik peserta didik.',
    ],
  },
  {
    code: 'H',
    title: 'Langkah-langkah Pembelajaran',
    items: [
      'Kesesuaian dengan tujuan pembelajaran.',
      'Menampilkan kegiatan pendahuluan, inti, dan penutup dengan jelas.',
      'Kesesuaian penyajian dengan sistematika materi.',
      'Kesesuaian alokasi waktu dengan cakupan materi.',
    ],
  },
  {
    code: 'I',
    title: 'Penilaian',
    items: [
      'Kesesuaian dengan teknik penilaian dan bentuk instrumen.',
      'Kesesuaian dengan indikator pencapaian kompetensi.',
      'Kesesuaian kunci jawaban dengan soal.',
      'Kesesuaian pedoman penskoran/rubrik dengan soal/aspek penilaian.',
    ],
  },
];

// === FORM 04.05: INSTRUMEN SUPERVISI ADMINISTRASI GURU (27 ITEM, BUKU KERJA 1–4) ===
export const FORM_0405_GROUPS: GroupedRubricAspect[] = [
  {
    code: 'A',
    title: 'BUKU KERJA 1',
    items: [
      'ATP, CP',
      'Silabus',
      'RPP',
      'KKM',
    ],
  },
  {
    code: 'B',
    title: 'BUKU KERJA 2',
    items: [
      'Kode Etik Guru',
      'Ikrar Guru',
      'Tata Tertib Guru',
      'Pembiasaan Guru',
      'Kalender Pendidikan',
      'Alokasi Waktu',
      'Program Tahunan',
      'Program Semester',
      'Jurnal Agenda guru',
    ],
  },
  {
    code: 'C',
    title: 'BUKU KERJA 3',
    items: [
      'Daftar hadir',
      'Daftar Nilai',
      'Penilaian Akhlak/Kepribadian',
      'Analisis hasil Ulangan',
      'Program Pembelajaran, Perbaikan, Pengayaan',
      'Daftar Buku Pegangan Guru/Siswa',
      'Jadwal Mengajar',
      'Daya Serap Siswa',
      'Kumpulan Kisi-kisi Soal',
      'Kumpulan Soal',
      'Analisis Butir soal',
      'Perbaikan Soal',
    ],
  },
  {
    code: 'D',
    title: 'BUKU KERJA 4',
    items: [
      'Daftar Evaluasi Diri Kerja Guru',
      'Program Tindak lanjut',
    ],
  },
];

// === FORM 04.06: PENILAIAN PEMANTAUAN GURU (14 PERNYATAAN) ===
export interface TeacherMonitorItem {
  no: number;
  kategori: string;
  pernyataan: string;
}

export const FORM_0406_ITEMS: TeacherMonitorItem[] = [
  { no: 1, kategori: 'Sopan santun dan Susila', pernyataan: 'Kemampuan berperilaku guru sebagai panutan dan teladan' },
  { no: 2, kategori: 'Sopan santun dan Susila', pernyataan: 'Kesopanan berpakaian, cara berbicara dan cara memperlakukan orang lain.' },
  { no: 3, kategori: 'Menyampaikan Pendapat.', pernyataan: 'Kemampuan menghargai pendapat orang lain.' },
  { no: 4, kategori: 'Menyampaikan Pendapat.', pernyataan: 'Kemampuan menyampaikan pendapat baik secara lisan maupun tulisan.' },
  { no: 5, kategori: 'Menyampaikan Pendapat.', pernyataan: 'Kemampuan menerima saran dan kritikan dari orang lain.' },
  { no: 6, kategori: 'Kerjasama', pernyataan: 'Kemampuan bekerja sama dengan teman sejawat.' },
  { no: 7, kategori: 'Disiplin', pernyataan: 'Metaati peraturan yang berlaku di sekolah dan masyarakat.' },
  { no: 8, kategori: 'Disiplin', pernyataan: 'Hadir tepat waktu sesuai dengan jadwal kerja yang ditetapkan.' },
  { no: 9, kategori: 'Tanggung jawab', pernyataan: 'Bertanggung jawab bila melaksanakan tugas dinas.' },
  { no: 10, kategori: 'Tanggung jawab', pernyataan: 'Melaksanakan tugas, tanpa menunda-nunda pekerjaan tugas itu.' },
  { no: 11, kategori: 'Jiwa Pendidik', pernyataan: 'Berusaha untuk mengetahui dan memperhatikan keadaan siswanya.' },
  { no: 12, kategori: 'Kasih sayang', pernyataan: 'Mengupayakan perkembangan yang optimal pada siswa.' },
  { no: 13, kategori: 'Kepribadian', pernyataan: 'Kesediaan membimbing siswa belajar secara tulus ikhlas' },
  { no: 14, kategori: 'Kepribadian', pernyataan: 'Kemampuan dapat mengendalikan emosi/marah.' },
];

// === FORM 04.15 & 04.16: 16 PERNYATAAN EVALUASI PERSEPSI PELANGGAN (4 DIMENSI) ===
// Persis mengikuti template PDF AIS-FRM-QLA.04.15, 04.16, dan backend Code.gs PERNYATAAN_IPA
export interface SurveyStatement {
  no: number;
  dimensi: string;
  pernyataan: string;
}

export const SURVEY_STATEMENTS: SurveyStatement[] = [
  // Dimensi 1: Fasilitas dan Lingkungan (1-4)
  {
    no: 1,
    dimensi: 'Fasilitas dan Lingkungan',
    pernyataan: 'Kebersihan lingkungan pesantren terjaga dengan baik',
  },
  {
    no: 2,
    dimensi: 'Fasilitas dan Lingkungan',
    pernyataan: 'Fasilitas belajar seperti ruang kelas, perpustakaan, dan alat belajar memadai',
  },
  {
    no: 3,
    dimensi: 'Fasilitas dan Lingkungan',
    pernyataan: 'Ketersediaan asrama yang nyaman dan layak huni',
  },
  {
    no: 4,
    dimensi: 'Fasilitas dan Lingkungan',
    pernyataan: 'Sarana ibadah yang memadai dan terjaga kebersihannya',
  },
  // Dimensi 2: Kualitas Pengajaran dan Kurikulum (5-8)
  {
    no: 5,
    dimensi: 'Kualitas Pengajaran dan Kurikulum',
    pernyataan: 'Kurikulum pembelajaran sesuai dengan kebutuhan santri',
  },
  {
    no: 6,
    dimensi: 'Kualitas Pengajaran dan Kurikulum',
    pernyataan: 'Kompetensi tenaga pendidik dalam mengajar memadai',
  },
  {
    no: 7,
    dimensi: 'Kualitas Pengajaran dan Kurikulum',
    pernyataan: 'Pembelajaran berbasis nilai-nilai Islami diterapkan dengan baik',
  },
  {
    no: 8,
    dimensi: 'Kualitas Pengajaran dan Kurikulum',
    pernyataan: 'Bimbingan akademik dan non-akademik tersedia dengan baik',
  },
  // Dimensi 3: Layanan Administrasi dan Komunikasi (9-12)
  {
    no: 9,
    dimensi: 'Layanan Administrasi dan Komunikasi',
    pernyataan: 'Kemudahan dalam proses pendaftaran dan administrasi',
  },
  {
    no: 10,
    dimensi: 'Layanan Administrasi dan Komunikasi',
    pernyataan: 'Kecepatan dalam merespons pertanyaan dan keluhan',
  },
  {
    no: 11,
    dimensi: 'Layanan Administrasi dan Komunikasi',
    pernyataan: 'Transparansi dalam biaya pendidikan dan layanan pesantren',
  },
  {
    no: 12,
    dimensi: 'Layanan Administrasi dan Komunikasi',
    pernyataan: 'Komunikasi antara pihak pesantren dan wali santri berjalan baik',
  },
  // Dimensi 4: Pembinaan Karakter dan Kegiatan Ekstrakurikuler (13-16)
  {
    no: 13,
    dimensi: 'Pembinaan Karakter dan Kegiatan Ekstrakurikuler',
    pernyataan: 'Kegiatan keagamaan seperti kajian rutin dan hafalan Al-Qur\'an berjalan dengan baik',
  },
  {
    no: 14,
    dimensi: 'Pembinaan Karakter dan Kegiatan Ekstrakurikuler',
    pernyataan: 'Kegiatan ekstrakurikuler mendukung pengembangan minat dan bakat santri',
  },
  {
    no: 15,
    dimensi: 'Pembinaan Karakter dan Kegiatan Ekstrakurikuler',
    pernyataan: 'Pembinaan karakter dan akhlak santri berjalan dengan baik',
  },
  {
    no: 16,
    dimensi: 'Pembinaan Karakter dan Kegiatan Ekstrakurikuler',
    pernyataan: 'Santri mendapatkan bimbingan dalam penerapan nilai-nilai Islam',
  },
];

// === STANDARD PREDICATE HELPERS ===
export function getStandardPredicate(percent: number): string {
  if (percent >= 86) return 'Baik Sekali';
  if (percent >= 71) return 'Baik';
  if (percent >= 55) return 'Cukup';
  return 'Kurang';
}

export function getForm0404Predicate(score: number): string {
  if (score >= 91) return 'Amat Baik';
  if (score >= 76) return 'Baik';
  if (score >= 61) return 'Cukup';
  if (score >= 51) return 'Sedang';
  return 'Kurang';
}

export function getForm0406Predicate(score: number): string {
  if (score >= 81) return 'Baik Sekali';
  if (score >= 66) return 'Baik';
  if (score >= 51) return 'Cukup';
  return 'Kurang';
}

export function getKKMPredicate(nilai: number, kkm: number): string {
  if (nilai < kkm) return 'D (Belum Tuntas)';
  const interval = (100 - kkm) / 3;
  if (nilai >= kkm + interval * 2) return 'A (Sangat Baik)';
  if (nilai >= kkm + interval) return 'B (Baik)';
  return 'C (Cukup / Tuntas)';
}

export function formatIndonesianDate(date = new Date()): string {
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}
