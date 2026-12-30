import { useState } from 'react';
import { StatusBadge } from './StatusBadge';
import { SegmentExplainer } from '../features/segmentExplainer/components/SegmentExplainer';
import { ErrorGuidancePanel } from '../features/guidance/components/ErrorGuidancePanel';
import type { ValidationResult } from '../types/validation';

interface ResultCardProps {
  result: ValidationResult;
  expanded: boolean;
  onToggle: () => void;
  onCopy: (value: string) => void;
}

export function ResultCard({ result, expanded, onToggle, onCopy }: ResultCardProps) {
  const isDuplicate = result.errors.some((error) => error.code === 'DUPLICATE');
  const [explainingCin, setExplainingCin] = useState(false);

  return (
    <article className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-sm font-medium text-text">{result.normalizedInput}</p>
          <p className="mt-1 text-sm text-text-muted">
            Line {result.lineNumber} · {result.identifierType}
          </p>
        </div>
        <StatusBadge isValid={result.isValid} isDuplicate={isDuplicate} />
      </div>
      <div className="mt-3 flex gap-2 flex-wrap">
        <button type="button" className="btn btn-tertiary" onClick={onToggle}>
          {expanded ? 'Hide details' : 'Show details'}
        </button>
        <button
          type="button"
          className="btn btn-tertiary"
          onClick={() => onCopy(result.normalizedInput)}
        >
          Copy
        </button>
        {result.identifierType === 'CIN' && (
          <button
            type="button"
            className="btn btn-tertiary"
            onClick={() => setExplainingCin((current) => !current)}
            aria-expanded={explainingCin}
            aria-label={`Explain CIN segments for line ${result.lineNumber}`}
          >
            Explain
          </button>
        )}
      </div>
      {expanded && (
        <div className="mt-3 grid gap-2 text-sm">
          {result.errors.map((error, index) => (
            <p key={index} className="text-error font-medium">
              {error.message}
            </p>
          ))}
          {result.warnings.map((warning, index) => (
            <p key={index} className="text-warning font-medium">
              {warning.message}
            </p>
          ))}
          <ErrorGuidancePanel
            errors={result.errors}
            warnings={result.warnings}
            lineNumber={result.lineNumber}
          />
          {explainingCin && result.identifierType === 'CIN' && (
            <SegmentExplainer cinInput={result.normalizedInput} />
          )}
        </div>
      )}
    </article>
  );
}
