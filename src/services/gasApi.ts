import {
  DEFAULT_LOGO_URL,
  DEFAULT_USER_ALLOWED_VIEWS,
  sanitizeUserAllowedViews,
  SURVEY_STATEMENTS,
} from '../config/formsCatalog';
import {
  buildAspectSummaries,
  getLayananPredikat,
  matchCatalogQuestion,
} from '../config/layananSurveyCatalog';
import {
  AppSettings,
  ArchiveRecord,
  DocExportPayload,
  IPAAnalysisSummary,
  IPAQuadrant,
  IPAStatementResult,
  LayananSurveyFeedback,
  LayananSurveyItemStat,
  LayananSurveyRecapResult,
  LiveSurveyFetchResult,
  RespondentRelation,
  SaveFormPayload,
  SurveyFeedbackEntry,
  SurveyResponse,
} from '../types/sipm';

const SETTINGS_KEY = 'sipm_qa_settings_v1';
const LOCAL_ARCHIVE_KEY = 'sipm_qa_local_archive_v1';
const LOCAL_SURVEY_KEY = 'sipm_qa_local_survey_v1';

const ENV_DEFAULT_GAS_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_GAS_URL
    ? String(import.meta.env.VITE_GAS_URL).trim()
    : '';

export const DEFAULT_SETTINGS: AppSettings = {
  gasUrl: ENV_DEFAULT_GAS_URL,
  totalSantriAktif: 450,
  logoUrl: DEFAULT_LOGO_URL,
  tahunPelajaranDefault: '2026/2027',
  namaUnitDefault: 'Pesantren Islam Internasional Al-Andalus',
  userAllowedViews: DEFAULT_USER_ALLOWED_VIEWS,
};

export function isAllowedGasUrl(raw: string): boolean {
  const clean = raw.trim();
  if (!clean || clean.length > 500) return false;
  try {
    const parsed = new URL(clean);
    if (parsed.protocol !== 'https:') return false;
    return (
      parsed.hostname === 'script.google.com' ||
      parsed.hostname === 'script.googleusercontent.com'
    );
  } catch {
    return false;
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      gasUrl: parsed.gasUrl?.trim() || DEFAULT_SETTINGS.gasUrl,
      logoUrl: parsed.logoUrl?.trim() || DEFAULT_LOGO_URL,
      totalSantriAktif:
        Number(parsed.totalSantriAktif) > 0
          ? Number(parsed.totalSantriAktif)
          : DEFAULT_SETTINGS.totalSantriAktif,
      userAllowedViews: sanitizeUserAllowedViews(parsed.userAllowedViews),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function fetchServerSettings(
  authToken: string
): Promise<(Partial<AppSettings> & { updatedAt?: string }) | null> {
  try {
    const res = await fetch('/api/settings', {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return null;
    }
    const json = (await res.json()) as {
      status?: string;
      data?: Partial<AppSettings> & { updatedAt?: string };
    };
    if (json.status === 'success' && json.data) {
      return json.data;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveServerSettings(
  authToken: string,
  settings: AppSettings
): Promise<{ serverSynced: boolean; message?: string }> {
  try {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(settings),
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { serverSynced: false };
    }
    const json = (await res.json()) as { status?: string; message?: string };
    if (!res.ok || json.status !== 'success') {
      return {
        serverSynced: false,
        message: json.message || 'Gagal menyinkronkan pengaturan ke server.',
      };
    }
    return { serverSynced: true };
  } catch {
    return { serverSynced: false };
  }
}

export function loadLocalArchive(): ArchiveRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendLocalArchive(
  record: Omit<ArchiveRecord, 'id' | 'timestamp'>
): ArchiveRecord {
  const newRecord: ArchiveRecord = {
    ...record,
    id: `loc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  const existing = loadLocalArchive();
  const updated = [newRecord, ...existing].slice(0, 200);
  localStorage.setItem(LOCAL_ARCHIVE_KEY, JSON.stringify(updated));
  return newRecord;
}

export function deleteLocalArchiveItem(id: string): ArchiveRecord[] {
  const updated = loadLocalArchive().filter((r) => r.id !== id);
  localStorage.setItem(LOCAL_ARCHIVE_KEY, JSON.stringify(updated));
  return updated;
}

export function loadLocalSurveyResponses(): SurveyResponse[] {
  try {
    const raw = localStorage.getItem(LOCAL_SURVEY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function appendLocalSurveyResponse(
  resp: Omit<SurveyResponse, 'id' | 'timestamp'>
): SurveyResponse {
  const created: SurveyResponse = {
    ...resp,
    id: `srv-${Date.now()}`,
    timestamp: new Date().toISOString(),
  };
  const existing = loadLocalSurveyResponses();
  localStorage.setItem(LOCAL_SURVEY_KEY, JSON.stringify([created, ...existing]));
  return created;
}

// === CORS-FREE GOOGLE APPS SCRIPT CLIENT ===
// Always uses Content-Type: text/plain;charset=utf-8 for POST to avoid browser CORS preflight errors.

export interface GasResult<T = unknown> {
  status: 'success' | 'error';
  message?: string;
  data?: T;
}

export async function postToGas<T = unknown>(
  gasUrl: string,
  payload: Record<string, unknown>
): Promise<GasResult<T>> {
  const cleanUrl = gasUrl.trim();
  if (!cleanUrl) {
    throw new Error('URL Google Apps Script belum diatur di menu Pengaturan Backend.');
  }

  const response = await fetch(cleanUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: Gagal menghubungi server Google Apps Script.`);
  }

  const text = await response.text();
  try {
    const json = JSON.parse(text) as GasResult<T>;
    if (json.status === 'error') {
      throw new Error(json.message || 'Server Google Apps Script mengembalikan error.');
    }
    return json;
  } catch (err) {
    if (err instanceof Error && err.message.includes('Google Apps Script')) {
      throw err;
    }
    throw new Error(
      'Respons server bukan JSON yang valid. Pastikan Web App GAS di-deploy dengan akses "Anyone".'
    );
  }
}

export async function saveFormToBackend(
  gasUrl: string,
  payload: SaveFormPayload
): Promise<{ savedToCloud: boolean; archiveRecord: ArchiveRecord }> {
  const cleanUrl = gasUrl.trim();
  if (cleanUrl) {
    await postToGas(cleanUrl, {
      ...(payload as unknown as Record<string, unknown>),
      subjek: payload.periode || payload.ringkasan || '',
    });
    const record = appendLocalArchive({
      formCode: payload.formCode,
      formTitle: payload.formTitle,
      periode: payload.periode,
      ringkasan: payload.ringkasan,
      source: 'cloud',
    });
    return { savedToCloud: true, archiveRecord: record };
  }

  const record = appendLocalArchive({
    formCode: payload.formCode,
    formTitle: payload.formTitle,
    periode: payload.periode,
    ringkasan: payload.ringkasan,
    source: 'local',
  });
  return { savedToCloud: false, archiveRecord: record };
}

export async function exportFormToGoogleDoc(
  gasUrl: string,
  payload: DocExportPayload
): Promise<{ docUrl: string; docName: string; archiveRecord: ArchiveRecord }> {
  // Format payload to match the SIPM-QA GAS Code.gs generateOfficialGoogleDoc(payload) schema
  const gasDocPayload: Record<string, unknown> = {
    action: 'exportToGoogleDoc',
    formCode: payload.formCode,
    formTitle: payload.formTitle,
    revisi: payload.revisi,
    tanggalTerbit: payload.tanggalTerbit,
    halaman: payload.halaman,
    metaFields: payload.metaFields.map((m) => [m.label, m.value]),
    sections: payload.sections.map((sec) => {
      if (sec.type === 'table') {
        const rows = sec.footerRow ? [...sec.rows, sec.footerRow] : sec.rows;
        return {
          heading: sec.title || '',
          headers: sec.headers,
          rows,
        };
      }
      if (sec.type === 'formula') {
        const lines: string[] = [];
        if (sec.lines) lines.push(...sec.lines);
        if (sec.threeColBox) {
          lines.push(sec.threeColBox.left, sec.threeColBox.center, sec.threeColBox.rightTitle, ...sec.threeColBox.rightLines);
        }
        if (sec.tableTitle) lines.push(sec.tableTitle);
        if (sec.tableRows) {
          lines.push(...sec.tableRows.map((r) => r.join(' | ')));
        }
        if (sec.footnote) lines.push(sec.footnote);
        return {
          heading: sec.tableTitle || 'Keterangan & Rumus Penilaian',
          notes: lines.join('\n'),
        };
      }
      return {
        heading: sec.title || '',
        notes: sec.content,
      };
    }),
    summaryLines: payload.summaryLines,
    signatures: payload.signatures.map((s) => ({
      peran: s.dateLocation ? `${s.dateLocation}\n${s.roleLabel}` : s.roleLabel,
      nama: s.name,
      jabatan: s.position,
    })),
    fileNameSuffix: payload.fileNameSuffix,
    periode: payload.periode,
    ringkasan: payload.ringkasan,
    rawData: {
      metaFields: payload.metaFields,
      sections: payload.sections,
      summaryLines: payload.summaryLines,
    },
  };

  const res = await postToGas<{ docUrl: string; docName: string }>(gasUrl, gasDocPayload);

  const docUrl = res.data?.docUrl || '';
  const docName = res.data?.docName || `${payload.formCode}_${payload.fileNameSuffix}`;

  if (!docUrl) {
    throw new Error('Google Apps Script tidak mengembalikan tautan docUrl.');
  }

  const archiveRecord = appendLocalArchive({
    formCode: payload.formCode,
    formTitle: payload.formTitle,
    periode: payload.periode,
    ringkasan: payload.ringkasan,
    docUrl,
    docName,
    source: 'cloud',
  });

  return { docUrl, docName, archiveRecord };
}

async function fetchGasJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    method: 'GET',
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: Gagal menghubungi endpoint Google Apps Script.`);
  }
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      'Respons GET bukan JSON valid (kemungkinan halaman login Google). Pastikan deployment GAS diatur ke "Execute as: Me" dan "Who has access: Anyone".'
    );
  }
}

export async function fetchLiveSubmissions(gasUrl: string): Promise<ArchiveRecord[]> {
  const cleanUrl = gasUrl.trim();
  if (!cleanUrl) return [];

  const sep = cleanUrl.includes('?') ? '&' : '?';
  const json = (await fetchGasJson(`${cleanUrl}${sep}action=getSubmissions&_t=${Date.now()}`)) as Record<
    string,
    unknown
  >;

  if (json && json.status === 'error') {
    throw new Error(String(json.message || 'Endpoint getSubmissions mengembalikan error.'));
  }

  const dataObj = (json?.data && typeof json.data === 'object' ? json.data : null) as Record<
    string,
    unknown
  > | null;

  const rows: unknown[] = Array.isArray(json)
    ? json
    : Array.isArray(json?.data)
      ? json.data
      : Array.isArray(dataObj?.submissions)
        ? dataObj.submissions
        : Array.isArray(dataObj?.rows)
          ? dataObj.rows
          : Array.isArray(json?.submissions)
            ? json.submissions
            : [];

  return rows.map((row: unknown, idx: number) => {
    const r = row as Record<string, unknown>;
    return {
      id: String(r.id || `cloud-${idx}-${r.timestamp || Date.now()}`),
      timestamp: String(r.timestamp || r.tanggal || r.Timestamp || new Date().toISOString()),
      formCode: String(
        r.formCode || r.kodeForm || r.kode || 'AIS-FRM-QLA.04.01'
      ) as ArchiveRecord['formCode'],
      formTitle: String(r.formTitle || r.namaForm || r.judul || 'Dokumen Mutu'),
      periode: String(r.periode || r.Periode || '-'),
      ringkasan: String(r.ringkasan || r.summary || r.Ringkasan || r.subjek || '-'),
      docUrl: r.docUrl ? String(r.docUrl) : undefined,
      docName: r.docName ? String(r.docName) : undefined,
      source: 'cloud' as const,
    };
  });
}

function normalizeRelation(raw: unknown): RespondentRelation {
  const str = String(raw || '').toLowerCase();
  if (str.includes('wali')) return 'Wali Santri';
  if (str.includes('santri')) return 'Santri/Wati';
  if (str.includes('pendidik') || str.includes('guru') || str.includes('ustad')) {
    return 'Tenaga Pendidik';
  }
  return 'Lainnya';
}

function parseScore1to5(raw: unknown): number | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') {
    return Number.isFinite(raw) && raw > 0 ? Math.min(5, Math.max(1, raw)) : null;
  }
  const str = String(raw).trim().replace(',', '.');
  const match = str.match(/^\d+(?:\.\d+)?/);
  if (!match) return null;
  const num = Number(match[0]);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.min(5, Math.max(1, num));
}

function convert2DMatrixToObjects(matrix: unknown[]): Record<string, unknown>[] {
  if (matrix.length < 2 || !Array.isArray(matrix[0])) return [];
  const headers = (matrix[0] as unknown[]).map((h, i) => String(h ?? `col_${i}`).trim());
  const out: Record<string, unknown>[] = [];
  for (let r = 1; r < matrix.length; r++) {
    const row = matrix[r];
    if (!Array.isArray(row)) continue;
    const obj: Record<string, unknown> = {};
    let hasNonEmpty = false;
    headers.forEach((h, cIdx) => {
      const val = row[cIdx];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        hasNonEmpty = true;
      }
      // Avoid overwriting duplicate header names from Google Forms!
      const uniqueKey = obj[h] === undefined ? h : `${h}__col${cIdx}`;
      obj[uniqueKey] = val;
    });
    if (hasNonEmpty) out.push(obj);
  }
  return out;
}

function parseMaybeArray(raw: unknown): unknown[] | null {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  return null;
}

function extractRatingArraysFromRow(r: Record<string, unknown>): {
  kepentingan: number[];
  kepuasan: number[];
} {
  const impArr: number[] = [];
  const satArr: number[] = [];

  // 1. Direct arrays (or stringified JSON arrays): r.kepentingan / r.importance & r.kepuasan / r.satisfaction
  const rawImpList =
    parseMaybeArray(r.kepentingan) ?? parseMaybeArray(r.importance) ?? parseMaybeArray(r.imp);
  const rawSatList =
    parseMaybeArray(r.kepuasan) ?? parseMaybeArray(r.satisfaction) ?? parseMaybeArray(r.sat);

  if (rawImpList && rawImpList.length > 0 && rawSatList && rawSatList.length > 0) {
    for (let i = 0; i < 16; i++) {
      impArr.push(parseScore1to5(rawImpList[i]) ?? 3);
      satArr.push(parseScore1to5(rawSatList[i]) ?? 3);
    }
    return { kepentingan: impArr, kepuasan: satArr };
  }

  // 2. Indexed keys: imp_1..16, kepentingan_1..16, K1..16, Y1..16, etc.
  const keys = Object.keys(r);
  let matchedIndexed = 0;

  for (let i = 1; i <= 16; i++) {
    const impVal =
      r[`imp_${i}`] ??
      r[`imp${i}`] ??
      r[`kepentingan_${i}`] ??
      r[`kepentingan${i}`] ??
      r[`K${i}`] ??
      r[`k${i}`] ??
      r[`Y${i}`] ??
      r[`y${i}`];
    const satVal =
      r[`sat_${i}`] ??
      r[`sat${i}`] ??
      r[`kepuasan_${i}`] ??
      r[`kepuasan${i}`] ??
      r[`P${i}`] ??
      r[`p${i}`] ??
      r[`X${i}`] ??
      r[`x${i}`];

    const parsedImp = parseScore1to5(impVal);
    const parsedSat = parseScore1to5(satVal);

    if (parsedImp !== null || parsedSat !== null) {
      matchedIndexed++;
      impArr.push(parsedImp ?? 3);
      satArr.push(parsedSat ?? 3);
    }
  }

  if (matchedIndexed >= 8 && impArr.length === 16) {
    return { kepentingan: impArr, kepuasan: satArr };
  }

  // 3. Google Form header matching: match columns containing "Kepentingan" vs "Kepuasan"/"Kinerja"/"Kenyataan"
  const nonMetaKeys = keys.filter(
    (k) =>
      !/^(timestamp|waktu|tanggal|nama|hubungan|kategori|kritik|saran|masukan|email|id|no_?responden)/i.test(
        k.trim()
      )
  );

  let impHeaderKeys = nonMetaKeys.filter((k) => /kepentingan|harapan|penting|importance/i.test(k));
  let satHeaderKeys = nonMetaKeys.filter((k) =>
    /kepuasan|kinerja|puas|kenyataan|aktual|realisasi|satisfaction|performance/i.test(k)
  );

  // If one side matched >= 8 headers and the other matched 0, match remaining 1-5 numeric columns
  if (impHeaderKeys.length >= 8 && satHeaderKeys.length === 0) {
    const impSet = new Set(impHeaderKeys);
    satHeaderKeys = nonMetaKeys.filter((k) => !impSet.has(k) && parseScore1to5(r[k]) !== null);
  } else if (satHeaderKeys.length >= 8 && impHeaderKeys.length === 0) {
    const satSet = new Set(satHeaderKeys);
    impHeaderKeys = nonMetaKeys.filter((k) => !satSet.has(k) && parseScore1to5(r[k]) !== null);
  }

  if (impHeaderKeys.length > 0 || satHeaderKeys.length > 0) {
    const outImp: number[] = [];
    const outSat: number[] = [];
    for (let i = 0; i < 16; i++) {
      const ik = impHeaderKeys[i];
      const sk = satHeaderKeys[i];
      outImp.push(ik !== undefined ? (parseScore1to5(r[ik]) ?? 3) : 3);
      outSat.push(sk !== undefined ? (parseScore1to5(r[sk]) ?? 3) : 3);
    }
    return { kepentingan: outImp, kepuasan: outSat };
  }

  // 4. Interleaved numeric rating columns fallback
  const numericRatingKeys = nonMetaKeys.filter((k) => parseScore1to5(r[k]) !== null);
  if (numericRatingKeys.length >= 16) {
    const outImp: number[] = [];
    const outSat: number[] = [];
    const isPaired = numericRatingKeys.length >= 32;
    for (let i = 0; i < 16; i++) {
      if (isPaired) {
        outImp.push(parseScore1to5(r[numericRatingKeys[i * 2]]) ?? 3);
        outSat.push(parseScore1to5(r[numericRatingKeys[i * 2 + 1]]) ?? 3);
      } else {
        const val = parseScore1to5(r[numericRatingKeys[i]]) ?? 3;
        outImp.push(val);
        outSat.push(val);
      }
    }
    return { kepentingan: outImp, kepuasan: outSat };
  }

  return {
    kepentingan: Array(16).fill(3),
    kepuasan: Array(16).fill(3),
  };
}

function extractFeedbackText(r: Record<string, unknown>): string {
  const direct =
    r.kritikSaran ??
    r.kritik_saran ??
    r.kritikDanSaran ??
    r.saran ??
    r.masukan ??
    r.feedback ??
    r.komentar ??
    r['Kritik & Saran'] ??
    r['Kritik dan Saran'];
  if (direct !== undefined && direct !== null && String(direct).trim() !== '') {
    return String(direct).trim();
  }
  for (const key of Object.keys(r)) {
    if (/kritik|saran|masukan|komentar|usulan/i.test(key)) {
      const val = String(r[key] ?? '').trim();
      if (val) return val;
    }
  }
  return '';
}

function buildPrecomputedAnalysis(
  rawItems: unknown[],
  totalRespondenInput: number,
  explicitGrandMeanX?: number,
  explicitGrandMeanY?: number
): IPAAnalysisSummary | null {
  if (rawItems.length === 0) return null;

  let nonZeroCount = 0;

  const parsedItems = SURVEY_STATEMENTS.map((stmt, idx) => {
    const matched =
      (rawItems.find((it) => {
        const obj = it as Record<string, unknown>;
        return Number(obj.no ?? obj.nomor ?? obj.id ?? obj.item) === stmt.no;
      }) as Record<string, unknown> | undefined) ??
      (rawItems[idx] as Record<string, unknown> | undefined);

    if (!matched) return null;

    const xRaw =
      matched.meanSat ??
      matched.avgKepuasan ??
      matched.avg_kepuasan ??
      matched.rataKepuasan ??
      matched.rata_kepuasan ??
      matched.meanKepuasan ??
      matched.nilaiKepuasan ??
      matched.kepuasan ??
      matched.kinerja ??
      matched.avgSat ??
      matched.avg_sat ??
      matched.sat ??
      matched.satisfaction ??
      matched.avgX ??
      matched.avg_x ??
      matched.x ??
      matched.X ??
      matched.meanX ??
      matched.skorKepuasan;
    const yRaw =
      matched.meanImp ??
      matched.avgKepentingan ??
      matched.avg_kepentingan ??
      matched.rataKepentingan ??
      matched.rata_kepentingan ??
      matched.meanKepentingan ??
      matched.nilaiKepentingan ??
      matched.kepentingan ??
      matched.harapan ??
      matched.avgImp ??
      matched.avg_imp ??
      matched.imp ??
      matched.importance ??
      matched.avgY ??
      matched.avg_y ??
      matched.y ??
      matched.Y ??
      matched.meanY ??
      matched.skorKepentingan;

    if (xRaw === undefined && yRaw === undefined) {
      return null;
    }

    const avgKepuasan = Number(Number(xRaw ?? 0).toFixed(2));
    const avgKepentingan = Number(Number(yRaw ?? 0).toFixed(2));

    if (!Number.isFinite(avgKepuasan) || !Number.isFinite(avgKepentingan)) {
      return null;
    }

    if (avgKepuasan > 0 || avgKepentingan > 0) {
      nonZeroCount++;
    }

    return {
      no: stmt.no,
      dimensi: String(matched.dimensi || stmt.dimensi),
      pernyataan: String(matched.pernyataan || matched.teks || matched.pertanyaan || stmt.pernyataan),
      avgKepuasan,
      avgKepentingan,
      gap: Number((avgKepuasan - avgKepentingan).toFixed(2)),
    };
  });

  if (parsedItems.some((it) => it === null) || (totalRespondenInput <= 0 && nonZeroCount === 0)) {
    return null;
  }

  const validItems = parsedItems as NonNullable<(typeof parsedItems)[number]>[];
  const grandMeanX =
    explicitGrandMeanX && Number.isFinite(explicitGrandMeanX) && explicitGrandMeanX > 0
      ? Number(explicitGrandMeanX.toFixed(2))
      : Number(
          (validItems.reduce((acc, it) => acc + it.avgKepuasan, 0) / validItems.length).toFixed(2)
        );
  const grandMeanY =
    explicitGrandMeanY && Number.isFinite(explicitGrandMeanY) && explicitGrandMeanY > 0
      ? Number(explicitGrandMeanY.toFixed(2))
      : Number(
          (validItems.reduce((acc, it) => acc + it.avgKepentingan, 0) / validItems.length).toFixed(2)
        );

  const byQuadrant: Record<IPAQuadrant, IPAStatementResult[]> = {
    I: [],
    II: [],
    III: [],
    IV: [],
  };

  const items: IPAStatementResult[] = validItems.map((it) => {
    let kuadran: IPAQuadrant;
    if (it.avgKepuasan >= grandMeanX && it.avgKepentingan >= grandMeanY) {
      kuadran = 'I';
    } else if (it.avgKepuasan >= grandMeanX && it.avgKepentingan < grandMeanY) {
      kuadran = 'II';
    } else if (it.avgKepuasan < grandMeanX && it.avgKepentingan < grandMeanY) {
      kuadran = 'III';
    } else {
      kuadran = 'IV';
    }
    const result: IPAStatementResult = {
      ...it,
      kuadran,
      kuadranLabel: QUADRANT_META[kuadran].shortLabel,
    };
    byQuadrant[kuadran].push(result);
    return result;
  });

  return {
    totalResponden: totalRespondenInput,
    grandMeanX,
    grandMeanY,
    items,
    quadrantCounts: {
      I: byQuadrant.I.length,
      II: byQuadrant.II.length,
      III: byQuadrant.III.length,
      IV: byQuadrant.IV.length,
    },
    byQuadrant,
  };
}

function findFirstArrayInObject(obj: Record<string, unknown> | null, depth = 0): unknown[] | null {
  if (!obj || depth > 3) return null;
  const preferredKeys = [
    'responses',
    'rows',
    'records',
    'raw',
    'survey',
    'formResponses',
    'responden',
    'entries',
    'list',
    'values',
    'data',
  ];
  for (const key of preferredKeys) {
    if (Array.isArray(obj[key]) && (obj[key] as unknown[]).length > 0) {
      return obj[key] as unknown[];
    }
  }
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (Array.isArray(val) && val.length > 0 && !/feedback|kritik|saran/i.test(key)) {
      return val;
    }
  }
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      const nested = findFirstArrayInObject(val as Record<string, unknown>, depth + 1);
      if (nested && nested.length > 0) return nested;
    }
  }
  return null;
}

export async function fetchLiveSurveyData(
  gasUrl: string,
  hubungan: string = 'ALL'
): Promise<LiveSurveyFetchResult> {
  const cleanUrl = gasUrl.trim();
  if (!cleanUrl) {
    throw new Error('URL Google Apps Script belum diatur di Pengaturan Backend.');
  }

  const sep = cleanUrl.includes('?') ? '&' : '?';
  const url = `${cleanUrl}${sep}action=getSurveyData&hubungan=${encodeURIComponent(hubungan)}&_t=${Date.now()}`;
  const json = (await fetchGasJson(url)) as Record<string, unknown>;

  let rawJsonSnippet = '';
  try {
    rawJsonSnippet = JSON.stringify(json, null, 2).slice(0, 1200);
  } catch {
    rawJsonSnippet = String(json);
  }

  if (json && json.status === 'error') {
    throw new Error(String(json.message || 'Endpoint getSurveyData mengembalikan error.'));
  }

  const dataObj = (json?.data && typeof json.data === 'object' && !Array.isArray(json.data)
    ? json.data
    : null) as Record<string, unknown> | null;

  const topKeys = json && typeof json === 'object' ? Object.keys(json) : [];
  const dataKeys = dataObj ? Object.keys(dataObj) : [];

  // 1. Check for pre-aggregated IPA summary first if explicitly shaped with 16 items
  const summaryArray = Array.isArray(dataObj?.items)
    ? dataObj.items
    : Array.isArray(dataObj?.summary)
      ? dataObj.summary
      : Array.isArray(dataObj?.pernyataan)
        ? dataObj.pernyataan
        : Array.isArray(dataObj?.rekap)
          ? dataObj.rekap
          : Array.isArray(json?.items)
            ? json.items
            : Array.isArray(json?.summary)
              ? json.summary
              : null;

  if (summaryArray && summaryArray.length > 0) {
    const totalResponden = Number(
      dataObj?.totalResponden ??
        dataObj?.total ??
        dataObj?.count ??
        dataObj?.jumlahResponden ??
        json?.totalResponden ??
        json?.total ??
        0
    );
    const explicitGrandSat = Number(dataObj?.grandMeanSat ?? dataObj?.grandMeanX ?? 0) || undefined;
    const explicitGrandImp = Number(dataObj?.grandMeanImp ?? dataObj?.grandMeanY ?? 0) || undefined;
    const precomputed = buildPrecomputedAnalysis(
      summaryArray,
      totalResponden,
      explicitGrandSat,
      explicitGrandImp
    );
    if (precomputed) {
      const rawFeedback = Array.isArray(dataObj?.feedback)
        ? dataObj.feedback
        : Array.isArray(dataObj?.kritikSaran)
          ? dataObj.kritikSaran
          : Array.isArray(json?.feedback)
            ? json.feedback
            : [];

      const precomputedFeedback: SurveyFeedbackEntry[] = rawFeedback
        .map((fb: unknown, idx: number) => {
          if (typeof fb === 'string') {
            return {
              id: `fb-${idx}`,
              nama: `Responden #${idx + 1}`,
              hubungan: 'Wali Santri' as RespondentRelation,
              kritikSaran: fb,
            };
          }
          const obj = fb as Record<string, unknown>;
          const kritikPart = obj.kritik ? String(obj.kritik).trim() : '';
          const saranPart = obj.saran ? String(obj.saran).trim() : '';
          const combined =
            kritikPart && saranPart
              ? `Kritik: ${kritikPart} | Saran: ${saranPart}`
              : kritikPart
                ? `Kritik: ${kritikPart}`
                : saranPart
                  ? `Saran: ${saranPart}`
                  : extractFeedbackText(obj);

          return {
            id: String(obj.id || `fb-${idx}`),
            nama: String(obj.nama || obj.Nama || `Responden #${idx + 1}`),
            hubungan: normalizeRelation(obj.hubungan || obj.Hubungan),
            kritikSaran: combined,
            timestamp: obj.tanggal
              ? String(obj.tanggal)
              : obj.timestamp
                ? String(obj.timestamp)
                : undefined,
          };
        })
        .filter((f) => f.kritikSaran.trim().length > 0);

      const hubunganCount =
        dataObj?.hubunganCount && typeof dataObj.hubunganCount === 'object'
          ? (dataObj.hubunganCount as Record<string, number>)
          : undefined;

      return {
        responses: [],
        precomputedAnalysis: precomputed,
        precomputedFeedback,
        hubunganCount,
        rawKeyPreview: [...topKeys, ...dataKeys].slice(0, 12),
        rawJsonSnippet,
        detectedFormat: 'precomputed-summary',
      };
    }
  }

  // 2. Locate raw respondent rows array across common GAS structures
  let rawList: unknown[] | null = Array.isArray(json)
    ? json
    : Array.isArray(json?.data)
      ? json.data
      : findFirstArrayInObject(dataObj) ?? findFirstArrayInObject(json);

  // Convert 2D sheet matrix if GAS returned raw getValues()
  if (rawList && rawList.length > 0 && Array.isArray(rawList[0])) {
    rawList = convert2DMatrixToObjects(rawList);
  }

  // Filter out completely blank trailing rows
  if (rawList) {
    rawList = rawList.filter((item) => {
      if (!item || typeof item !== 'object') return false;
      return Object.values(item as Record<string, unknown>).some(
        (v) => v !== null && v !== undefined && String(v).trim() !== ''
      );
    });
  }

  if (rawList && rawList.length > 0) {
    const firstRow = rawList[0] as Record<string, unknown>;
    const rowKeys = firstRow && typeof firstRow === 'object' ? Object.keys(firstRow) : [];

    // Check if the array is actually a 16-item pre-aggregated summary rather than raw respondents
    const looksPreAggregated =
      rawList.length === 16 &&
      rowKeys.some((k) =>
        /^(meanSat|meanImp|avgKepuasan|avgKepentingan|avg_kepuasan|avg_kepentingan|rataKepuasan|rataKepentingan|avgX|avgY|meanX|meanY)$/i.test(
          k
        )
      );

    if (looksPreAggregated) {
      const precomputed = buildPrecomputedAnalysis(
        rawList,
        Number(dataObj?.totalResponden ?? json?.totalResponden ?? 0)
      );
      if (precomputed) {
        return {
          responses: [],
          precomputedAnalysis: precomputed,
          precomputedFeedback: [],
          rawKeyPreview: rowKeys.slice(0, 12),
          rawJsonSnippet,
          detectedFormat: 'precomputed-summary',
        };
      }
    }

    const responses: SurveyResponse[] = rawList.map((item: unknown, idx: number) => {
      const r = item as Record<string, unknown>;
      const { kepentingan, kepuasan } = extractRatingArraysFromRow(r);
      const namaRaw =
        r.nama ??
        r.Nama ??
        r['Nama (Opsional)'] ??
        r.namaResponden ??
        r['Nama Responden'] ??
        r['Nama Lengkap'];
      const hubRaw =
        r.hubungan ??
        r.Hubungan ??
        r['Hubungan dengan Pesantren'] ??
        r.kategori ??
        r.Kategori ??
        r.peran;

      return {
        id: String(r.id || `gas-srv-${idx}`),
        timestamp: String(r.timestamp || r.Timestamp || r.waktu || new Date().toISOString()),
        nama:
          namaRaw && String(namaRaw).trim() ? String(namaRaw).trim() : `Responden #${idx + 1}`,
        hubungan: normalizeRelation(hubRaw),
        kepentingan,
        kepuasan,
        kritikSaran: extractFeedbackText(r),
      };
    });

    return {
      responses,
      precomputedAnalysis: null,
      precomputedFeedback: [],
      rawKeyPreview: rowKeys.slice(0, 12),
      rawJsonSnippet,
      detectedFormat: 'raw-rows',
    };
  }

  return {
    responses: [],
    precomputedAnalysis: null,
    precomputedFeedback: [],
    rawKeyPreview: [...topKeys, ...dataKeys].slice(0, 12),
    rawJsonSnippet,
    detectedFormat: 'empty',
  };
}

// === IPA QUADRANT CALCULATION ENGINE ===
export const QUADRANT_META: Record<
  IPAQuadrant,
  { title: string; shortLabel: string; action: string; color: string; bgTint: string; textTint: string }
> = {
  I: {
    title: 'Kuadran I — Pertahankan Kualitas',
    shortLabel: 'Pertahankan Kualitas',
    action: 'Kinerja tinggi pada aspek berkepentingan tinggi. Pertahankan standar mutu yang telah dicapai.',
    color: '#059669',
    bgTint: 'bg-emerald-50',
    textTint: 'text-emerald-800',
  },
  II: {
    title: 'Kuadran II — Evaluasi Alokasi Sumber Daya',
    shortLabel: 'Evaluasi Alokasi Sumber Daya',
    action: 'Kinerja tinggi namun tingkat kepentingan relatif rendah. Evaluasi efisiensi alokasi sumber daya.',
    color: '#2563EB',
    bgTint: 'bg-blue-50',
    textTint: 'text-blue-800',
  },
  III: {
    title: 'Kuadran III — Prioritas Rendah',
    shortLabel: 'Prioritas Rendah',
    action: 'Kinerja dan kepentingan relatif rendah. Lakukan perbaikan bertahap setelah prioritas utama terpenuhi.',
    color: '#64748B',
    bgTint: 'bg-slate-100',
    textTint: 'text-slate-700',
  },
  IV: {
    title: 'Kuadran IV — Perbaikan Prioritas Utama',
    shortLabel: 'Perbaikan Prioritas Utama',
    action: 'Kepentingan tinggi namun kepuasan rendah. Wajib menjadi fokus perbaikan utama segera.',
    color: '#DC2626',
    bgTint: 'bg-red-50',
    textTint: 'text-red-800',
  },
};

export function computeIPAAnalysis(responses: SurveyResponse[]): IPAAnalysisSummary {
  const n = responses.length;
  if (n === 0) {
    return {
      totalResponden: 0,
      grandMeanX: 0,
      grandMeanY: 0,
      items: [],
      quadrantCounts: { I: 0, II: 0, III: 0, IV: 0 },
      byQuadrant: { I: [], II: [], III: [], IV: [] },
    };
  }

  const rawItems = SURVEY_STATEMENTS.map((stmt, idx) => {
    let sumX = 0;
    let sumY = 0;
    for (const r of responses) {
      sumX += Number(r.kepuasan[idx]) || 0;
      sumY += Number(r.kepentingan[idx]) || 0;
    }
    const avgKepuasan = Number((sumX / n).toFixed(2));
    const avgKepentingan = Number((sumY / n).toFixed(2));
    return {
      no: stmt.no,
      dimensi: stmt.dimensi,
      pernyataan: stmt.pernyataan,
      avgKepuasan,
      avgKepentingan,
      gap: Number((avgKepuasan - avgKepentingan).toFixed(2)),
    };
  });

  const grandMeanX = Number(
    (rawItems.reduce((acc, it) => acc + it.avgKepuasan, 0) / rawItems.length).toFixed(2)
  );
  const grandMeanY = Number(
    (rawItems.reduce((acc, it) => acc + it.avgKepentingan, 0) / rawItems.length).toFixed(2)
  );

  const byQuadrant: Record<IPAQuadrant, IPAStatementResult[]> = {
    I: [],
    II: [],
    III: [],
    IV: [],
  };

  const items: IPAStatementResult[] = rawItems.map((it) => {
    let kuadran: IPAQuadrant;
    if (it.avgKepuasan >= grandMeanX && it.avgKepentingan >= grandMeanY) {
      kuadran = 'I';
    } else if (it.avgKepuasan >= grandMeanX && it.avgKepentingan < grandMeanY) {
      kuadran = 'II';
    } else if (it.avgKepuasan < grandMeanX && it.avgKepentingan < grandMeanY) {
      kuadran = 'III';
    } else {
      kuadran = 'IV';
    }

    const result: IPAStatementResult = {
      ...it,
      kuadran,
      kuadranLabel: QUADRANT_META[kuadran].shortLabel,
    };
    byQuadrant[kuadran].push(result);
    return result;
  });

  return {
    totalResponden: n,
    grandMeanX,
    grandMeanY,
    items,
    quadrantCounts: {
      I: byQuadrant.I.length,
      II: byQuadrant.II.length,
      III: byQuadrant.III.length,
      IV: byQuadrant.IV.length,
    },
    byQuadrant,
  };
}

// === REKAPAN SURVEI KEPUASAN LAYANAN (SHEET "Jawaban Formulir 2", SKALA 1–4) ===
function parseScore1to4(raw: unknown): 1 | 2 | 3 | 4 | null {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return null;
    const rounded = Math.round(raw);
    return rounded >= 1 && rounded <= 4 ? (rounded as 1 | 2 | 3 | 4) : null;
  }
  const str = String(raw).trim();
  if (!str) return null;

  const numMatch = str.match(/^(\d)(?:\b|\s*[-–.)])/);
  if (numMatch) {
    const n = Number(numMatch[1]);
    if (n >= 1 && n <= 4) return n as 1 | 2 | 3 | 4;
  }

  const lower = str.toLowerCase();
  if (lower.includes('sangat tidak puas')) return 1;
  if (lower.includes('tidak puas') || lower.includes('kurang puas')) return 2;
  if (lower.includes('sangat puas')) return 4;
  if (lower === 'puas' || lower.includes('puas')) return 3;

  return null;
}

const LAYANAN_META_COLUMN_REGEX =
  /^(id|timestamp|cap\s*waktu|waktu|tanggal|email|alamat\s*email|nama(\s+lengkap|\s+santri|\s+responden)?|kelas|unit|jenjang|asrama|kamar|jenis\s*kelamin|gender|angkatan|semester|tahun|hubungan|status|kategori)$/i;

const LAYANAN_FEEDBACK_COLUMN_REGEX =
  /(saran|masukan|kritik|komentar|catatan|harapan|usulan|pesan)/i;

export async function fetchLayananSurveyData(
  gasUrl: string,
  sheetName: string = 'Jawaban Formulir 2'
): Promise<LayananSurveyRecapResult> {
  const cleanUrl = gasUrl.trim();
  if (!cleanUrl) {
    throw new Error('URL Google Apps Script belum diatur di Pengaturan Admin.');
  }

  const sep = cleanUrl.includes('?') ? '&' : '?';
  const url = `${cleanUrl}${sep}action=getLayananSurveyData&sheet=${encodeURIComponent(sheetName)}&_t=${Date.now()}`;
  const json = (await fetchGasJson(url)) as Record<string, unknown>;

  if (json && json.status === 'error') {
    throw new Error(String(json.message || 'Endpoint getLayananSurveyData mengembalikan error.'));
  }

  const resolvedSheetName = String(json.sheetName || sheetName);
  const dataObj =
    json?.data && typeof json.data === 'object' && !Array.isArray(json.data)
      ? (json.data as Record<string, unknown>)
      : null;

  let rawRows: unknown[] | null = Array.isArray(json)
    ? json
    : Array.isArray(json?.data)
      ? json.data
      : findFirstArrayInObject(dataObj) ?? findFirstArrayInObject(json);

  if (rawRows && rawRows.length > 0 && Array.isArray(rawRows[0])) {
    rawRows = convert2DMatrixToObjects(rawRows);
  }

  const rows = (rawRows || []).filter((item): item is Record<string, unknown> => {
    if (!item || typeof item !== 'object') return false;
    return Object.entries(item as Record<string, unknown>).some(
      ([k, v]) => k !== 'id' && v !== null && v !== undefined && String(v).trim() !== ''
    );
  });

  if (rows.length === 0) {
    return {
      sheetName: resolvedSheetName,
      totalResponden: 0,
      overallAvg: 0,
      overallPercent: 0,
      overallPredikat: '-',
      aspects: [],
      items: [],
      feedback: [],
      rawKeyPreview: Array.isArray(json.headers)
        ? (json.headers as unknown[]).map((h) => String(h)).slice(0, 12)
        : [],
      isDemoSample: false,
    };
  }

  const orderedHeaders: string[] = Array.isArray(json.headers) && json.headers.length > 0
    ? (json.headers as unknown[]).map((h) => String(h)).filter((h) => h !== 'id')
    : Array.from(
        rows.reduce((set, r) => {
          Object.keys(r).forEach((k) => {
            if (k !== 'id') set.add(k);
          });
          return set;
        }, new Set<string>())
      );

  const items: LayananSurveyItemStat[] = [];
  let itemNo = 1;

  for (const colKey of orderedHeaders) {
    const cleanKey = colKey.replace(/__col\d+$/, '').trim();
    if (!cleanKey || LAYANAN_META_COLUMN_REGEX.test(cleanKey) || LAYANAN_FEEDBACK_COLUMN_REGEX.test(cleanKey)) {
      continue;
    }

    const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    let sum = 0;
    let validCount = 0;

    for (const row of rows) {
      const score = parseScore1to4(row[colKey]);
      if (score !== null) {
        counts[score] += 1;
        sum += score;
        validCount += 1;
      }
    }

    if (validCount === 0) continue;

    const avgScore = Number((sum / validCount).toFixed(2));
    const matched = matchCatalogQuestion(cleanKey);

    items.push({
      index: itemNo++,
      columnKey: colKey,
      aspect: matched.aspect,
      subAspect: matched.subAspect,
      pernyataan: matched.cleanLabel,
      totalValid: validCount,
      avgScore,
      indexPercent: Number(((avgScore / 4) * 100).toFixed(1)),
      counts,
      predikat: getLayananPredikat(avgScore),
    });
  }

  const feedbackKeys = orderedHeaders.filter((h) =>
    LAYANAN_FEEDBACK_COLUMN_REGEX.test(h.replace(/__col\d+$/, '').trim())
  );

  const feedback: LayananSurveyFeedback[] = [];
  rows.forEach((row, idx) => {
    const parts: string[] = [];
    for (const fk of feedbackKeys) {
      const val = String(row[fk] ?? '').trim();
      if (val && val !== '-') {
        parts.push(val);
      }
    }
    if (parts.length === 0) return;

    const namaKey = orderedHeaders.find((h) => /^nama/i.test(h.trim()));
    const unitKey = orderedHeaders.find((h) => /^(kelas|unit|asrama|jenjang)/i.test(h.trim()));
    const timeKey = orderedHeaders.find((h) => /^(timestamp|cap\s*waktu|waktu|tanggal)/i.test(h.trim()));

    feedback.push({
      id: String(row.id || `layanan-fb-${idx}`),
      timestamp: timeKey ? String(row[timeKey] ?? '') : undefined,
      responden:
        namaKey && String(row[namaKey] ?? '').trim()
          ? String(row[namaKey]).trim()
          : `Responden #${idx + 1}`,
      unit: unitKey && String(row[unitKey] ?? '').trim() ? String(row[unitKey]).trim() : undefined,
      catatan: parts.join(' · '),
    });
  });

  const aspects = buildAspectSummaries(items);
  const overallAvg =
    items.length > 0
      ? Number((items.reduce((acc, it) => acc + it.avgScore, 0) / items.length).toFixed(2))
      : 0;
  const overallPercent = Number(((overallAvg / 4) * 100).toFixed(1));

  return {
    sheetName: resolvedSheetName,
    totalResponden: rows.length,
    overallAvg,
    overallPercent,
    overallPredikat: getLayananPredikat(overallAvg),
    aspects,
    items,
    feedback,
    rawKeyPreview: orderedHeaders.slice(0, 12),
    isDemoSample: false,
  };
}

