import { RespondentRelation, SurveyResponse } from '../types/sipm';

/**
 * Generates realistic, deterministic sample survey data (152 respondents)
 * so that Form 04.16 & Dashboard display rich IPA Quadrant analytics immediately
 * even before a live Google Apps Script Web App URL is configured.
 */
function generateSampleSurveyResponses(): SurveyResponse[] {
  // Base profiles per statement [avgImportance, avgSatisfaction] to ensure realistic distribution across Quadrants I, II, III, IV
  // Quadrant I (High Imp, High Sat): 1, 2, 3, 5, 9, 12
  // Quadrant II (Low Imp, High Sat): 7, 13, 15
  // Quadrant III (Low Imp, Low Sat): 8, 14
  // Quadrant IV (High Imp, Low Sat - Priority Improvement): 4, 6, 10, 11, 16
  const baseImp = [4.72, 4.68, 4.65, 4.58, 4.78, 4.62, 4.30, 4.18, 4.55, 4.70, 4.66, 4.56, 4.28, 4.34, 4.25, 4.60];
  const baseSat = [4.48, 4.42, 4.35, 3.84, 4.54, 3.78, 4.26, 3.88, 4.30, 3.62, 3.72, 4.24, 4.29, 3.92, 4.31, 3.68];

  const feedbackEntries: { nama: string; hubungan: RespondentRelation; text: string }[] = [
    {
      nama: 'Bpk. H. Ahmad Fauzi',
      hubungan: 'Wali Santri',
      text: 'Program tahfizh dan pembinaan adab sangat baik dan terasa perubahannya pada anak kami. Mohon peningkatan kebersihan kamar mandi asrama dan variasi menu lauk makan siang.',
    },
    {
      nama: 'Ibu Siti Rahmawati',
      hubungan: 'Wali Santri',
      text: 'Alhamdulillah komunikasi dengan wali kelas cukup hangat, namun laporan perkembangan nilai harian dan setoran tahfizh mohon bisa dipercepat update-nya setiap pekan.',
    },
    {
      nama: 'Bpk. Irwan Setiawan',
      hubungan: 'Wali Santri',
      text: 'Kualitas pengajaran asatidz luar biasa dan disiplin pesantren sangat terjaga. Harapan kami rasio musyrif per kamar dapat ditambah agar pendampingan malam lebih optimal.',
    },
    {
      nama: 'Ibu dr. Nurul Hidayah',
      hubungan: 'Wali Santri',
      text: 'Pelayanan klinik kesehatan pesantren dan keamanan sudah sangat sigap. Untuk keluhan wali santri terkait perbaikan fasilitas kamar mohon tindak lanjutnya lebih cepat.',
    },
    {
      nama: 'Bpk. Hendra Kusuma',
      hubungan: 'Wali Santri',
      text: 'Transparansi pembayaran SPP dan pelayanan tata usaha sangat rapi. Mohon menu makan malam anak-anak ditambah variasi buah dan sayur segar.',
    },
    {
      nama: 'Ibu Dewi Kartika',
      hubungan: 'Wali Santri',
      text: 'Masjid dan lingkungan kelas bersih serta nyaman untuk belajar. Kami mengusulkan penambahan pilihan ekskul sains dan robotika untuk jenjang SMAIT.',
    },
    {
      nama: 'Muhammad Rayhan (Kls XI)',
      hubungan: 'Santri/Wati',
      text: 'Ustadz pengajar sangat membantu memahami pelajaran umum maupun syar\'i. Mohon jadwal perbaikan kran dan ventilasi kamar mandi asrama lebih rutin dicek.',
    },
    {
      nama: 'Aisyah Putri Azzahra (Kls IX)',
      hubungan: 'Santri/Wati',
      text: 'Kegiatan tahfizh pagi dan bahasa Arab sangat kondusif. Mohon jam konsultasi dengan musyrifah ditambah terutama menjelang ujian semester.',
    },
    {
      nama: 'Ust. Abdurrahman, Lc.',
      hubungan: 'Tenaga Pendidik',
      text: 'Koordinasi kurikulum terpadu berjalan solid. Perlu percepatan digitalisasi rekap laporan nilai agar informasi ke wali santri lebih tepat waktu.',
    },
    {
      nama: 'Bpk. Bambang Prasetio',
      hubungan: 'Wali Santri',
      text: 'Secara keseluruhan kami sangat puas menitipkan anak di Al-Andalus. Tindak lanjut masukan dari forum wali santri mohon diinformasikan progresnya secara berkala.',
    },
    {
      nama: 'Ibu Laila Maghfiroh',
      hubungan: 'Wali Santri',
      text: 'Pembiasaan shalat berjamaah dan akhlak santri sangat membanggakan. Mohon peningkatan kualitas higienitas dapur dan suhu penyajian makanan santri.',
    },
    {
      nama: 'Bpk. Syarifuddin',
      hubungan: 'Wali Santri',
      text: 'Kurikulum bahasa Arab dan Inggris sangat bagus. Mohon disediakan kanal khusus pengaduan fasilitas asrama yang langsung terpantau penanggung jawabnya.',
    },
  ];

  const relations: RespondentRelation[] = [
    'Wali Santri',
    'Wali Santri',
    'Wali Santri',
    'Wali Santri',
    'Wali Santri',
    'Wali Santri',
    'Santri/Wati',
    'Santri/Wati',
    'Tenaga Pendidik',
    'Lainnya',
  ];

  const responses: SurveyResponse[] = [];
  const totalCount = 152;

  for (let idx = 0; idx < totalCount; idx++) {
    const fb = idx < feedbackEntries.length ? feedbackEntries[idx] : null;
    const hubungan: RespondentRelation = fb ? fb.hubungan : relations[idx % relations.length];
    const nama = fb ? fb.nama : `Responden #${String(idx + 1).padStart(3, '0')}`;

    const kepentingan: number[] = [];
    const kepuasan: number[] = [];

    for (let q = 0; q < 16; q++) {
      // Deterministic pseudo-random wave centered accurately around baseImp/baseSat
      const seedImp = Math.sin((idx + 1) * 12.9898 + (q + 1) * 78.233) * 43758.5453;
      const fracImp = seedImp - Math.floor(seedImp);
      const rawImp = baseImp[q] + (fracImp - 0.5) * 1.15;
      kepentingan.push(Math.max(1, Math.min(5, Math.round(rawImp))));

      const seedSat = Math.sin((idx + 1) * 39.3468 + (q + 1) * 11.135) * 24634.6345;
      const fracSat = seedSat - Math.floor(seedSat);
      const rawSat = baseSat[q] + (fracSat - 0.5) * 1.35;
      kepuasan.push(Math.max(1, Math.min(5, Math.round(rawSat))));
    }

    const day = 1 + (idx % 24);
    responses.push({
      id: `sample-${idx + 1}`,
      timestamp: `2026-11-${String(day).padStart(2, '0')}T08:${String(idx % 60).padStart(2, '0')}:00Z`,
      nama,
      hubungan,
      kepentingan,
      kepuasan,
      kritikSaran: fb ? fb.text : '',
    });
  }

  return responses;
}

export const SAMPLE_SURVEY_RESPONSES: SurveyResponse[] = generateSampleSurveyResponses();
