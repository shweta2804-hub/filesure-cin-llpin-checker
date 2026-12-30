interface IdentifierInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidate: () => void;
  onClear: () => void;
  onLoadSample?: () => void;
  count: number;
  maxItems?: number;
  limitMessage?: string | null;
  variant?: 'single' | 'bulk';
}

export function IdentifierInput({
  value,
  onChange,
  onValidate,
  onClear,
  onLoadSample,
  count,
  maxItems = 1000,
  limitMessage,
  variant = 'bulk',
}: IdentifierInputProps) {
  const isSingle = variant === 'single';

  return (
    <div className="card p-4">
      <label className="label" htmlFor="identifier-input">
        Identifier
      </label>
      {isSingle ? (
        <input
          id="identifier-input"
          className="input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') onValidate();
          }}
        />
      ) : (
        <textarea
          id="identifier-input"
          className="input min-h-40"
          rows={8}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-text-muted">
          {count} identifier{count === 1 ? '' : 's'}
          {maxItems ? ` (limit ${maxItems})` : ''}
        </p>
        <div className="flex flex-wrap gap-2">
          {onLoadSample && (
            <button type="button" className="btn btn-tertiary" onClick={onLoadSample}>
              Load sample
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onValidate}>
            Validate
          </button>
          <button type="button" className="btn btn-tertiary" onClick={onClear}>
            Clear
          </button>
        </div>
      </div>
      {limitMessage && (
        <p role="alert" className="mt-2 text-sm text-error">
          {limitMessage}
        </p>
      )}
    </div>
  );
}
