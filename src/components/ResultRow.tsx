import { ChevronDown, Copy } from 'lucide-react';
import { useState } from 'react';
import { StatusBadge } from './StatusBadge';
import { SegmentExplainer } from '../features/segmentExplainer/components/SegmentExplainer';
import { ErrorGuidancePanel } from '../features/guidance/components/ErrorGuidancePanel';
import type { ValidationResult } from '../types/validation';

interface ResultRowProps {
  result: ValidationResult;
  expanded: boolean;
  onToggle: () => void;
  onCopy: (value: string) => void;
}

export function ResultRow({ result, expanded, onToggle, onCopy }: ResultRowProps) {
  const isDuplicate = result.errors.some((error) => error.code === 'DUPLICATE');
  const [explainingCin, setExplainingCin] = useState(false);

  return (
    <>
      <tr className="border-t border-border">
        <td className="p-2">{result.lineNumber}</td>
        <td className="p-2 font-mono text-xs">{result.normalizedInput}</td>
        <td className="p-2">{result.identifierType}</td>
        <td className="p-2">
          <StatusBadge isValid={result.isValid} isDuplicate={isDuplicate} />
        </td>
        <td className="p-2">
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-tertiary"
              onClick={onToggle}
              aria-expanded={expanded}
              aria-label={`Toggle details for line ${result.lineNumber}`}
            >
              <ChevronDown
                className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
              />
            </button>
            <button
              type="button"
              className="btn btn-tertiary"
              onClick={() => onCopy(result.normalizedInput)}
              aria-label={`Copy identifier on line ${result.lineNumber}`}
            >
              <Copy className="h-4 w-4" />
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
        </td>
      </tr>
      {expanded && (
        <tr className="border-t border-border bg-background">
          <td colSpan={5} className="p-4 text-sm">
            <div className="grid gap-2 sm:grid-cols-2">
              <p>
                <span className="font-medium">Original:</span> {result.originalInput}
              </p>
              <p>
                <span className="font-medium">Verification:</span> {result.verificationLevel}
              </p>
              {result.identifierType === 'CIN' && result.isValid && (
                <>
                  <p>
                    <span className="font-medium">Listing:</span> {result.decoded.listingStatus}
                  </p>
                  <p>
                    <span className="font-medium">Industry:</span> {result.decoded.industryCode}
                  </p>
                  <p>
                    <span className="font-medium">State:</span> {result.decoded.stateCode}{' '}
                    {result.decoded.stateName}
                  </p>
                  <p>
                    <span className="font-medium">Year:</span> {result.decoded.incorporationYear}
                  </p>
                  <p>
                    <span className="font-medium">Type:</span> {result.decoded.companyType}
                  </p>
                  <p>
                    <span className="font-medium">Registration:</span>{' '}
                    {result.decoded.registrationNumber}
                  </p>
                </>
              )}
              {result.errors.map((error, index) => (
                <p key={index} className="text-error">
                  {error.message}
                </p>
              ))}
              {result.warnings.map((warning, index) => (
                <p key={index} className="text-warning">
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
          </td>
        </tr>
      )}
    </>
  );
}
