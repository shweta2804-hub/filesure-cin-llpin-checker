import { useRef } from 'react';
import { ErrorGuidancePanel } from '../../guidance/components/ErrorGuidancePanel';
import { getGuidance } from '../../guidance/logic/guidance';
import type { ReportModel } from '../logic/buildReportModel';
import type { ValidationErrorCode, ValidationWarningCode } from '../../../types/validation';

interface ReportViewProps {
  model: ReportModel;
  includeFileName: boolean;
  onIncludeFileNameChange: (value: boolean) => void;
  onPrint: () => void;
  onCopy: () => void;
  onClose: () => void;
  printError: string | null;
}

export function ReportView({
  model,
  includeFileName,
  onIncludeFileNameChange,
  onPrint,
  onCopy,
  onClose,
  printError,
}: ReportViewProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  return (
    <section data-print-region="report" className="card mt-6 p-6">
      <h2 className="text-2xl font-semibold text-text">{model.title}</h2>
      <p className="mt-2 text-sm text-text-muted">Generated at: {model.generatedAt}</p>
      <p className="text-sm text-text-muted">
        Source:{' '}
        {model.source.kind === 'typed'
          ? 'Typed input'
          : `Imported file: ${model.source.fileName ?? ''}`}
      </p>
      <StructuralDisclaimerInline text={model.disclaimer} />
      <label className="mt-4 flex items-center gap-2 text-sm text-text-muted">
        <input
          type="checkbox"
          checked={includeFileName}
          onChange={(event) => onIncludeFileNameChange(event.target.checked)}
        />
        Include file name in report
      </label>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card p-3">
          <p className="text-xs text-text-muted">Entries</p>
          <p className="text-lg font-semibold">{model.summary.entries}</p>
        </div>
        <div className="card p-3">
          <p className="text-xs text-text-muted">Valid</p>
          <p className="text-lg font-semibold">{model.summary.valid}</p>
        </div>
        <div className="card p-3">
          <p className="text-xs text-text-muted">Invalid</p>
          <p className="text-lg font-semibold">{model.summary.invalid}</p>
        </div>
        <div className="card p-3">
          <p className="text-xs text-text-muted">Duplicates</p>
          <p className="text-lg font-semibold">{model.summary.duplicates}</p>
        </div>
      </div>
      <h3 className="mt-6 text-lg font-semibold text-text">By type</h3>
      <table className="mt-2 w-full text-sm">
        <thead>
          <tr>
            <th scope="col" className="text-left">
              Label
            </th>
            <th scope="col" className="text-left">
              Count
            </th>
          </tr>
        </thead>
        <tbody>
          {model.distributions.byType.map(
            (item: { readonly key: string; readonly label: string; readonly count: number }) => (
              <tr key={item.key} className="border-t border-border">
                <td>{item.label}</td>
                <td>{item.count}</td>
              </tr>
            )
          )}
        </tbody>
      </table>
      <h3 className="mt-6 text-lg font-semibold text-text">Results</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th scope="col" className="text-left">
                Line
              </th>
              <th scope="col" className="text-left">
                Identifier
              </th>
              <th scope="col" className="text-left">
                Type
              </th>
              <th scope="col" className="text-left">
                Status
              </th>
              <th scope="col" className="text-left">
                Key fields
              </th>
              <th scope="col" className="text-left">
                Errors
              </th>
              <th scope="col" className="text-left">
                Warnings
              </th>
            </tr>
          </thead>
          <tbody>
            {model.rows.map(
              (row: {
                readonly line: number;
                readonly identifier: string;
                readonly type: string;
                readonly status: string;
                readonly keyFields: readonly { readonly label: string; readonly value: string }[];
                readonly errorCodes: readonly string[];
                readonly warningCodes: readonly string[];
              }) => {
                const errors = row.errorCodes.map((code) => ({
                  code: code as ValidationErrorCode,
                  message: getGuidance(code)?.meaning ?? code,
                }));
                const warnings = row.warningCodes.map((code) => ({
                  code: code as ValidationWarningCode,
                  message: getGuidance(code)?.meaning ?? code,
                }));
                return (
                  <>
                    <tr key={`row-${row.line}`} className="border-t border-border">
                      <td>{row.line}</td>
                      <td className="font-mono text-xs">{row.identifier}</td>
                      <td>{row.type}</td>
                      <td>{row.status}</td>
                      <td>
                        {row.keyFields
                          .map(
                            (field: { readonly label: string; readonly value: string }) =>
                              `${field.label}: ${field.value}`
                          )
                          .join('; ')}
                      </td>
                      <td>{row.errorCodes.join(', ')}</td>
                      <td>{row.warningCodes.join(', ')}</td>
                    </tr>
                    {row.errorCodes.length > 0 || row.warningCodes.length > 0 ? (
                      <tr key={`guidance-${row.line}`}>
                        <td colSpan={5} className="p-3 text-sm">
                          <ErrorGuidancePanel
                            errors={errors}
                            warnings={warnings}
                            lineNumber={row.line}
                          />
                        </td>
                      </tr>
                    ) : null}
                  </>
                );
              }
            )}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-xs text-text-muted">{model.disclaimer}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={onPrint}>
          Print report
        </button>
        <button type="button" className="btn btn-secondary" onClick={onCopy}>
          Copy report as text
        </button>
        <button type="button" className="btn btn-tertiary" ref={closeRef} onClick={onClose}>
          Close report
        </button>
      </div>
      {printError && <p className="mt-2 text-sm text-error">{printError}</p>}
      <p className="mt-2 text-xs text-text-muted">
        This report contains the identifiers you validated. Store or share it according to your own
        data-handling rules.
      </p>
    </section>
  );
}

function StructuralDisclaimerInline({ text }: { text: string }) {
  return <p className="mt-2 text-xs text-text-muted">{text}</p>;
}
