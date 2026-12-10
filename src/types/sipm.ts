export type FormCode =
  | 'AIS-FRM-QLA.04.01'
  | 'AIS-FRM-QLA.04.02'
  | 'AIS-FRM-QLA.04.03'
  | 'AIS-FRM-QLA.04.04'
  | 'AIS-FRM-QLA.04.05'
  | 'AIS-FRM-QLA.04.06'
  | 'AIS-FRM-QLA.04.07'
  | 'AIS-FRM-QLA.04.08'
  | 'AIS-FRM-QLA.04.09'
  | 'AIS-FRM-QLA.04.10'
  | 'AIS-FRM-QLA.04.11'
  | 'AIS-FRM-QLA.04.12'
  | 'AIS-FRM-QLA.04.13'
  | 'AIS-FRM-QLA.04.14'
  | 'AIS-FRM-QLA.04.15'
  | 'AIS-FRM-QLA.04.16';

export type NavView = 'dashboard' | 'archive' | 'settings' | FormCode;

export type FormCategory =
  | 'Akademik & Potensi Santri'
  | 'Supervisi & Pemantauan'
  | 'Penilaian Akhir Tahun'
  | 'Persepsi Pelanggan & Kuadran IPA';

export interface FormCatalogItem {
  code: FormCode;
  shortTitle: string;
  fullTitle: string;
  revisi: string;
  tanggalTerbit: string;
  halaman: string;
  category: FormCategory;
  description: string;
}

export interface MetaField {
  label: string;
  value: string;
}

export interface DocTableSection {
  type: 'table';
  title?: string;
  headers: string[];
  rows: string[][];
  colAligns?: ('left' | 'center' | 'right')[];
  footerRow?: string[];
}

export interface DocTextSection {
  type: 'text';
  title: string;
  content: string;
}

export type DocSection = DocTableSection | DocTextSection;

export interface DocSignature {
  roleLabel: string; // e.g., "Disiapkan oleh," / "Mengetahui,"
  position: string;  // e.g., "Kepala Sekolah"
  name: string;      // printed name or placeholder line
  dateLocation?: string; // e.g., "Bogor, 10 Desember 2026"
}

export interface DocExportPayload {
  action: 'exportToGoogleDoc';
  formCode: FormCode;
  formTitle: string;
  revisi: string;
  tanggalTerbit: string;
  halaman: string;
  metaFields: MetaField[];
  sections: DocSection[];
  summaryLines: string[];
  signatures: DocSignature[];
  fileNameSuffix: string;
  periode: string;
  ringkasan: string;
}

export interface SaveFormPayload {
  action: 'saveForm';
  formCode: FormCode;
  formTitle: string;
  periode: string;
  ringkasan: string;
  data: unknown;
}

export interface ArchiveRecord {
  id: string;
  timestamp: string;
  formCode: FormCode;
  formTitle: string;
  periode: string;
  ringkasan: string;
  docUrl?: string;
  docName?: string;
  source: 'cloud' | 'local';
}

export type RespondentRelation =
  | 'Wali Santri'
  | 'Santri/Wati'
  | 'Tenaga Pendidik'
  | 'Lainnya';

export interface SurveyResponse {
  id: string;
  timestamp: string;
  nama: string;
  hubungan: RespondentRelation;
  /** 16 items: 1-5 importance */
  kepentingan: number[];
  /** 16 items: 1-5 satisfaction */
  kepuasan: number[];
  kritikSaran: string;
}

export type IPAQuadrant = 'I' | 'II' | 'III' | 'IV';

export interface IPAStatementResult {
  no: number;
  dimensi: string;
  pernyataan: string;
  avgKepuasan: number;    // X axis
  avgKepentingan: number; // Y axis
  gap: number;            // X - Y
  kuadran: IPAQuadrant;
  kuadranLabel: string;
}

export interface IPAAnalysisSummary {
  totalResponden: number;
  grandMeanX: number;
  grandMeanY: number;
  items: IPAStatementResult[];
  quadrantCounts: Record<IPAQuadrant, number>;
  byQuadrant: Record<IPAQuadrant, IPAStatementResult[]>;
}

export type SurveySyncStatus = 'demo' | 'loading' | 'success' | 'empty' | 'error';

export interface SurveyFeedbackEntry {
  id: string;
  nama: string;
  hubungan: RespondentRelation;
  kritikSaran: string;
  timestamp?: string;
}

export interface LiveSurveyFetchResult {
  responses: SurveyResponse[];
  precomputedAnalysis: IPAAnalysisSummary | null;
  precomputedFeedback: SurveyFeedbackEntry[];
  hubunganCount?: Record<string, number>;
  rawKeyPreview: string[];
  rawJsonSnippet: string;
  detectedFormat: 'raw-rows' | 'precomputed-summary' | 'empty';
}

export interface AppSettings {
  gasUrl: string;
  totalSantriAktif: number;
  logoUrl: string;
  tahunPelajaranDefault: string;
  namaUnitDefault: string;
}
