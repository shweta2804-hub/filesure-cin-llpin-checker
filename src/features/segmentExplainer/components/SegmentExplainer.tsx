import { useCallback, useMemo, useRef, useState } from 'react';
import { evaluateCinSegments, type SegmentKey } from '../logic/cinSegments';

const SEGMENT_LABELS: Readonly<Record<SegmentKey, string>> = {
  listingStatus: 'Listing status',
  industryCode: 'Industry code',
  stateCode: 'State code',
  incorporationYear: 'Incorporation year',
  classificationCode: 'Company classification',
  registrationNumber: 'Registration number',
};

const SEGMENT_ORDER: readonly SegmentKey[] = [
  'listingStatus',
  'industryCode',
  'stateCode',
  'incorporationYear',
  'classificationCode',
  'registrationNumber',
];

const DISCLAIMER =
  'This tool checks structure and format only. It does not confirm that a company or LLP is registered, active, or compliant with the Ministry of Corporate Affairs. To verify registration status, check the MCA portal directly.';

interface SegmentExplainerProps {
  cinInput: string;
}

export function SegmentExplainer({ cinInput }: SegmentExplainerProps) {
  const [selectedSegment, setSelectedSegment] = useState<SegmentKey | null>(null);
  const stripRef = useRef<HTMLUListElement>(null);

  const normalized = cinInput.trim().toUpperCase();
  const report = useMemo(() => evaluateCinSegments(normalized), [normalized]);

  const isCinInput = report.identifierLength === 21;

  const handleSegmentKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLLIElement>, key: SegmentKey) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setSelectedSegment(key);
        return;
      }
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        const currentIndex = SEGMENT_ORDER.indexOf(key);
        const next = SEGMENT_ORDER[(currentIndex + 1) % SEGMENT_ORDER.length];
        setSelectedSegment(next);
        const el = stripRef.current?.querySelector(
          `[data-segment='${next}']`
        ) as HTMLElement | null;
        el?.focus();
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        const currentIndex = SEGMENT_ORDER.indexOf(key);
        const prev =
          SEGMENT_ORDER[(currentIndex - 1 + SEGMENT_ORDER.length) % SEGMENT_ORDER.length];
        setSelectedSegment(prev);
        const elPrev = stripRef.current?.querySelector(
          `[data-segment='${prev}']`
        ) as HTMLElement | null;
        elPrev?.focus();
      }
    },
    []
  );

  if (!cinInput.trim()) {
    return (
      <section className="card p-4">
        <h3 className="text-lg font-semibold text-text">CIN segment explainer</h3>
        <p className="mt-2 text-sm text-text-muted">
          Enter a 21-character CIN above to see its six segments explained.
        </p>
      </section>
    );
  }

  if (!isCinInput) {
    return (
      <section className="card p-4">
        <h3 className="text-lg font-semibold text-text">CIN segment explainer</h3>
        <p className="mt-2 text-sm text-text-muted">
          The segment explainer only applies to CINs. The current input is not a 21-character CIN
          (it is {report.identifierLength} character{report.identifierLength === 1 ? '' : 's'} long
          after trimming).
        </p>
        <p className="mt-2 text-sm text-text-muted">{DISCLAIMER}</p>
      </section>
    );
  }

  return (
    <section className="card p-4" ref={stripRef}>
      <h3 className="text-lg font-semibold text-text">CIN segment explainer</h3>
      <p className="mt-2 font-mono text-sm font-medium text-text">{normalized}</p>
      <p className="mt-1 text-sm text-text-muted">Original: {cinInput}</p>
      <ul className="mt-4 flex flex-wrap gap-2" role="list" aria-label="CIN segments">
        {SEGMENT_ORDER.map((key) => {
          const segment = report.segments[key];
          const selected = selectedSegment === key;
          return (
            <li
              key={key}
              data-segment={key}
              ref={selected && key === selectedSegment ? undefined : undefined}
              className={`rounded px-3 py-2 text-sm font-mono border ${
                selected
                  ? 'bg-primary text-white border-primary'
                  : 'bg-background text-text border-border'
              }`}
              tabIndex={0}
              role="button"
              aria-pressed={selected}
              aria-label={`${SEGMENT_LABELS[key]}: ${segment.raw}`}
              onClick={() => setSelectedSegment(key)}
              onKeyDown={(event) => handleSegmentKeyDown(event, key)}
            >
              {segment.raw}
            </li>
          );
        })}
      </ul>
      <div className="mt-4 space-y-2 text-sm">
        {SEGMENT_ORDER.map((key) => {
          const segment = report.segments[key];
          const statusLabel =
            segment.status.kind === 'pass'
              ? 'Pass'
              : segment.status.kind === 'fail'
                ? 'Fail'
                : segment.status.kind === 'warning'
                  ? 'Warning'
                  : 'Not evaluated';
          return (
            <div
              key={key}
              className={`border-l-2 pl-3 pt-1 pb-1 ${
                segment.status.kind === 'pass'
                  ? 'border-success'
                  : segment.status.kind === 'fail'
                    ? 'border-error'
                    : segment.status.kind === 'warning'
                      ? 'border-warning'
                      : 'border-border'
              }`}
            >
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-medium text-text">{SEGMENT_LABELS[key]}</span>
                <span className="font-mono text-sm text-text-muted">{segment.raw}</span>
                <span
                  className={`font-medium ${
                    segment.status.kind === 'pass'
                      ? 'text-success'
                      : segment.status.kind === 'fail'
                        ? 'text-error'
                        : segment.status.kind === 'warning'
                          ? 'text-warning'
                          : 'text-text-muted'
                  }`}
                >
                  · {statusLabel}
                </span>
                {segment.status.kind === 'fail' && (
                  <span className="text-error"> ({segment.status.code})</span>
                )}
              </div>
              {segment.status.kind === 'fail' && segment.status.message && (
                <p className="mt-1 text-sm text-error">{segment.status.message}</p>
              )}
              {segment.status.kind === 'warning' && segment.status.message && (
                <p className="mt-1 text-sm text-warning">{segment.status.message}</p>
              )}
              {segment.status.kind === 'pass' && (
                <p className="mt-1 text-sm text-text-muted">Decoded: {segment.status.decoded}</p>
              )}
              {segment.status.kind === 'not-evaluated' && (
                <p className="mt-1 text-sm text-text-muted">Reason: {segment.status.reason}</p>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-text-muted">{DISCLAIMER}</p>
    </section>
  );
}
