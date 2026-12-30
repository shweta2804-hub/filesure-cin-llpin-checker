interface ImportSummaryProps {
  state: {
    fileName: string;
    fileSize: number;
    delimiter: string;
    hasHeader: boolean;
    totalDataRows: number;
    blankLinesSkipped: number;
    rowsBeyondLimit: number;
    truncatedRows: boolean;
    nullByteWarning: boolean;
    replacementWarning: boolean;
    parseError: string | null;
    status: string;
    loading: boolean;
  };
}

export function ImportSummary({ state }: ImportSummaryProps) {
  if (!state.totalDataRows && !state.loading && !state.parseError && !state.status) {
    return null;
  }

  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <h3 className="text-sm font-semibold text-text mb-3">Import summary</h3>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <dt className="text-text-muted">File</dt>
        <dd className="text-text truncate">{state.fileName}</dd>
        <dt className="text-text-muted">Size</dt>
        <dd className="text-text">{state.fileSize} bytes</dd>
        <dt className="text-text-muted">Delimiter</dt>
        <dd className="text-text font-mono">{state.delimiter}</dd>
        <dt className="text-text-muted">Header row</dt>
        <dd className="text-text">{state.hasHeader ? 'Yes' : 'No'}</dd>
        <dt className="text-text-muted">Rows read</dt>
        <dd className="text-text">{state.totalDataRows}</dd>
        <dt className="text-text-muted">Blank rows skipped</dt>
        <dd className="text-text">{state.blankLinesSkipped}</dd>
        <dt className="text-text-muted">Rows beyond limit</dt>
        <dd className="text-text">{state.rowsBeyondLimit}</dd>
        <dt className="text-text-muted">Source</dt>
        <dd className="text-text">Imported file</dd>
      </dl>
      {state.nullByteWarning && (
        <p className="mt-3 text-xs text-error">
          The file contains null bytes and may not be readable as text.
        </p>
      )}
      {state.replacementWarning && (
        <p className="mt-3 text-xs text-warning">
          Some characters could not be read. Save the file as UTF-8 CSV and try again.
        </p>
      )}
    </div>
  );
}
