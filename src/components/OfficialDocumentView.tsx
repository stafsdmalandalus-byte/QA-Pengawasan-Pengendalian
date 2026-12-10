import { DocExportPayload } from '../types/sipm';
import { BrandLogo } from './BrandLogo';

interface OfficialDocumentViewProps {
  doc: DocExportPayload;
  logoUrl: string;
  extraVisualSlot?: React.ReactNode;
}

export function OfficialDocumentView({
  doc,
  logoUrl,
  extraVisualSlot,
}: OfficialDocumentViewProps) {
  return (
    <div className="print-only-container w-full overflow-x-auto pb-8">
      <div
        id="official-document-print-area"
        className="official-doc-paper mx-auto w-full max-w-[210mm] min-h-[297mm] bg-white border border-slate-300 shadow-sm px-7 py-8 sm:px-10 sm:py-10 text-[12px] text-black"
      >
        {/* === KOP SURAT RESMI (PERSIS TEMPLATE WORD AL-ANDALUS) === */}
        <div className="mb-5">
          {/* Tabel Kop Atas */}
          <table className="w-full border-collapse border border-black">
            <tbody>
              <tr>
                <td className="w-28 border-r border-black p-2.5 text-center align-middle">
                  <BrandLogo
                    src={logoUrl}
                    className="mx-auto h-16 w-16 object-contain"
                  />
                </td>
                <td className="p-2.5 text-center align-middle leading-snug">
                  <div className="text-[13.5px] font-bold tracking-wide uppercase">
                    PESANTREN ISLAM INTERNASIONAL AL-ANDALUS
                  </div>
                  <div className="text-[12px] font-bold mt-0.5">
                    Dokumen Informasi – Form (FRM)
                  </div>
                  <div className="text-[13px] font-bold uppercase mt-1">
                    {doc.formTitle}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Tabel Kop Bawah (4 Kolom Sejajar) */}
          <table className="w-full border-collapse border-x border-b border-black text-[11px]">
            <tbody>
              <tr>
                <td className="w-[30%] border-r border-black px-2 py-1.5 font-semibold">
                  Kode : {doc.formCode}
                </td>
                <td className="w-[22%] border-r border-black px-2 py-1.5 font-semibold">
                  Terbit/Revisi : {doc.revisi}
                </td>
                <td className="w-[28%] border-r border-black px-2 py-1.5 font-semibold">
                  Tanggal Terbit : {doc.tanggalTerbit}
                </td>
                <td className="w-[20%] px-2 py-1.5 font-semibold">
                  Halaman : {doc.halaman}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* === IDENTITAS FORM (META FIELDS) === */}
        {doc.metaFields.length > 0 && (
          <div className="mb-4">
            <table className="w-full border-collapse text-[12px]">
              <tbody>
                {doc.metaFields.map((field, idx) => (
                  <tr key={`${field.label}-${idx}`}>
                    <td className="w-48 py-0.5 pr-2 font-semibold align-top">
                      {field.label}
                    </td>
                    <td className="w-3 py-0.5 align-top">:</td>
                    <td className="py-0.5 align-top">{field.value || '........................................'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* === SECTIONS (TABLES & TEXT BLOCKS) === */}
        <div className="space-y-4">
          {doc.sections.map((section, sIdx) => {
            if (section.type === 'text') {
              return (
                <div key={`sec-txt-${sIdx}`} className="print-avoid-break">
                  <div className="font-bold text-[12px] mb-1">{section.title}</div>
                  <div className="border border-black p-2.5 whitespace-pre-line min-h-[54px] text-[11.5px]">
                    {section.content || '-'}
                  </div>
                </div>
              );
            }

            return (
              <div key={`sec-tbl-${sIdx}`}>
                {section.title && (
                  <div className="font-bold text-[12px] mb-1.5">{section.title}</div>
                )}
                <table className="w-full border-collapse border border-black text-[11px]">
                  <thead>
                    <tr className="bg-slate-100">
                      {section.headers.map((header, hIdx) => (
                        <th
                          key={`th-${hIdx}`}
                          className="border border-black px-1.5 py-1.5 font-bold text-center align-middle"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.rows.map((row, rIdx) => {
                      const isGroupHeader =
                        row.length === 1 || (row.length > 1 && row.slice(1).every((c) => c === '__SPAN__'));
                      if (isGroupHeader) {
                        return (
                          <tr key={`tr-${rIdx}`} className="bg-slate-50 font-bold">
                            <td
                              colSpan={section.headers.length}
                              className="border border-black px-2 py-1 text-left"
                            >
                              {row[0]}
                            </td>
                          </tr>
                        );
                      }
                      return (
                        <tr key={`tr-${rIdx}`}>
                          {row.map((cell, cIdx) => {
                            const align = section.colAligns?.[cIdx] || 'left';
                            const alignClass =
                              align === 'center'
                                ? 'text-center'
                                : align === 'right'
                                  ? 'text-right tabular-nums'
                                  : 'text-left';
                            return (
                              <td
                                key={`td-${cIdx}`}
                                className={`border border-black px-1.5 py-1 align-top ${alignClass}`}
                              >
                                {cell}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                    {section.footerRow && (
                      <tr className="bg-slate-100 font-bold">
                        {section.footerRow.map((cell, fIdx) => {
                          const align = section.colAligns?.[fIdx] || 'center';
                          const alignClass =
                            align === 'center'
                              ? 'text-center'
                              : align === 'right'
                                ? 'text-right tabular-nums'
                                : 'text-left';
                          return (
                            <td
                              key={`tf-${fIdx}`}
                              className={`border border-black px-1.5 py-1.5 ${alignClass}`}
                            >
                              {cell}
                            </td>
                          );
                        })}
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        {/* Optional visual slot (e.g., IPA Quadrant chart in print preview) */}
        {extraVisualSlot && (
          <div className="mt-4 print-avoid-break">{extraVisualSlot}</div>
        )}

        {/* === RUMUS, KRITERIA PREDIKAT & RINGKASAN === */}
        {doc.summaryLines.length > 0 && (
          <div className="mt-4 border border-black p-2.5 text-[11.5px] print-avoid-break">
            <div className="font-bold mb-1">Perhitungan, Kriteria Predikat &amp; Ringkasan:</div>
            <ul className="space-y-0.5 list-none m-0 p-0">
              {doc.summaryLines.map((line, idx) => (
                <li key={`sum-${idx}`}>{line}</li>
              ))}
            </ul>
          </div>
        )}

        {/* === BLOK TANDA TANGAN PEJABAT === */}
        {doc.signatures.length > 0 && (
          <div className="mt-8 print-avoid-break">
            <table className="w-full border-collapse text-[11.5px]">
              <tbody>
                <tr>
                  {doc.signatures.map((sig, idx) => (
                    <td
                      key={`sig-${idx}`}
                      className="text-center align-top px-3"
                      style={{ width: `${100 / doc.signatures.length}%` }}
                    >
                      <div className="min-h-[18px]">
                        {sig.dateLocation ? sig.dateLocation : '\u00A0'}
                      </div>
                      <div className="font-normal">{sig.roleLabel}</div>
                      <div className="font-bold">{sig.position}</div>
                      <div className="h-16" />
                      <div className="font-bold underline underline-offset-2">
                        {sig.name?.trim() || '( .................................... )'}
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
