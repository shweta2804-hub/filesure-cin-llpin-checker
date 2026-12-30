import type { ValidationError, ValidationWarning } from '../../../types/validation';
import { getGuidance } from '../logic/guidance';
import { deterministicSuggestions, type DeterministicSuggestion } from '../logic/suggest';

interface ErrorGuidancePanelProps {
  errors: readonly ValidationError[];
  warnings: readonly ValidationWarning[];
  lineNumber?: number;
}

export function ErrorGuidancePanel({ errors, warnings, lineNumber }: ErrorGuidancePanelProps) {
  const entries = errors.map((error) => ({
    code: error.code,
    message: error.message,
    guidance: getGuidance(error.code),
  }));
  const warningEntries = warnings.map((warning) => ({
    code: warning.code,
    message: warning.message,
    guidance: getGuidance(warning.code),
  }));

  const suggestions = deterministicSuggestions({
    original: '',
    normalized: '',
    errorCodes: errors.map((error) => error.code),
    lineNumber,
  });

  if (entries.length === 0 && warningEntries.length === 0 && suggestions.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 rounded-lg border border-border bg-white p-3 text-sm">
      {entries.length > 0 && (
        <>
          <h4 className="text-xs font-semibold uppercase text-error">Error guidance</h4>
          <div className="mt-1 space-y-2">
            {entries.map((entry, index) => (
              <div key={index} className="space-y-1">
                <p className="text-xs text-text">{entry.message}</p>
                {entry.guidance ? (
                  <div className="ml-3 space-y-1">
                    <p className="text-xs font-medium text-error">{entry.guidance.title}</p>
                    <p className="text-xs text-text-muted">{entry.guidance.meaning}</p>
                    <p className="text-xs text-text-muted">How to fix: {entry.guidance.howToFix}</p>
                    <p className="text-xs text-text-muted">Example: {entry.guidance.example}</p>
                    <p className="text-xs text-text-muted">Source: {entry.guidance.sourceRef}</p>
                  </div>
                ) : (
                  <p className="text-xs text-text-muted">
                    No guidance available for code {entry.code}.
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      {warningEntries.length > 0 && (
        <>
          <h4 className="mt-4 text-xs font-semibold uppercase text-warning">Notes</h4>
          <div className="mt-1 space-y-2">
            {warningEntries.map((entry, index) => (
              <div key={index} className="space-y-1 ml-3">
                <p className="text-xs text-warning">{entry.message}</p>
                {entry.guidance && (
                  <p className="text-xs text-text-muted">{entry.guidance.meaning}</p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
      {suggestions.length > 0 && (
        <>
          <h4 className="mt-4 text-xs font-semibold uppercase text-text-muted">Suggestions</h4>
          <div className="mt-1 space-y-1">
            {suggestions.map((suggestion: DeterministicSuggestion, index: number) => (
              <p key={index} className="ml-3 space-y-1">
                <span className="text-xs font-medium text-primary">{suggestion.label}</span>
                <span className="text-xs text-text-muted">{suggestion.suggestion}</span>
              </p>
            ))}
            <p className="mt-1 text-xs text-text-muted">
              Suggestions are informational only. They are never applied to the input automatically;
              you must confirm any change yourself.
            </p>
          </div>
        </>
      )}
      <p className="mt-3 text-xs text-text-muted">
        This tool checks structure and format only. It does not confirm that a company or LLP is
        registered, active, or compliant with the Ministry of Corporate Affairs.
      </p>
    </div>
  );
}
