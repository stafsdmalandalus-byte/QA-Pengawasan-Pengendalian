import { FormCatalogItem, FormCode } from '../types/sipm';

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
    description: 'Pemetaan potensi awal santri baru berdasarkan nilai raport umum, Al-Qur\'an, dan hasil seleksi masuk.',
  },
  {
    code: 'AIS-FRM-QLA.04.02',
    shortTitle: 'Capaian Pembelajaran Semester',
    fullTitle: 'CAPAIAN PEMBELAJARAN SEMESTER',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 2',
    category: 'Akademik & Potensi Santri',
    description: 'Evaluasi capaian nilai Mapel Umum dan Mapel Syar\'i jenjang Tsanawiyah (SMP) dan Aliyah (SMA).',
  },
  // 2. Supervisi & Pemantauan
  {
    code: 'AIS-FRM-QLA.04.03',
    shortTitle: 'Supervisi Administrasi Kurikulum',
    fullTitle: 'INSTRUMEN SUPERVISI ADMINISTRASI KURIKULUM',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 1',
    category: 'Supervisi & Pemantauan',
    description: 'Pemeriksaan 12 komponen kelengkapan dokumen kurikulum, ATP/CP, SK mengajar, buku induk, dan prestasi.',
  },
  {
    code: 'AIS-FRM-QLA.04.04',
    shortTitle: 'Supervisi Rencana Pembelajaran',
    fullTitle: 'INSTRUMEN SUPERVISI RENCANA PEMBELAJARAN',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 2',
    category: 'Supervisi & Pemantauan',
    description: 'Telaah 28 butir perangkat RPP/Modul Ajar pada aspek A hingga I dengan skala penilaian 1–4.',
  },
  {
    code: 'AIS-FRM-QLA.04.05',
    shortTitle: 'Supervisi Administrasi Guru',
    fullTitle: 'INSTRUMEN SUPERVISI ADMINISTRASI GURU',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 2',
    category: 'Supervisi & Pemantauan',
    description: 'Audit 27 kelengkapan administrasi pengajaran guru mencakup Buku Kerja 1, 2, 3, dan 4.',
  },
  {
    code: 'AIS-FRM-QLA.04.06',
    shortTitle: 'Penilaian Pemantauan Guru',
    fullTitle: 'PENILAIAN PEMANTAUAN GURU',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 1',
    category: 'Supervisi & Pemantauan',
    description: 'Observasi kepribadian, kedisiplinan, komunikasi, kerjasama, dan jiwa pendidik guru (14 butir).',
  },
  {
    code: 'AIS-FRM-QLA.04.07',
    shortTitle: 'Supervisi Perpustakaan',
    fullTitle: 'INSTRUMEN SUPERVISI PERPUSTAKAAN',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 1',
    category: 'Supervisi & Pemantauan',
    description: 'Audit 8 komponen pengelolaan, buku induk, klasifikasi, sirkulasi peminjaman, dan tata tertib perpustakaan.',
  },
  {
    code: 'AIS-FRM-QLA.04.08',
    shortTitle: 'Supervisi Lab Komputer',
    fullTitle: 'INSTRUMEN SUPERVISI LABORATORIUM KOMPUTER',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 1',
    category: 'Supervisi & Pemantauan',
    description: 'Supervisi 5 komponen struktur pengelolaan, jadwal, tata tertib, pencatatan alat, dan software lab.',
  },
  {
    code: 'AIS-FRM-QLA.04.09',
    shortTitle: 'Supervisi Sarana & Prasarana',
    fullTitle: 'INSTRUMEN SUPERVISI SARANA DAN PRASARANA PENDIDIKAN',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 1',
    category: 'Supervisi & Pemantauan',
    description: 'Pemeriksaan 10 komponen legalitas tanah, SK pendirian, buku inventaris, pemeliharaan, dan penghapusan.',
  },
  {
    code: 'AIS-FRM-QLA.04.10',
    shortTitle: 'Supervisi Administrasi Pengasuhan',
    fullTitle: 'INSTRUMEN SUPERVISI ADMINISTRASI PENGASUHAN',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 1',
    category: 'Supervisi & Pemantauan',
    description: 'Audit 13 komponen pengasuhan santri, PSB, absensi kamar, OSIS, tahfizh, dan layanan konseling.',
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
    fullTitle: 'RENCANA KERJA TINDAK LANJUT (RKTL) KEPALA SEKOLAH (SMPIT & SMAIT)',
    revisi: 'A/0',
    tanggalTerbit: '01 Juli 2024',
    halaman: '1 dari 1',
    category: 'Supervisi & Pemantauan',
    description: 'Penyusunan program perbaikan dan tindak lanjut hasil supervisi kepala sekolah SMPIT & SMAIT.',
  },
  // 3. Penilaian Akhir Tahun
  {
    code: 'AIS-FRM-QLA.04.13',
    shortTitle: 'Blangko Nilai Mata Pelajaran',
    fullTitle: 'BLANGKO NILAI MATA PELAJARAN',
    revisi: 'A/1',
    tanggalTerbit: '01 Juli 2025',
    halaman: '1 dari 1',
    category: 'Penilaian Akhir Tahun',
    description: 'Rekap nilai semester ganjil, genap, nilai akhir tahun, predikat KKM, dan persentase ketuntasan kelas.',
  },
  {
    code: 'AIS-FRM-QLA.04.14',
    shortTitle: 'Form Nilai Mapel Wali Kelas',
    fullTitle: 'FORM NILAI MATA PELAJARAN WALI KELAS',
    revisi: 'A/1',
    tanggalTerbit: '01 Juli 2025',
    halaman: '1 dari 2',
    category: 'Penilaian Akhir Tahun',
    description: 'Rekapitulasi ketuntasan akademik, non-akademik, sikap spiritual/sosial, kehadiran, dan ekstrakurikuler.',
  },
  // 4. Persepsi Pelanggan & Kuadran IPA
  {
    code: 'AIS-FRM-QLA.04.15',
    shortTitle: 'Evaluasi Persepsi Pelanggan',
    fullTitle: 'EVALUASI PERSEPSI PELANGGAN',
    revisi: 'A/1',
    tanggalTerbit: '10 Januari 2025',
    halaman: '1 dari 2',
    category: 'Persepsi Pelanggan & Kuadran IPA',
    description: 'Kuesioner tingkat kepentingan dan kepuasan (skala 1–5) mencakup 16 butir dalam 4 dimensi mutu.',
  },
  {
    code: 'AIS-FRM-QLA.04.16',
    shortTitle: 'Rekapitulasi & Kuadran IPA',
    fullTitle: 'REKAPITULASI EVALUASI PERSEPSI PELANGGAN DAN ANALISIS KUADRAN IPA',
    revisi: 'A/1',
    tanggalTerbit: '10 Januari 2025',
    halaman: '1 dari 3',
    category: 'Persepsi Pelanggan & Kuadran IPA',
    description: 'Analisis Importance-Performance Analysis (IPA) 4 kuadran terhubung live dengan Google Sheets.',
  },
];

export const FORM_BY_CODE: Record<FormCode, FormCatalogItem> = FORMS_CATALOG.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<FormCode, FormCatalogItem>
);

// === CHECKLIST SUPERVISION RUBRICS (04.03, 04.07, 04.08, 04.09, 04.10, 04.11) ===
export interface ChecklistFormConfig {
  code: FormCode;
  metaFields: { key: string; label: string; placeholder: string; defaultValue?: string }[];
  components: string[];
  signatures: { roleLabel: string; position: string; defaultName: string }[];
}

export const CHECKLIST_FORM_CONFIGS: Partial<Record<FormCode, ChecklistFormConfig>> = {
  'AIS-FRM-QLA.04.03': {
    code: 'AIS-FRM-QLA.04.03',
    metaFields: [
      { key: 'namaSekolah', label: 'Nama Sekolah', placeholder: 'SMPIT / SMAIT Al-Andalus', defaultValue: 'SMAIT Pesantren Islam Internasional Al-Andalus' },
      { key: 'hariTanggal', label: 'Hari / Tanggal', placeholder: 'Senin, 10 Desember 2026' },
      { key: 'tahunPelajaran', label: 'Tahun Pelajaran', placeholder: '2026/2027', defaultValue: '2026/2027' },
    ],
    components: [
      'Dokumen Kurikulum',
      'Alur Tujuan Pembelajaran (ATP) dan Capaian Pembelajaran (CP)',
      'SK Pembagian Tugas Mengajar Guru',
      'Program Peningkatan Pencapaian Nilai UN / Asesmen Nasional',
      'File Nilai UN / Asesmen tahun pelajaran sebelumnya',
      'File Nilai Ijazah / STTB siswa tahun sebelumnya',
      'File foto kopi SKHUN dan Ijazah tahun sebelumnya',
      'Buku daftar kelas / buku leger',
      'Buku induk siswa',
      'Buku Mutasi',
      'Program Pengembangan Diri Siswa (Kegiatan Ekstrakurikuler)',
      'Buku Catatan Prestasi Siswa',
    ],
    signatures: [
      { roleLabel: 'Supervisor / Mengetahui,', position: 'Kepala Sekolah', defaultName: '' },
      { roleLabel: 'Diperiksa bersama,', position: 'Kepala Tata Usaha', defaultName: '' },
    ],
  },
  'AIS-FRM-QLA.04.07': {
    code: 'AIS-FRM-QLA.04.07',
    metaFields: [
      { key: 'namaSekolah', label: 'Nama Sekolah / Unit', placeholder: 'Perpustakaan Pusat Al-Andalus', defaultValue: 'Perpustakaan Pesantren Islam Internasional Al-Andalus' },
      { key: 'hariTanggal', label: 'Hari / Tanggal', placeholder: 'Senin, 10 Desember 2026' },
      { key: 'tahunPelajaran', label: 'Tahun Pelajaran', placeholder: '2026/2027', defaultValue: '2026/2027' },
    ],
    components: [
      'Struktur pengelolaan perpustakaan',
      'Program pemanfaatan perpustakaan',
      'Buku induk buku / koleksi pustaka',
      'Kartu buku / katalogisasi',
      'Daftar klasifikasi buku',
      'Buku peminjaman dan pengembalian',
      'Catatan kunjungan perpustakaan',
      'Tata tertib perpustakaan',
    ],
    signatures: [
      { roleLabel: 'Supervisor / Mengetahui,', position: 'Kepala Sekolah', defaultName: '' },
      { roleLabel: 'Penanggung Jawab,', position: 'Kepala Perpustakaan', defaultName: '' },
    ],
  },
  'AIS-FRM-QLA.04.08': {
    code: 'AIS-FRM-QLA.04.08',
    metaFields: [
      { key: 'namaSekolah', label: 'Nama Sekolah / Unit', placeholder: 'Lab Komputer Putra / Putri', defaultValue: 'Laboratorium Komputer Al-Andalus' },
      { key: 'hariTanggal', label: 'Hari / Tanggal', placeholder: 'Senin, 10 Desember 2026' },
      { key: 'tahunPelajaran', label: 'Tahun Pelajaran', placeholder: '2026/2027', defaultValue: '2026/2027' },
    ],
    components: [
      'Struktur pengelolaan laboratorium komputer',
      'Jadwal pemakaian laboratorium komputer',
      'Tata tertib penggunaan laboratorium',
      'Buku catatan inventaris dan pemeliharaan alat (hardware)',
      'Buku catatan instalasi dan lisensi software',
    ],
    signatures: [
      { roleLabel: 'Supervisor / Mengetahui,', position: 'Kepala Sekolah', defaultName: '' },
      { roleLabel: 'Penanggung Jawab,', position: 'Kepala Lab. Komputer', defaultName: '' },
    ],
  },
  'AIS-FRM-QLA.04.09': {
    code: 'AIS-FRM-QLA.04.09',
    metaFields: [
      { key: 'namaSekolah', label: 'Nama Sekolah / Unit', placeholder: 'SMPIT / SMAIT Al-Andalus', defaultValue: 'Pesantren Islam Internasional Al-Andalus' },
      { key: 'hariTanggal', label: 'Hari / Tanggal', placeholder: 'Senin, 10 Desember 2026' },
      { key: 'tahunPelajaran', label: 'Tahun Pelajaran', placeholder: '2026/2027', defaultValue: '2026/2027' },
    ],
    components: [
      'Sertifikat kepemilikan tanah',
      'SK pendirian sekolah / madrasah',
      'Buku induk barang inventaris',
      'Buku golongan barang inventaris',
      'Buku pembelian barang',
      'Buku penerimaan barang',
      'Daftar inventaris ruang (DIR)',
      'Buku stok barang habis pakai',
      'Kartu pemeliharaan barang',
      'Catatan penghapusan barang',
    ],
    signatures: [
      { roleLabel: 'Supervisor / Mengetahui,', position: 'Kepala Sekolah', defaultName: '' },
      { roleLabel: 'Penanggung Jawab,', position: 'Kepala Tata Usaha', defaultName: '' },
    ],
  },
  'AIS-FRM-QLA.04.10': {
    code: 'AIS-FRM-QLA.04.10',
    metaFields: [
      { key: 'namaUnit', label: 'Unit Asrama / Pengasuhan', placeholder: 'Asrama Putra / Asrama Putri', defaultValue: 'Bidang Pengasuhan Putra Al-Andalus' },
      { key: 'hariTanggal', label: 'Hari / Tanggal', placeholder: 'Senin, 10 Desember 2026' },
      { key: 'tahunPelajaran', label: 'Tahun Pelajaran', placeholder: '2026/2027', defaultValue: '2026/2027' },
    ],
    components: [
      'Program Penerimaan Santri Baru (PSB)',
      'Laporan Penerimaan Santri Baru (PSB)',
      'Buku Mutasi Siswa / Santri',
      'Daftar Siswa / Santri per-kamar',
      'Daftar Absen Siswa / Santri per-kamar',
      'Tata tertib Siswa / Santri',
      'Struktur Organisasi OSIS / Organisasi Santri',
      'Uraian Tugas Organisasi OSIS',
      'SK Penetapan Pengurus OSIS',
      'Program Kerja OSIS',
      'Laporan / Dokumentasi Kegiatan OSIS',
      'Program Pengembangan Diri (Tahfizh Al-Qur\'an)',
      'Program Pengembangan Diri (Layanan Konseling)',
    ],
    signatures: [
      { roleLabel: 'Supervisor / Mengetahui,', position: 'Kepala Bidang Pengasuhan', defaultName: '' },
      { roleLabel: 'Diperiksa bersama,', position: 'Sekretaris Bidang', defaultName: '' },
    ],
  },
  'AIS-FRM-QLA.04.11': {
    code: 'AIS-FRM-QLA.04.11',
    metaFields: [
      { key: 'namaSekolah', label: 'Nama Sekolah / Unit', placeholder: 'Unit Keuangan Al-Andalus', defaultValue: 'Pesantren Islam Internasional Al-Andalus' },
      { key: 'hariTanggal', label: 'Hari / Tanggal', placeholder: 'Senin, 10 Desember 2026' },
      { key: 'tahunPelajaran', label: 'Tahun Anggaran', placeholder: '2026/2027', defaultValue: '2026/2027' },
    ],
    components: [
      'Rencana Kegiatan dan Anggaran Sekolah (RKAS)',
      'Rincian penggunaan dana per-jenis anggaran',
      'Buku Kas Umum (BKU)',
      'Buku Pembantu Kas Tunai',
      'Buku Pembantu Bank',
      'Buku Pembantu Pajak',
      'Laporan penerimaan & pengeluaran uang',
      'Surat Setoran Pajak (SSP)',
    ],
    signatures: [
      { roleLabel: 'Supervisor / Mengetahui,', position: 'Kepala Sekolah', defaultName: '' },
      { roleLabel: 'Penanggung Jawab,', position: 'Bendahara', defaultName: '' },
    ],
  },
};

// === FORM 04.04: SUPERVISI RENCANA PEMBELAJARAN (28 BUTIR, ASPEK A–I) ===
export interface GroupedRubricAspect {
  code: string;
  title: string;
  items: string[];
}

export const FORM_0404_ASPECTS: GroupedRubricAspect[] = [
  {
    code: 'A',
    title: 'Identitas Mata Pelajaran / Modul Ajar',
    items: [
      'Kelengkapan identitas (Satuan Pendidikan, Mata Pelajaran, Kelas/Semester, Materi Pokok, Alokasi Waktu)',
    ],
  },
  {
    code: 'B',
    title: 'Perumusan Tujuan Pembelajaran',
    items: [
      'Kesesuaian tujuan pembelajaran dengan Capaian Pembelajaran (CP) / Kompetensi Dasar',
      'Rumusan tujuan menggunakan kata kerja operasional yang terukur (ABCD)',
      'Integrasi nilai-nilai keislaman / adab dalam rumusan tujuan pembelajaran',
    ],
  },
  {
    code: 'C',
    title: 'Perumusan Indikator Pencapaian Kompetensi',
    items: [
      'Kesesuaian indikator dengan kompetensi dan tujuan pembelajaran',
      'Kejelasan urutan indikator dari kemampuan berpikir dasar menuju tingkat tinggi (HOTS)',
      'Indikator mencakup dimensi sikap, pengetahuan, dan keterampilan secara proporsional',
    ],
  },
  {
    code: 'D',
    title: 'Pemilihan Materi Pembelajaran',
    items: [
      'Kesesuaian materi dengan tujuan dan indikator pencapaian kompetensi',
      'Kebenaran substansi, kedalaman, dan sistematika penyusunan materi',
      'Kesesuaian materi dengan karakteristik, tingkat perkembangan, dan kebutuhan santri',
      'Keterkaitan materi dengan konteks kehidupan nyata dan wawasan kepesantrenan',
    ],
  },
  {
    code: 'E',
    title: 'Pemilihan Metode / Model / Pendekatan Pembelajaran',
    items: [
      'Kesesuaian pendekatan/model/metode pembelajaran dengan tujuan dan karakteristik materi',
      'Variasi metode yang mendorong keaktifan, kolaborasi, dan kemandirian santri',
      'Kesesuaian metode dengan alokasi waktu yang tersedia',
    ],
  },
  {
    code: 'F',
    title: 'Pemilihan Media Pembelajaran',
    items: [
      'Kesesuaian media pembelajaran dengan tujuan dan materi yang diajarkan',
      'Kejelasan pemanfaatan media untuk mempermudah pemahaman santri',
      'Ketersediaan dan kesiapan media/alat bantu pembelajaran di kelas',
    ],
  },
  {
    code: 'G',
    title: 'Pemilihan Sumber Belajar',
    items: [
      'Kesesuaian sumber belajar dengan kurikulum, CP/ATP, dan karakteristik santri',
      'Keragaman sumber belajar (buku teks, kitab rujukan, referensi digital/perpustakaan)',
      'Kejelasan penulisan daftar sumber belajar yang mutakhir dan terverifikasi',
    ],
  },
  {
    code: 'H',
    title: 'Langkah-Langkah Kegiatan Pembelajaran',
    items: [
      'Kegiatan pendahuluan memuat apersepsi, motivasi, doa/adab, dan penyampaian tujuan',
      'Kegiatan inti disusun sistematis sesuai sintaks model pembelajaran yang dipilih',
      'Kegiatan penutup memuat refleksi, simpulan, umpan balik, dan tindak lanjut',
      'Pembagian alokasi waktu pada setiap tahapan pembelajaran rasional dan jelas',
    ],
  },
  {
    code: 'I',
    title: 'Penilaian / Asesmen Hasil Belajar',
    items: [
      'Kesesuaian teknik dan bentuk instrumen asesmen dengan indikator pencapaian',
      'Kelengkapan instrumen soal/tugas (asesmen formatif dan sumatif)',
      'Ketersediaan pedoman penskoran, kunci jawaban, dan rubrik penilaian',
      'Rencana program remedial dan pengayaan berdasarkan hasil asesmen',
    ],
  },
];

// === FORM 04.05: SUPERVISI ADMINISTRASI GURU (27 ITEM, BUKU KERJA 1–4) ===
export const FORM_0405_GROUPS: GroupedRubricAspect[] = [
  {
    code: 'A',
    title: 'Buku Kerja 1',
    items: [
      'Standar Kompetensi Lulusan (SKL) / Capaian Pembelajaran (CP)',
      'Silabus / Alur Tujuan Pembelajaran (ATP)',
      'Rencana Pelaksanaan Pembelajaran (RPP) / Modul Ajar',
      'Kriteria Ketuntasan Minimal (KKM) / KKTP',
    ],
  },
  {
    code: 'B',
    title: 'Buku Kerja 2',
    items: [
      'Kode Etik Guru',
      'Ikrar Guru',
      'Tata Tertib Guru',
      'Pembiasaan Guru',
      'Kalender Pendidikan',
      'Alokasi Waktu Efektif',
      'Program Tahunan (Prota)',
      'Program Semester (Promes)',
      'Jurnal Agenda Guru',
    ],
  },
  {
    code: 'C',
    title: 'Buku Kerja 3',
    items: [
      'Daftar Hadir Siswa / Santri',
      'Daftar Nilai Siswa / Santri',
      'Penilaian Akhlak / Kepribadian Siswa',
      'Analisis Hasil Ulangan / Asesmen',
      'Program Perbaikan (Remedial) dan Pengayaan',
      'Daftar Buku Pegangan Guru dan Siswa',
      'Jadwal Mengajar',
      'Daya Serap Siswa',
      'Kumpulan Kisi-Kisi Soal',
      'Kumpulan Soal / Bank Soal',
      'Analisis Butir Soal',
      'Perbaikan Soal',
    ],
  },
  {
    code: 'D',
    title: 'Buku Kerja 4',
    items: [
      'Daftar Evaluasi Diri Kerja Guru',
      'Program Tindak Lanjut Kerja Guru',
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
  { no: 1, kategori: 'Sopan Santun & Susila', pernyataan: 'Berpakaian rapi, syar\'i, dan menjadi teladan adab di lingkungan pesantren' },
  { no: 2, kategori: 'Sopan Santun & Susila', pernyataan: 'Bertutur kata santun, lembut, dan menghormati sesama pendidik maupun santri' },
  { no: 3, kategori: 'Menyampaikan Pendapat', pernyataan: 'Menyampaikan pendapat secara logis, objektif, dan konstruktif dalam rapat/forum' },
  { no: 4, kategori: 'Menyampaikan Pendapat', pernyataan: 'Menerima masukan, kritik, dan saran perbaikan dengan sikap terbuka dan lapang dada' },
  { no: 5, kategori: 'Menyampaikan Pendapat', pernyataan: 'Mampu berkomunikasi secara efektif dengan pimpinan, rekan kerja, dan wali santri' },
  { no: 6, kategori: 'Kerjasama', pernyataan: 'Aktif berkolaborasi dalam tim kerja, kepanitiaan, dan program-program pesantren' },
  { no: 7, kategori: 'Disiplin', pernyataan: 'Hadir tepat waktu pada jam masuk kelas, apel, rapat, dan kegiatan wajib pesantren' },
  { no: 8, kategori: 'Disiplin', pernyataan: 'Mematuhi peraturan tata tertib kepegawaian serta prosedur mutu yang berlaku' },
  { no: 9, kategori: 'Tanggung Jawab', pernyataan: 'Menyelesaikan tugas pengajaran dan administrasi guru tepat waktu sesuai target' },
  { no: 10, kategori: 'Tanggung Jawab', pernyataan: 'Menjaga amanah fasilitas kelas serta mengawasi ketertiban santri selama KBM' },
  { no: 11, kategori: 'Jiwa Pendidik', pernyataan: 'Menunjukkan semangat mengajar, inovasi metode, dan komitmen peningkatan mutu belajar' },
  { no: 12, kategori: 'Kasih Sayang', pernyataan: 'Memperlakukan santri dengan adil, penuh perhatian, empati, dan pendekatan tarbawi' },
  { no: 13, kategori: 'Kepribadian', pernyataan: 'Menjaga kestabilan emosi, kesabaran, dan keteladanan ibadah harian di pesantren' },
  { no: 14, kategori: 'Kepribadian', pernyataan: 'Menunjukkan loyalitas, integritas, dan komitmen terhadap visi misi Al-Andalus' },
];

// === FORM 04.15 & 04.16: 16 PERNYATAAN EVALUASI PERSEPSI PELANGGAN (4 DIMENSI) ===
export interface SurveyStatement {
  no: number;
  dimensi: string;
  pernyataan: string;
}

export const SURVEY_STATEMENTS: SurveyStatement[] = [
  // Dimensi 1: Layanan Akademik & Kurikulum (1-4)
  {
    no: 1,
    dimensi: 'Layanan Akademik & Kurikulum',
    pernyataan: 'Kualitas kurikulum terpadu (Mapel Umum, Diniyah/Syar\'i, dan Tahfizh Al-Qur\'an) sesuai harapan.',
  },
  {
    no: 2,
    dimensi: 'Layanan Akademik & Kurikulum',
    pernyataan: 'Kompetensi, kedisiplinan, dan metode pengajaran para asatidz/guru mudah dipahami santri.',
  },
  {
    no: 3,
    dimensi: 'Layanan Akademik & Kurikulum',
    pernyataan: 'Program bimbingan tahfizh, bahasa Arab, dan bahasa Inggris berjalan efektif dan terukur.',
  },
  {
    no: 4,
    dimensi: 'Layanan Akademik & Kurikulum',
    pernyataan: 'Pelaporan perkembangan belajar dan hasil evaluasi akademik disampaikan secara transparan dan tepat waktu.',
  },
  // Dimensi 2: Pengasuhan & Pembinaan Karakter (5-8)
  {
    no: 5,
    dimensi: 'Pengasuhan & Pembinaan Karakter',
    pernyataan: 'Pembinaan akhlak, adab, dan ibadah harian santri di asrama terlaksana dengan baik.',
  },
  {
    no: 6,
    dimensi: 'Pengasuhan & Pembinaan Karakter',
    pernyataan: 'Pendampingan dan perhatian musyrif/musyrifah terhadap kondisi psikologis dan keseharian santri memadai.',
  },
  {
    no: 7,
    dimensi: 'Pengasuhan & Pembinaan Karakter',
    pernyataan: 'Penerapan disiplin dan tata tertib pesantren dilaksanakan secara adil, konsisten, dan mendidik.',
  },
  {
    no: 8,
    dimensi: 'Pengasuhan & Pembinaan Karakter',
    pernyataan: 'Kegiatan ekstrakurikuler dan pengembangan minat bakat santri mendukung potensi diri secara optimal.',
  },
  // Dimensi 3: Sarana, Prasarana & Kesejahteraan (9-12)
  {
    no: 9,
    dimensi: 'Sarana, Prasarana & Kesejahteraan',
    pernyataan: 'Kelayakan, kebersihan, dan kenyamanan ruang kelas, masjid, serta lingkungan belajar terjaga.',
  },
  {
    no: 10,
    dimensi: 'Sarana, Prasarana & Kesejahteraan',
    pernyataan: 'Kebersihan dan kenyamanan fasilitas asrama, kamar mandi, serta sarana sanitasi santri terpelihara.',
  },
  {
    no: 11,
    dimensi: 'Sarana, Prasarana & Kesejahteraan',
    pernyataan: 'Kualitas, variasi gizi, dan higienitas makanan harian santri di dapur/kantin sesuai standar.',
  },
  {
    no: 12,
    dimensi: 'Sarana, Prasarana & Kesejahteraan',
    pernyataan: 'Layanan kesehatan klinik pesantren (UKS/Poskestren) dan keamanan 24 jam sigap dan terpercaya.',
  },
  // Dimensi 4: Komunikasi, Administrasi & Pelayanan (13-16)
  {
    no: 13,
    dimensi: 'Komunikasi, Administrasi & Pelayanan',
    pernyataan: 'Kecepatan dan keramahan pelayanan staf administrasi, tata usaha, serta layanan informasi pesantren.',
  },
  {
    no: 14,
    dimensi: 'Komunikasi, Administrasi & Pelayanan',
    pernyataan: 'Kemudahan akses komunikasi wali santri dengan wali kelas, musyrif, dan pihak manajemen.',
  },
  {
    no: 15,
    dimensi: 'Komunikasi, Administrasi & Pelayanan',
    pernyataan: 'Kejelasan informasi dan transparansi sistem administrasi pembayaran keuangan pesantren.',
  },
  {
    no: 16,
    dimensi: 'Komunikasi, Administrasi & Pelayanan',
    pernyataan: 'Kecepatan tindak lanjut pihak pesantren atas keluhan, masukan, maupun saran dari wali santri.',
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
