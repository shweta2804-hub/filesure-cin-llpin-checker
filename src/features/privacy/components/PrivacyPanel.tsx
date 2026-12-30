import { PRIVACY_STATEMENTS } from '../content/privacyStatements';

interface PrivacyPanelProps {
  onClearAll: () => void;
  confirmClear: boolean;
  onConfirmClear: () => void;
  onCancelClear: () => void;
  clearedMessage: string | null;
}

export function PrivacyPanel({
  onClearAll,
  confirmClear,
  onConfirmClear,
  onCancelClear,
  clearedMessage,
}: PrivacyPanelProps) {
  return (
    <section id="privacy" className="mx-auto max-w-6xl px-4 py-8">
      <h2 className="text-2xl font-semibold text-text">Privacy</h2>
      <ul className="mt-3 space-y-2 text-sm text-text-muted">
        {PRIVACY_STATEMENTS.map((statement) => (
          <li key={statement.id}>{statement.text}</li>
        ))}
      </ul>
      {!confirmClear ? (
        <button type="button" className="btn btn-secondary mt-4" onClick={onClearAll}>
          Clear all data
        </button>
      ) : (
        <div className="mt-4 flex gap-2">
          <button type="button" className="btn btn-primary" onClick={onConfirmClear}>
            Confirm clear
          </button>
          <button type="button" className="btn btn-tertiary" onClick={onCancelClear}>
            Cancel
          </button>
        </div>
      )}
      {clearedMessage && <p className="mt-2 text-sm text-success">{clearedMessage}</p>}
    </section>
  );
}
