interface StructuralDisclaimerProps {
  variant: 'inline' | 'banner' | 'print';
}

const COPY =
  'This tool checks structure and format only. It does not confirm that a company or LLP is registered, active, or compliant with the Ministry of Corporate Affairs. To verify registration status, check the MCA portal directly.';

export function StructuralDisclaimer({ variant }: StructuralDisclaimerProps) {
  if (variant === 'banner') {
    return (
      <div className="rounded-lg border border-warning/40 bg-warning/5 p-4 text-sm text-text">
        {COPY}
      </div>
    );
  }
  if (variant === 'print') {
    return <p className="text-sm text-text-muted">{COPY}</p>;
  }
  return (
    <div className="rounded-lg border border-border bg-white p-4 text-sm text-text">{COPY}</div>
  );
}
