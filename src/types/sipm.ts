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

export type NavView = 'dashboard' | 'layanan-survey' | 'archive' | 'settings' | FormCode;
export type UserVisibleView = Exclude<NavView, 'settings'>;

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

export interface DocHeaderCell {
  label: string;
  colSpan?: number;
  rowSpan?: number;
}

export interface DocTableCell {
  text: string;
  colSpan?: number;
  rowSpan?: number;
  align?: 'left' | 'center' | 'right';
  bold?: boolean;
  shaded?: boolean;
}

export interface DocTableSection {
  type: 'table';
  title?: string;
  headers: string[];
  headerRows?: DocHeaderCell[][];
  rows: string[][];
  styledRows?: (string | DocTableCell)[][];
  colAligns?: ('left' | 'center' | 'right')[];
  footerRow?: string[];
  compact?: boolean;
}

export interface DocTextSection {
  type: 'text';
  title: string;
  content: string;
  plain?: boolean;
}

export interface DocFormulaSection {
  type: 'formula';
  lines?: string[];
  tableTitle?: string;
  tableRows?: string[][];
  tableCols?: number;
  threeColBox?: {
    left: string;
    center: string;
    rightTitle: string;
    rightLines: string[];
  };
  footnote?: string;
}

export type DocSection = DocTableSection | DocTextSection | DocFormulaSection;

export interface DocSignature {
  roleLabel: string; // e.g., "Disiapkan oleh," / "Mengetahui," or ""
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
  metaLayout?: 'colon' | 'boxed-2col' | 'boxed-1col' | 'inline-checklist';
  introBlock?: {
    title?: string;
    lines: string[];
  };
  sections: DocSection[];
  summaryLines: string[];
  signatures: DocSignature[];
  signatureStyle?: 'open' | 'boxed' | 'right-only';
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
  userAllowedViews?: UserVisibleView[];
}

export type UserRole = 'admin' | 'user';

export interface AdminRoleRecord {
  uid: string;
  label: string;
  addedByUid: string;
  createdAt?: string;
}

export type LayananInstrumentKey = 'umum' | 'terstruktur' | 'asrama_santriwati';

export interface LayananQuestionCatalogItem {
  no: number;
  instrument: LayananInstrumentKey;
  aspect: string;
  subAspect?: string;
  pernyataan: string;
  sampleScore: number;
}

export interface LayananSurveyItemStat {
  index: number;
  columnKey: string;
  aspect: string;
  subAspect?: string;
  pernyataan: string;
  totalValid: number;
  avgScore: number;
  indexPercent: number;
  counts: { 1: number; 2: number; 3: number; 4: number };
  predikat: string;
}

export interface LayananAspectSummary {
  aspect: string;
  itemCount: number;
  avgScore: number;
  indexPercent: number;
  predikat: string;
  counts: { 1: number; 2: number; 3: number; 4: number };
}

export interface LayananSurveyFeedback {
  id: string;
  timestamp?: string;
  responden: string;
  unit?: string;
  catatan: string;
}

export interface LayananSurveyRecapResult {
  sheetName: string;
  totalResponden: number;
  overallAvg: number;
  overallPercent: number;
  overallPredikat: string;
  aspects: LayananAspectSummary[];
  items: LayananSurveyItemStat[];
  feedback: LayananSurveyFeedback[];
  rawKeyPreview: string[];
  isDemoSample?: boolean;
}

