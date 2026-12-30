import { useRef } from 'react';

interface CsvUploadPanelProps {
  fileName: string | null;
  fileSize: number | null;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
}

export function CsvUploadPanel({
  fileName,
  fileSize,
  onFileSelect,
  onRemove,
}: CsvUploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => inputRef.current?.click()}
        >
          Upload CSV
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.txt,.tsv,text/csv,text/plain,text/tab-separated-values"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onFileSelect(file);
            event.target.value = '';
          }}
        />
        {fileName && (
          <div className="flex items-center gap-2 text-sm text-text-muted">
            <span>
              {fileName} ({fileSize ?? 0} bytes)
            </span>
            <button type="button" className="btn btn-tertiary" onClick={onRemove}>
              Remove file
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
