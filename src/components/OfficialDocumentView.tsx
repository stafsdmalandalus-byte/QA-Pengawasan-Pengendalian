import { DocExportPayload, DocTableCell } from '../types/sipm';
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
  const renderMetaFields = () => {
    if (doc.metaFields.length === 0) return null;

    if (doc.metaLayout === 'boxed-2col') {
      const pairs: [typeof doc.metaFields[number], typeof doc.metaFields[number] | null][] = [];
      for (let i = 0; i < doc.metaFields.length; i += 2) {
        pairs.push([doc.metaFields[i], doc.metaFields[i + 1] ?? null]);
      }
      return (
        <div className="mb-3">
          <table className="w-full border-collapse border border-black text-[11px]">
            <tbody>
              {pairs.map(([left, right], idx) => (
                <tr key={`m2-${idx}`}>
                  <td className="w-[21%] border border-black px-2 py-1 font-normal">{left.label}</td>
                  <td className="w-[29%] border border-black px-2 py-1">
                    : {left.value || ''}
                  </td>
                  <td className="w-[21%] border border-black px-2 py-1 font-normal">
                    {right ? right.label : ''}
                  </td>
                  <td className="w-[29%] border border-black px-2 py-1">
                    {right ? `: ${right.value || ''}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (doc.metaLayout === 'boxed-1col') {
      return (
        <div className="mb-3">
          <table className="w-full border-collapse border border-black text-[11px]">
            <tbody>
              {doc.metaFields.map((field, idx) => (
                <tr key={`m1-${idx}`}>
                  <td className="w-[26%] border border-black px-2 py-1">{field.label}</td>
                  <td className="border border-black px-2 py-1">: {field.value || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (doc.metaLayout === 'inline-checklist') {
      return (
        <div className="mb-3 text-[11.5px] space-y-1">
          <div className="font-bold">Identitas Responden:</div>
          {doc.metaFields.map((field, idx) => (
            <div key={`mi-${idx}`} className="leading-snug">
              <span className="font-normal">{field.label}: </span>
              <span>{field.value}</span>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="mb-3.5">
        <table className="w-full border-collapse text-[11.5px]">
          <tbody>
            {doc.metaFields.map((field, idx) => (
              <tr key={`${field.label}-${idx}`}>
                <td className="w-52 py-0.5 pr-2 font-normal align-top">
                  {field.label}
                </td>
                <td className="w-3 py-0.5 align-top">:</td>
                <td className="py-0.5 align-top">{field.value || '........................................'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderSignatures = () => {
    if (doc.signatures.length === 0) return null;

    if (doc.signatureStyle === 'boxed') {
      return (
        <div className="mt-4 print-avoid-break">
          <table className="w-full border-collapse border border-black text-[11.5px]">
            <tbody>
              <tr>
                {doc.signatures.map((sig, idx) => (
                  <td
                    key={`bsig-h-${idx}`}
                    className="border border-black px-3 py-1.5 text-center font-normal"
                    style={{ width: `${100 / doc.signatures.length}%` }}
                  >
                    {sig.roleLabel ? `${sig.roleLabel} ` : ''}
                    {sig.position}
                  </td>
                ))}
              </tr>
              <tr>
                {doc.signatures.map((sig, idx) => (
                  <td
                    key={`bsig-b-${idx}`}
                    className="border border-black px-3 pt-12 pb-2 text-center align-bottom"
                  >
                    <div className="font-semibold">
                      {sig.name?.trim() || '\u00A0'}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      );
    }

    if (doc.signatureStyle === 'right-only') {
      const sig = doc.signatures[0];
      return (
        <div className="mt-7 flex justify-end print-avoid-break">
          <div className="w-60 text-left text-[11.5px] leading-relaxed">
            {sig.dateLocation && <div>{sig.dateLocation}</div>}
            {sig.roleLabel && <div>{sig.roleLabel}</div>}
            <div className="font-normal">{sig.position}</div>
            <div className="h-14" />
            <div className="font-semibold underline underline-offset-2">
              {sig.name?.trim() || '___________________________'}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="mt-7 print-avoid-break">
        <table className="w-full border-collapse text-[11.5px]">
          <tbody>
            <tr>
              {doc.signatures.map((sig, idx) => (
                <td
                  key={`sig-${idx}`}
                  className="text-center align-top px-3"
                  style={{ width: `${100 / doc.signatures.length}%` }}
                >
                  <div className="min-h-[16px]">
                    {sig.dateLocation ? sig.dateLocation : '\u00A0'}
                  </div>
                  {sig.roleLabel && <div className="font-normal">{sig.roleLabel}</div>}
                  <div className="h-14" />
                  <div className="font-semibold">
                    {sig.name?.trim() || '......................................................'}
                  </div>
                  <div className="font-normal">{sig.position}</div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="print-only-container w-full overflow-x-auto pb-8">
      <div
        id="official-document-print-area"
        className="official-doc-paper mx-auto w-full max-w-[210mm] min-h-[297mm] bg-white border border-slate-300 shadow-sm px-7 py-8 sm:px-9 sm:py-9 text-[11.5px] text-black"
      >
        {/* === KOP SURAT RESMI (PERSIS TEMPLATE WORD AL-ANDALUS) === */}
        <div className="mb-4">
          <table className="w-full border-collapse border border-black">
            <tbody>
              <tr>
                <td className="w-28 border-r border-black p-2 text-center align-middle">
                  <BrandLogo
                    src={logoUrl}
                    className="mx-auto h-14 w-14 object-contain"
                  />
                </td>
                <td className="p-2 text-center align-middle leading-snug">
                  <div className="text-[13px] font-bold tracking-wide uppercase">
                    PESANTREN ISLAM INTERNASIONAL AL-ANDALUS
                  </div>
                  <div className="text-[11.5px] font-bold mt-0.5">
                    Dokumen Informasi – Form (FRM)
                  </div>
                  <div className="text-[12.5px] font-bold uppercase mt-0.5">
                    {doc.formTitle}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <table className="w-full border-collapse border-x border-b border-black text-[10.5px]">
            <tbody>
              <tr>
                <td className="w-[30%] border-r border-black px-2 py-1 font-semibold">
                  Kode : {doc.formCode}
                </td>
                <td className="w-[21%] border-r border-black px-2 py-1 font-semibold">
                  Terbit/Revisi : {doc.revisi}
                </td>
                <td className="w-[29%] border-r border-black px-2 py-1 font-semibold">
                  Tanggal Terbit :{' '}
                  <span className="text-red-600">{doc.tanggalTerbit}</span>
                </td>
                <td className="w-[20%] px-2 py-1 font-semibold">
                  Halaman : {doc.halaman}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* === IDENTITAS FORM & PETUNJUK === */}
        {doc.metaLayout === 'inline-checklist' ? (
          <>
            {doc.introBlock && (
              <div className="mb-3 text-[11px] leading-snug">
                {doc.introBlock.title && (
                  <div className="font-bold mb-0.5">{doc.introBlock.title}</div>
                )}
                {doc.introBlock.lines.map((line, idx) => (
                  <div key={`intro-${idx}`}>{line}</div>
                ))}
              </div>
            )}
            {renderMetaFields()}
          </>
        ) : (
          <>
            {renderMetaFields()}
            {doc.introBlock && (
              <div className="mb-3 text-[11px] leading-snug">
                {doc.introBlock.title && (
                  <div className="font-bold mb-0.5">{doc.introBlock.title}</div>
                )}
                {doc.introBlock.lines.map((line, idx) => (
                  <div key={`intro-${idx}`}>{line}</div>
                ))}
              </div>
            )}
          </>
        )}

        {/* === SECTIONS === */}
        <div className="space-y-3.5">
          {doc.sections.map((section, sIdx) => {
            if (section.type === 'text') {
              if (section.plain) {
                return (
                  <div key={`sec-txt-${sIdx}`} className="print-avoid-break text-[11px] leading-relaxed">
                    <div className="font-bold text-[11.5px] mb-0.5">{section.title}</div>
                    <div className="whitespace-pre-line">{section.content || '-'}</div>
                  </div>
                );
              }
              return (
                <div key={`sec-txt-${sIdx}`} className="print-avoid-break">
                  <div className="border border-black p-2 min-h-[58px] text-[11px]">
                    <div className="font-bold underline mb-1">{section.title}</div>
                    <div className="whitespace-pre-line">{section.content || '\u00A0'}</div>
                  </div>
                </div>
              );
            }

            if (section.type === 'formula') {
              return (
                <div key={`sec-frm-${sIdx}`} className="print-avoid-break space-y-2 text-[11px]">
                  {section.lines && section.lines.length > 0 && (
                    <div className="space-y-0.5 leading-snug">
                      {section.lines.map((line, i) => (
                        <div key={`fl-${i}`} className="font-medium">
                          {line}
                        </div>
                      ))}
                    </div>
                  )}

                  {section.threeColBox && (
                    <div>
                      <div className="font-bold underline mb-1">Keterangan :</div>
                      <table className="w-full border-collapse border border-black text-[10.5px]">
                        <tbody>
                          <tr>
                            <td className="w-[40%] border border-black p-2 align-middle text-center font-bold whitespace-pre-line">
                              {section.threeColBox.left}
                            </td>
                            <td className="w-[24%] border border-black p-2 align-middle font-bold text-[12px]">
                              {section.threeColBox.center}
                            </td>
                            <td className="w-[36%] border border-black p-2 align-top">
                              <div className="font-bold italic underline mb-0.5">
                                {section.threeColBox.rightTitle}
                              </div>
                              {section.threeColBox.rightLines.map((rl, rIdx) => (
                                <div key={`rl-${rIdx}`}>{rl}</div>
                              ))}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {section.tableRows && section.tableRows.length > 0 && (
                    <div>
                      {section.tableTitle && (
                        <div className="font-bold underline mb-1">{section.tableTitle}</div>
                      )}
                      <table className="w-full border-collapse border border-black text-[10.5px]">
                        <tbody>
                          {section.tableRows.map((row, rIdx) => (
                            <tr key={`ftr-${rIdx}`}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={`ftc-${cIdx}`}
                                  className={`border border-black px-2 py-0.5 ${
                                    cIdx === 0 && section.tableCols === 3 ? 'w-12 text-center font-bold' : ''
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {section.footnote && (
                    <div className="text-[10.5px] font-semibold italic">{section.footnote}</div>
                  )}
                </div>
              );
            }

            const padClass = section.compact ? 'px-1 py-0.5 text-[10px]' : 'px-1.5 py-1 text-[10.5px]';

            return (
              <div key={`sec-tbl-${sIdx}`}>
                {section.title && (
                  <div className="font-bold text-[11.5px] mb-1">{section.title}</div>
                )}
                <table className="w-full border-collapse border border-black text-[10.5px]">
                  <thead>
                    {section.headerRows && section.headerRows.length > 0 ? (
                      section.headerRows.map((hRow, hrIdx) => (
                        <tr key={`hr-${hrIdx}`} className="bg-slate-100">
                          {hRow.map((cell, hcIdx) => (
                            <th
                              key={`hc-${hrIdx}-${hcIdx}`}
                              colSpan={cell.colSpan}
                              rowSpan={cell.rowSpan}
                              className="border border-black px-1.5 py-1 font-bold text-center align-middle"
                            >
                              {cell.label}
                            </th>
                          ))}
                        </tr>
                      ))
                    ) : (
                      <tr className="bg-slate-100">
                        {section.headers.map((header, hIdx) => (
                          <th
                            key={`th-${hIdx}`}
                            className="border border-black px-1.5 py-1 font-bold text-center align-middle"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    )}
                  </thead>
                  <tbody>
                    {section.styledRows
                      ? section.styledRows.map((row, rIdx) => (
                          <tr key={`sr-${rIdx}`}>
                            {row.map((cell, cIdx) => {
                              const obj: DocTableCell =
                                typeof cell === 'string' ? { text: cell } : cell;
                              const align = obj.align || section.colAligns?.[cIdx] || 'left';
                              const alignClass =
                                align === 'center'
                                  ? 'text-center'
                                  : align === 'right'
                                    ? 'text-right tabular-nums'
                                    : 'text-left';
                              return (
                                <td
                                  key={`sc-${rIdx}-${cIdx}`}
                                  colSpan={obj.colSpan}
                                  rowSpan={obj.rowSpan}
                                  className={`border border-black ${padClass} align-middle ${alignClass} ${
                                    obj.bold ? 'font-bold' : ''
                                  } ${obj.shaded ? 'bg-slate-100' : ''}`}
                                >
                                  {obj.text}
                                </td>
                              );
                            })}
                          </tr>
                        ))
                      : section.rows.map((row, rIdx) => {
                          const isGroupHeader =
                            row.length === 1 ||
                            (row.length > 1 && row.slice(1).every((c) => c === '__SPAN__'));
                          if (isGroupHeader) {
                            return (
                              <tr key={`tr-${rIdx}`} className="bg-slate-50 font-bold">
                                <td
                                  colSpan={section.headers.length}
                                  className={`border border-black ${padClass} text-left`}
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
                                    className={`border border-black ${padClass} align-top ${alignClass}`}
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
                              className={`border border-black ${padClass} ${alignClass}`}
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
          <div className="mt-3.5 border border-black p-2 text-[11px] print-avoid-break">
            <div className="font-bold mb-1">Perhitungan, Kriteria Predikat &amp; Ringkasan:</div>
            <ul className="space-y-0.5 list-none m-0 p-0">
              {doc.summaryLines.map((line, idx) => (
                <li key={`sum-${idx}`}>{line}</li>
              ))}
            </ul>
          </div>
        )}

        {/* === BLOK TANDA TANGAN PEJABAT === */}
        {renderSignatures()}
      </div>
    </div>
  );
}
