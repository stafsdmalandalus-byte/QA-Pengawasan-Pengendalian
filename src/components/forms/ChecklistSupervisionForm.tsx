import { useEffect, useState } from 'react';
import {
  CHECKLIST_FORM_CONFIGS,
  FORM_BY_CODE,
  formatIndonesianDate,
  getStandardPredicate,
} from '../../config/formsCatalog';
import { AppSettings, DocExportPayload, FormCode, NavView } from '../../types/sipm';
import { FormShell } from '../FormShell';

interface ChecklistRowState {
  ada: boolean;
  skor: number; // 1-4
  keterangan: string;
}

interface ChecklistSupervisionFormProps {
  formCode: FormCode;
  settings: AppSettings;
  onNavigate: (view: NavView) => void;
  onArchiveUpdated?: () => void;
}

export function ChecklistSupervisionForm({
  formCode,
  settings,
  onNavigate,
  onArchiveUpdated,
}: ChecklistSupervisionFormProps) {
  const catalog = FORM_BY_CODE[formCode];
  const config = CHECKLIST_FORM_CONFIGS[formCode]!;

  const [meta, setMeta] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    config.metaFields.forEach((f) => {
      initial[f.key] =
        f.key === 'hariTanggal'
          ? formatIndonesianDate()
          : f.key === 'tahunPelajaran'
            ? settings.tahunPelajaranDefault
            : f.defaultValue || '';
    });
    return initial;
  });

  const [rows, setRows] = useState<ChecklistRowState[]>(() =>
    config.components.map(() => ({ ada: true, skor: 3, keterangan: 'Tersedia dan terdokumentasi' }))
  );

  const [kesimpulan, setKesimpulan] = useState(
    'Administrasi telah dikelola dengan tertib. Komponen yang masih memperoleh skor di bawah 4 agar dilengkapi pada evaluasi periode berikutnya.'
  );

  const [sigNames, setSigNames] = useState<string[]>(() =>
    config.signatures.map((s) => s.defaultName)
  );

  // Reset form state cleanly whenever formCode switches across the 6 checklist forms
  useEffect(() => {
    const cfg = CHECKLIST_FORM_CONFIGS[formCode]!;
    const initMeta: Record<string, string> = {};
    cfg.metaFields.forEach((f) => {
      initMeta[f.key] =
        f.key === 'hariTanggal'
          ? formatIndonesianDate()
          : f.key === 'tahunPelajaran'
            ? settings.tahunPelajaranDefault
            : f.defaultValue || '';
    });
    setMeta(initMeta);
    setRows(cfg.components.map(() => ({ ada: true, skor: 3, keterangan: 'Tersedia dan terdokumentasi' })));
    setSigNames(cfg.signatures.map((s) => s.defaultName));
    setKesimpulan(
      'Administrasi telah dikelola dengan tertib. Komponen yang masih memperoleh skor di bawah 4 agar dilengkapi pada evaluasi periode berikutnya.'
    );
  }, [formCode, settings.tahunPelajaranDefault]);

  const count = config.components.length;
  const totalSkor = rows.reduce((sum, r) => sum + (r.ada ? r.skor : 1), 0);
  const rataRata = count > 0 ? totalSkor / count : 0;
  const nilaiAkhir = (rataRata / 4) * 100;
  const predikat = getStandardPredicate(nilaiAkhir);
  const jumlahAda = rows.filter((r) => r.ada).length;

  const updateRow = (index: number, patch: Partial<ChecklistRowState>) => {
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== index) return row;
        const next = { ...row, ...patch };
        if (patch.ada === false) {
          next.skor = 1;
        }
        return next;
      })
    );
  };

  const buildDocPayload = (): DocExportPayload => {
    const tableRows = config.components.map((label, idx) => {
      const r = rows[idx] || { ada: true, skor: 3, keterangan: '' };
      const s = r.ada ? r.skor : 1;
      return [
        String(idx + 1),
        label,
        r.ada ? '✓' : '',
        !r.ada ? '✓' : '',
        s === 1 ? '✓' : '',
        s === 2 ? '✓' : '',
        s === 3 ? '✓' : '',
        s === 4 ? '✓' : '',
        r.keterangan || '',
      ];
    });

    return {
      action: 'exportToGoogleDoc',
      formCode,
      formTitle: catalog.fullTitle,
      revisi: catalog.revisi,
      tanggalTerbit: catalog.tanggalTerbit,
      halaman: catalog.halaman,
      metaFields: config.metaFields
        .filter((f) => f.includeInDoc !== false)
        .map((f) => ({
          label: f.label,
          value: meta[f.key] || '-',
        })),
      sections: [
        {
          type: 'table',
          headers: ['No', 'Komponen', 'Ada', 'Tidak', '1', '2', '3', '4', 'Keterangan'],
          headerRows: [
            [
              { label: 'No', rowSpan: 2 },
              { label: 'Komponen', rowSpan: 2 },
              { label: 'Jawaban', colSpan: 2 },
              { label: 'Skor / nilai', colSpan: 4 },
              { label: 'Keterangan', rowSpan: 2 },
            ],
            [
              { label: 'Ada' },
              { label: 'Tidak' },
              { label: '1' },
              { label: '2' },
              { label: '3' },
              { label: '4' },
            ],
          ],
          rows: tableRows,
          colAligns: ['center', 'left', 'center', 'center', 'center', 'center', 'center', 'center', 'left'],
          footerRow: [
            '',
            `Jumlah Komponen Tersedia: ${jumlahAda} dari ${count}`,
            String(jumlahAda),
            String(count - jumlahAda),
            '',
            '',
            '',
            String(totalSkor),
            `Rata-rata ${rataRata.toFixed(2)} · Nilai Akhir ${nilaiAkhir.toFixed(1)}% (${predikat})`,
          ],
        },
        {
          type: 'formula',
          lines: [
            `${config.avgLabel}   (= ${rataRata.toFixed(2)})`,
            `Nilai akhir = nilai rata-rata : 4 X 100 %   (= ${nilaiAkhir.toFixed(1)}% — ${predikat})`,
          ],
          tableTitle: 'Keterangan :',
          tableRows: [
            ['86 % - 100 %', '= baik sekali', '55 % - 70 %', '= cukup'],
            ['71 % - 85 %', '= baik', '< 55 %', '= kurang'],
          ],
        },
        {
          type: 'text',
          title: 'Kesimpulan:',
          content: kesimpulan,
        },
      ],
      summaryLines: [],
      signatures: config.signatures.map((s, idx) => ({
        roleLabel: s.roleLabel,
        position: s.position,
        name: sigNames[idx] || '',
      })),
      signatureStyle: 'boxed',
      fileNameSuffix: `${(meta.tahunPelajaran || '2026').replace(/\//g, '-')}`,
      periode: meta.tahunPelajaran || settings.tahunPelajaranDefault,
      ringkasan: `Skor ${totalSkor}/${count * 4} | Nilai Akhir ${nilaiAkhir.toFixed(1)}% (${predikat})`,
    };
  };

  const buildSaveData = () => ({
    periode: meta.tahunPelajaran || settings.tahunPelajaranDefault,
    ringkasan: `Skor ${totalSkor}/${count * 4} · Nilai Akhir ${nilaiAkhir.toFixed(1)}% (${predikat})`,
    data: { meta, rows, totalSkor, rataRata, nilaiAkhir, predikat, kesimpulan, sigNames },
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
        {/* Identitas & Ringkasan Skor Real-Time */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-4">Identitas Supervisi</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {config.metaFields.map((f) => (
                <div key={f.key} className={f.key === 'namaSekolah' || f.key === 'namaUnit' ? 'sm:col-span-2' : ''}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {f.label}
                  </label>
                  <input
                    type="text"
                    value={meta[f.key] || ''}
                    onChange={(e) => setMeta((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    placeholder={f.placeholder}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#065F46]/25 focus:border-[#065F46]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-500">Hasil Penilaian Otomatis</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono tabular-nums text-[#065F46]">
                  {nilaiAkhir.toFixed(1)}%
                </span>
                <span className="text-sm font-bold text-slate-900">{predikat}</span>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Komponen Tersedia</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {jumlahAda} / {count}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Jumlah Skor</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {totalSkor} / {count * 4}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Rata-rata (Jml / {count})</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {rataRata.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
              86–100% Baik Sekali · 71–85% Baik · 55–70% Cukup · &lt;55% Kurang
            </div>
          </div>
        </div>

        {/* Tabel Komponen Supervisi */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Komponen Penilaian ({count} Item)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Skor 1 = Kurang · 2 = Cukup · 3 = Baik · 4 = Sangat Baik / Lengkap
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setRows((prev) => prev.map((r) => ({ ...r, ada: true, skor: 4 })))
              }
              className="px-3 py-1.5 text-xs font-semibold text-[#065F46] bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer"
            >
              Set Semua Ada &amp; Skor 4
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 w-12 text-center">No</th>
                  <th className="py-3 px-4">Komponen Administrasi</th>
                  <th className="py-3 px-4 w-36 text-center">Ketersediaan</th>
                  <th className="py-3 px-4 w-44 text-center">Skor (1–4)</th>
                  <th className="py-3 px-4 w-64">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {config.components.map((item, idx) => {
                  const row = rows[idx] || { ada: true, skor: 3, keterangan: '' };
                  return (
                    <tr key={`${formCode}-item-${idx}`} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 text-center font-mono text-xs text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">
                        {item}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex p-0.5 bg-slate-100 rounded-md">
                          <button
                            type="button"
                            onClick={() => updateRow(idx, { ada: true })}
                            className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                              row.ada
                                ? 'bg-[#065F46] text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Ada
                          </button>
                          <button
                            type="button"
                            onClick={() => updateRow(idx, { ada: false, skor: 1 })}
                            className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                              !row.ada
                                ? 'bg-red-600 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            Tidak
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-1">
                          {[1, 2, 3, 4].map((val) => {
                            const active = (row.ada ? row.skor : 1) === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                disabled={!row.ada && val > 1}
                                onClick={() => updateRow(idx, { skor: val })}
                                className={`w-8 h-8 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                                  active
                                    ? 'bg-[#1E3A8A] text-white'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                              >
                                {val}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={row.keterangan}
                          onChange={(e) => updateRow(idx, { keterangan: e.target.value })}
                          placeholder="Catatan temuan..."
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-[#065F46]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Kesimpulan & Penandatangan */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <label className="block text-sm font-bold text-slate-900 mb-2">
              Kesimpulan &amp; Rekomendasi Supervisi
            </label>
            <textarea
              rows={4}
              value={kesimpulan}
              onChange={(e) => setKesimpulan(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#065F46]/25 focus:border-[#065F46]"
              placeholder="Tuliskan kesimpulan hasil supervisi..."
            />
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Pejabat Penandatangan</h3>
            <div className="space-y-3">
              {config.signatures.map((sig, idx) => (
                <div key={sig.position}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {sig.position} ({sig.roleLabel})
                  </label>
                  <input
                    type="text"
                    value={sigNames[idx] || ''}
                    onChange={(e) =>
                      setSigNames((prev) => prev.map((n, i) => (i === idx ? e.target.value : n)))
                    }
                    placeholder={`Nama lengkap ${sig.position}`}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#065F46]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </FormShell>
  );
}
