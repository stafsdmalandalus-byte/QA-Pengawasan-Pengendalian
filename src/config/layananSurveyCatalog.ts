import {
  LayananAspectSummary,
  LayananInstrumentKey,
  LayananQuestionCatalogItem,
  LayananSurveyItemStat,
  LayananSurveyRecapResult,
} from '../types/sipm';

export const LAYANAN_SCALE_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Sangat Tidak Puas',
  2: 'Tidak Puas',
  3: 'Puas',
  4: 'Sangat Puas',
};

export function getLayananPredikat(avg: number): string {
  if (avg >= 3.26) return 'Sangat Puas';
  if (avg >= 2.51) return 'Puas';
  if (avg >= 1.76) return 'Tidak Puas';
  if (avg > 0) return 'Sangat Tidak Puas';
  return '-';
}

// Katalog lengkap pertanyaan dari dokumen Kuesioner Kepuasan Layanan Pesantren (skala 1–4)
export const LAYANAN_QUESTION_CATALOG: LayananQuestionCatalogItem[] = [
  // Set 1: Kuesioner Kepuasan Layanan Umum (20 Butir)
  { no: 1, instrument: 'umum', aspect: 'Pengajaran', pernyataan: 'Kualitas materi pelajaran yang diajarkan', sampleScore: 3 },
  { no: 2, instrument: 'umum', aspect: 'Pengajaran', pernyataan: 'Kompetensi dan penguasaan materi oleh guru', sampleScore: 3 },
  { no: 3, instrument: 'umum', aspect: 'Pengajaran', pernyataan: 'Kedisiplinan guru hadir dan mengajar tepat waktu', sampleScore: 4 },
  { no: 4, instrument: 'umum', aspect: 'Pengajaran', pernyataan: 'Metode pembelajaran sesuai kebutuhan santri', sampleScore: 4 },
  { no: 5, instrument: 'umum', aspect: 'Pengasuhan', pernyataan: 'Pengawasan di asrama', sampleScore: 3 },
  { no: 6, instrument: 'umum', aspect: 'Pengasuhan', pernyataan: 'Interaksi dan kedekatan pengasuh dengan santri', sampleScore: 3 },
  { no: 7, instrument: 'umum', aspect: 'Pengasuhan', pernyataan: 'Pendampingan ibadah dan pembinaan adab sehari-hari', sampleScore: 3 },
  { no: 8, instrument: 'umum', aspect: 'Pengasuhan', pernyataan: 'Penanganan masalah pribadi/psikologis santri', sampleScore: 3 },
  { no: 9, instrument: 'umum', aspect: 'Fasilitas', pernyataan: 'Kebersihan kamar dan lingkungan', sampleScore: 2 },
  { no: 10, instrument: 'umum', aspect: 'Fasilitas', pernyataan: 'Ketersediaan air bersih', sampleScore: 2 },
  { no: 11, instrument: 'umum', aspect: 'Fasilitas', pernyataan: 'Kualitas makanan', sampleScore: 2 },
  { no: 12, instrument: 'umum', aspect: 'Fasilitas', pernyataan: 'Sarana ibadah (masjid/musholla)', sampleScore: 3 },
  { no: 13, instrument: 'umum', aspect: 'Fasilitas', pernyataan: 'Sarana belajar (kelas, perpustakaan, lab)', sampleScore: 3 },
  { no: 14, instrument: 'umum', aspect: 'Kegiatan Penunjang', pernyataan: 'Program bahasa (Arab/Inggris)', sampleScore: 3 },
  { no: 15, instrument: 'umum', aspect: 'Kegiatan Penunjang', pernyataan: 'Program tahfizh', sampleScore: 3 },
  { no: 16, instrument: 'umum', aspect: 'Kegiatan Penunjang', pernyataan: 'Kegiatan ekstrakurikuler', sampleScore: 3 },
  { no: 17, instrument: 'umum', aspect: 'Kegiatan Penunjang', pernyataan: 'Kegiatan kebersamaan/bonding', sampleScore: 3 },
  { no: 18, instrument: 'umum', aspect: 'Manajemen Pesantren', pernyataan: 'Penyampaian informasi kepada santri', sampleScore: 2 },
  { no: 19, instrument: 'umum', aspect: 'Manajemen Pesantren', pernyataan: 'Kecepatan respon terhadap keluhan', sampleScore: 2 },
  { no: 20, instrument: 'umum', aspect: 'Manajemen Pesantren', pernyataan: 'Keadilan dalam pemberian aturan dan sanksi', sampleScore: 3 },

  // Set 2: Kuesioner Terstruktur Aspek Utama & Sub-Aspek (23 Butir)
  { no: 1, instrument: 'terstruktur', aspect: 'Pengajaran', subAspect: 'Materi', pernyataan: 'Kesesuaian materi dengan kebutuhan santri', sampleScore: 3 },
  { no: 2, instrument: 'terstruktur', aspect: 'Pengajaran', subAspect: 'Metode', pernyataan: 'Variasi metode mengajar membuat pelajaran lebih mudah dipahami', sampleScore: 3 },
  { no: 3, instrument: 'terstruktur', aspect: 'Pengajaran', subAspect: 'Guru', pernyataan: 'Guru menguasai materi dan menyampaikannya dengan jelas', sampleScore: 3 },
  { no: 4, instrument: 'terstruktur', aspect: 'Pengajaran', subAspect: 'Evaluasi', pernyataan: 'Ujian/tugas sesuai dengan materi yang diajarkan', sampleScore: 3 },
  { no: 5, instrument: 'terstruktur', aspect: 'Pengasuhan', subAspect: 'Asrama', pernyataan: 'Pengasuh melakukan pengawasan di asrama dengan baik', sampleScore: 3 },
  { no: 6, instrument: 'terstruktur', aspect: 'Pengasuhan', subAspect: 'Pendampingan', pernyataan: 'Pengasuh mendampingi ibadah harian dengan konsisten', sampleScore: 3 },
  { no: 7, instrument: 'terstruktur', aspect: 'Pengasuhan', subAspect: 'Bimbingan', pernyataan: 'Pengasuh membantu santri dalam menghadapi masalah pribadi', sampleScore: 3 },
  { no: 8, instrument: 'terstruktur', aspect: 'Pengasuhan', subAspect: 'Hubungan', pernyataan: 'Hubungan santri dan pengasuh harmonis dan penuh perhatian', sampleScore: 3 },
  { no: 9, instrument: 'terstruktur', aspect: 'Fasilitas', subAspect: 'Kamar', pernyataan: 'Kenyamanan kamar tidur', sampleScore: 2 },
  { no: 10, instrument: 'terstruktur', aspect: 'Fasilitas', subAspect: 'Makan', pernyataan: 'Variasi menu dan kualitas makanan', sampleScore: 1 },
  { no: 11, instrument: 'terstruktur', aspect: 'Fasilitas', subAspect: 'Kebersihan', pernyataan: 'Kebersihan toilet, kamar mandi, dan lingkungan', sampleScore: 2 },
  { no: 12, instrument: 'terstruktur', aspect: 'Fasilitas', subAspect: 'Belajar', pernyataan: 'Ketersediaan sarana belajar (perpustakaan, ruang kelas, lab)', sampleScore: 3 },
  { no: 13, instrument: 'terstruktur', aspect: 'Fasilitas', subAspect: 'Ibadah', pernyataan: 'Kenyamanan sarana ibadah (musholla/masjid)', sampleScore: 3 },
  { no: 14, instrument: 'terstruktur', aspect: 'Program', subAspect: 'Bahasa', pernyataan: 'Program bahasa (Arab/Inggris) membantu meningkatkan kemampuan', sampleScore: 3 },
  { no: 15, instrument: 'terstruktur', aspect: 'Program', subAspect: 'Tahfizh', pernyataan: 'Program tahfizh berjalan konsisten sesuai target', sampleScore: 3 },
  { no: 16, instrument: 'terstruktur', aspect: 'Program', subAspect: 'Ekstra', pernyataan: 'Kegiatan ekstrakurikuler (olahraga, seni, dsb) bermanfaat bagi pengembangan diri', sampleScore: 3 },
  { no: 17, instrument: 'terstruktur', aspect: 'Program', subAspect: 'Pengembangan diri', pernyataan: 'Kegiatan motivasi, seminar, atau kajian tambahan memberi inspirasi', sampleScore: 3 },
  { no: 18, instrument: 'terstruktur', aspect: 'Manajemen', subAspect: 'Komunikasi', pernyataan: 'Informasi dari pesantren mudah dipahami dan tepat waktu', sampleScore: 2 },
  { no: 19, instrument: 'terstruktur', aspect: 'Manajemen', subAspect: 'Respon', pernyataan: 'Keluhan atau saran santri ditanggapi dengan cepat dan baik', sampleScore: 2 },
  { no: 20, instrument: 'terstruktur', aspect: 'Manajemen', subAspect: 'Aturan', pernyataan: 'Aturan pesantren jelas, konsisten, dan adil untuk semua', sampleScore: 2 },
  { no: 21, instrument: 'terstruktur', aspect: 'Manajemen', subAspect: 'Keadilan', pernyataan: 'Tidak ada pilih kasih dalam perlakuan kepada santri', sampleScore: 3 },
  { no: 22, instrument: 'terstruktur', aspect: 'Kesan', subAspect: 'Kenyamanan', pernyataan: 'Secara umum saya merasa nyaman tinggal di pesantren', sampleScore: 2 },
  { no: 23, instrument: 'terstruktur', aspect: 'Umum', subAspect: 'Kepuasan', pernyataan: 'Secara keseluruhan saya puas dengan layanan pesantren', sampleScore: 3 },

  // Set 3: Kuesioner Layanan Asrama, Makanan, Pengasuh, Kesehatan & Laundry (27 Butir)
  { no: 1, instrument: 'asrama_santriwati', aspect: 'Layanan Makanan', subAspect: 'Menu Makanan', pernyataan: 'Variasi menu makanan sehari-hari', sampleScore: 3 },
  { no: 2, instrument: 'asrama_santriwati', aspect: 'Layanan Makanan', subAspect: 'Menu Makanan', pernyataan: 'Kesesuaian menu dengan kebutuhan gizi santri', sampleScore: 2 },
  { no: 3, instrument: 'asrama_santriwati', aspect: 'Layanan Makanan', subAspect: 'Menu Makanan', pernyataan: 'Rasa makanan yang disajikan', sampleScore: 3 },
  { no: 4, instrument: 'asrama_santriwati', aspect: 'Layanan Makanan', subAspect: 'Menu Makanan', pernyataan: 'Porsi makanan yang diberikan', sampleScore: 3 },
  { no: 5, instrument: 'asrama_santriwati', aspect: 'Layanan Makanan', subAspect: 'Layanan Dapur', pernyataan: 'Ketepatan waktu penyajian makanan', sampleScore: 3 },
  { no: 6, instrument: 'asrama_santriwati', aspect: 'Layanan Makanan', subAspect: 'Layanan Dapur', pernyataan: 'Keramahan dan sikap ibu dapur dalam melayani', sampleScore: 3 },
  { no: 7, instrument: 'asrama_santriwati', aspect: 'Layanan Makanan', subAspect: 'Kebersihan', pernyataan: 'Kebersihan tempat makan dan peralatan', sampleScore: 2 },
  { no: 8, instrument: 'asrama_santriwati', aspect: 'Layanan Makanan', subAspect: 'Kesehatan', pernyataan: 'Keamanan makanan (tidak basi, higienis)', sampleScore: 2 },
  { no: 9, instrument: 'asrama_santriwati', aspect: 'Layanan Pengasuh Asrama', subAspect: 'Kehadiran Pengasuh', pernyataan: 'Ketersediaan pengasuh di asrama pada jam penting (malam/pagi)', sampleScore: 3 },
  { no: 10, instrument: 'asrama_santriwati', aspect: 'Layanan Pengasuh Asrama', subAspect: 'Perhatian & Kepedulian', pernyataan: 'Kepedulian pengasuh terhadap kondisi santri wati (fisik & psikologis)', sampleScore: 3 },
  { no: 11, instrument: 'asrama_santriwati', aspect: 'Layanan Pengasuh Asrama', subAspect: 'Bimbingan Harian', pernyataan: 'Kualitas bimbingan adab, ibadah, dan kedisiplinan', sampleScore: 3 },
  { no: 12, instrument: 'asrama_santriwati', aspect: 'Layanan Pengasuh Asrama', subAspect: 'Interaksi', pernyataan: 'Kedekatan & keterbukaan pengasuh saat santri butuh curhat/pendampingan', sampleScore: 3 },
  { no: 13, instrument: 'asrama_santriwati', aspect: 'Layanan Pengasuh Asrama', subAspect: 'Kedisiplinan', pernyataan: 'Keadilan pengasuh dalam menegakkan aturan dan memberikan sanksi', sampleScore: 3 },
  { no: 14, instrument: 'asrama_santriwati', aspect: 'Layanan Pengasuh Asrama', subAspect: 'Respon', pernyataan: 'Kecepatan pengasuh merespon masalah di asrama', sampleScore: 2 },
  { no: 15, instrument: 'asrama_santriwati', aspect: 'Layanan Pengasuh Asrama', subAspect: 'Teladan', pernyataan: 'Pengasuh memberi contoh akhlak & ibadah yang baik', sampleScore: 3 },
  { no: 16, instrument: 'asrama_santriwati', aspect: 'Layanan Pengasuh Asrama', subAspect: 'Hubungan Sosial', pernyataan: 'Kemampuan pengasuh menjaga suasana asrama tetap kondusif, damai, dan tidak gaduh', sampleScore: 3 },
  { no: 17, instrument: 'asrama_santriwati', aspect: 'Layanan Kesehatan', subAspect: 'UKP', pernyataan: 'Ketersediaan ruang kesehatan/UKS', sampleScore: 3 },
  { no: 18, instrument: 'asrama_santriwati', aspect: 'Layanan Kesehatan', subAspect: 'UKP', pernyataan: 'Ketersediaan obat-obatan dasar (pusing, flu, luka ringan)', sampleScore: 3 },
  { no: 19, instrument: 'asrama_santriwati', aspect: 'Layanan Kesehatan', subAspect: 'UKP', pernyataan: 'Kemudahan akses layanan kesehatan (jam buka, prosedur izin)', sampleScore: 3 },
  { no: 20, instrument: 'asrama_santriwati', aspect: 'Layanan Kesehatan', subAspect: 'Petugas Kesehatan', pernyataan: 'Respons & keramahan petugas kesehatan', sampleScore: 3 },
  { no: 21, instrument: 'asrama_santriwati', aspect: 'Layanan Kesehatan', subAspect: 'Penanganan Darurat', pernyataan: 'Kecepatan penanganan bila ada santri sakit atau darurat', sampleScore: 3 },
  { no: 22, instrument: 'asrama_santriwati', aspect: 'Layanan Kesehatan', subAspect: 'Rujukan', pernyataan: 'Kemudahan mendapatkan rujukan ke rumah sakit bila diperlukan', sampleScore: 4 },
  { no: 23, instrument: 'asrama_santriwati', aspect: 'Layanan Laundry', subAspect: 'Kualitas Cuci', pernyataan: 'Kebersihan hasil laundry (baju tidak bau, noda hilang)', sampleScore: 2 },
  { no: 24, instrument: 'asrama_santriwati', aspect: 'Layanan Laundry', subAspect: 'Ketepatan Waktu', pernyataan: 'Ketepatan jadwal pengembalian laundry', sampleScore: 1 },
  { no: 25, instrument: 'asrama_santriwati', aspect: 'Layanan Laundry', subAspect: 'Kerapihan', pernyataan: 'Kerapihan hasil setrika/lipat pakaian', sampleScore: 3 },
  { no: 26, instrument: 'asrama_santriwati', aspect: 'Layanan Laundry', subAspect: 'Keamanan Barang', pernyataan: 'Keamanan (tidak ada pakaian hilang/tertukar)', sampleScore: 2 },
  { no: 27, instrument: 'asrama_santriwati', aspect: 'Layanan Laundry', subAspect: 'Kemudahan Akses', pernyataan: 'Kemudahan prosedur pengumpulan & pengambilan laundry', sampleScore: 3 },
];

export const LAYANAN_INSTRUMENT_META: Record<
  LayananInstrumentKey,
  { label: string; badge: string; description: string }
> = {
  asrama_santriwati: {
    label: 'Layanan Makanan, Pengasuh, Kesehatan & Laundry (27 Butir)',
    badge: '27 Butir · 4 Aspek',
    description: 'Mencakup Layanan Makanan, Pengasuh Asrama, Kesehatan (UKP), dan Laundry.',
  },
  terstruktur: {
    label: 'Layanan Pesantren Terstruktur & Sub-Aspek (23 Butir)',
    badge: '23 Butir · 7 Aspek',
    description: 'Mencakup Pengajaran, Pengasuhan, Fasilitas, Program, Manajemen, Kesan & Umum.',
  },
  umum: {
    label: 'Layanan Pesantren Umum (20 Butir)',
    badge: '20 Butir · 5 Aspek',
    description: 'Mencakup Pengajaran, Pengasuhan, Fasilitas, Kegiatan Penunjang & Manajemen.',
  },
};

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\[.*?\]/g, ' ')
    .replace(/^\s*\d+[\.\)]\s*/, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchCatalogQuestion(header: string): {
  aspect: string;
  subAspect?: string;
  cleanLabel: string;
} {
  // Check bracketed Google Forms grid syntax like "Aspek Makanan [Rasa makanan yang disajikan]"
  const bracketMatch = header.match(/^([^\[]+)\[(.+?)\]\s*$/);
  const bracketPrefix = bracketMatch ? bracketMatch[1].trim() : '';
  const innerText = bracketMatch ? bracketMatch[2].trim() : header.trim();

  const normInner = normalizeText(innerText);
  const normFull = normalizeText(header);

  let best: LayananQuestionCatalogItem | null = null;
  let bestScore = 0;

  for (const q of LAYANAN_QUESTION_CATALOG) {
    const normQ = normalizeText(q.pernyataan);
    if (!normQ) continue;
    if (normInner === normQ || normFull === normQ) {
      best = q;
      bestScore = 100;
      break;
    }
    if (normInner.includes(normQ) || normQ.includes(normInner)) {
      const score = Math.min(normInner.length, normQ.length) / Math.max(normInner.length, normQ.length) * 90;
      if (score > bestScore) {
        best = q;
        bestScore = score;
      }
    } else {
      const qWords = new Set(normQ.split(' ').filter((w) => w.length >= 3));
      const hWords = normInner.split(' ').filter((w) => w.length >= 3);
      if (qWords.size > 0 && hWords.length > 0) {
        let overlap = 0;
        for (const w of hWords) {
          if (qWords.has(w)) overlap++;
        }
        const jaccard = (overlap / Math.max(qWords.size, hWords.length)) * 80;
        if (jaccard > bestScore && jaccard >= 45) {
          best = q;
          bestScore = jaccard;
        }
      }
    }
  }

  if (best && bestScore >= 45) {
    return {
      aspect: best.aspect,
      subAspect: best.subAspect,
      cleanLabel: innerText.replace(/^\d+[\.\)]\s*/, ''),
    };
  }

  // Fallback keyword classification
  const lower = header.toLowerCase();
  let aspect = bracketPrefix || 'Aspek Layanan';
  if (!bracketPrefix) {
    if (/makan|dapur|menu|gizi|porsi|tempat makan/.test(lower)) aspect = 'Layanan Makanan';
    else if (/laundry|cuci|setrika|pakaian/.test(lower)) aspect = 'Layanan Laundry';
    else if (/kesehatan|uks|ukp|obat|sakit|darurat|rujukan/.test(lower)) aspect = 'Layanan Kesehatan';
    else if (/pengasuh|asrama|ibadah|adab|curhat|teladan/.test(lower)) aspect = 'Layanan Pengasuh Asrama';
    else if (/guru|materi|pelajaran|ajar|ujian|evaluasi/.test(lower)) aspect = 'Pengajaran';
    else if (/kamar|air bersih|toilet|fasilitas|sarana|masjid|musholla|perpustakaan|kelas/.test(lower)) aspect = 'Fasilitas';
    else if (/bahasa|tahfizh|ekstra|bonding|program/.test(lower)) aspect = 'Kegiatan Penunjang & Program';
    else if (/informasi|keluhan|respon|aturan|sanksi|manajemen|komunikasi/.test(lower)) aspect = 'Manajemen Pesantren';
  }

  return {
    aspect,
    cleanLabel: innerText.replace(/^\d+[\.\)]\s*/, ''),
  };
}

export function buildAspectSummaries(items: LayananSurveyItemStat[]): LayananAspectSummary[] {
  const map = new Map<
    string,
    {
      itemCount: number;
      sumAvg: number;
      counts: { 1: number; 2: number; 3: number; 4: number };
    }
  >();

  for (const item of items) {
    const existing = map.get(item.aspect) || {
      itemCount: 0,
      sumAvg: 0,
      counts: { 1: 0, 2: 0, 3: 0, 4: 0 },
    };
    existing.itemCount += 1;
    existing.sumAvg += item.avgScore;
    existing.counts[1] += item.counts[1];
    existing.counts[2] += item.counts[2];
    existing.counts[3] += item.counts[3];
    existing.counts[4] += item.counts[4];
    map.set(item.aspect, existing);
  }

  return Array.from(map.entries()).map(([aspect, agg]) => {
    const avgScore = agg.itemCount > 0 ? Number((agg.sumAvg / agg.itemCount).toFixed(2)) : 0;
    const indexPercent = Number(((avgScore / 4) * 100).toFixed(1));
    return {
      aspect,
      itemCount: agg.itemCount,
      avgScore,
      indexPercent,
      predikat: getLayananPredikat(avgScore),
      counts: agg.counts,
    };
  });
}

export function buildSampleRecapFromCatalog(
  instrument: LayananInstrumentKey
): LayananSurveyRecapResult {
  const filtered = LAYANAN_QUESTION_CATALOG.filter((q) => q.instrument === instrument);
  const items: LayananSurveyItemStat[] = filtered.map((q) => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    if (q.sampleScore === 1 || q.sampleScore === 2 || q.sampleScore === 3 || q.sampleScore === 4) {
      counts[q.sampleScore] = 1;
    }
    const avgScore = Number(q.sampleScore.toFixed(2));
    return {
      index: q.no,
      columnKey: q.pernyataan,
      aspect: q.aspect,
      subAspect: q.subAspect,
      pernyataan: q.pernyataan,
      totalValid: 1,
      avgScore,
      indexPercent: Number(((avgScore / 4) * 100).toFixed(1)),
      counts,
      predikat: getLayananPredikat(avgScore),
    };
  });

  const aspects = buildAspectSummaries(items);
  const overallAvg =
    items.length > 0
      ? Number((items.reduce((acc, it) => acc + it.avgScore, 0) / items.length).toFixed(2))
      : 0;
  const overallPercent = Number(((overallAvg / 4) * 100).toFixed(1));

  return {
    sheetName: 'Jawaban Formulir 2 (Contoh Referensi PDF)',
    totalResponden: 1,
    overallAvg,
    overallPercent,
    overallPredikat: getLayananPredikat(overallAvg),
    aspects,
    items,
    feedback: [],
    rawKeyPreview: items.slice(0, 8).map((it) => it.pernyataan),
    isDemoSample: true,
  };
}
