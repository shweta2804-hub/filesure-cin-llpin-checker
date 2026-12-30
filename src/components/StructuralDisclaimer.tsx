interface StructuralDisclaimerProps {
  variant: 'inline' | 'banner' | 'print';
}

const COPY =
  'This tool checks structure and format only. It does not confirm that a company or LLP is registered, active, or compliant with the Ministry of Corporate Affairs. To verify registration status, check the MCA portal directly.';

export function StructuralDisclaimer({ variant }: StructuralDisclaimerProps) {
  if (variant === 'banner') {
    return (
      <div className="rounded-lg border border-warning/30 bg-warning/5 p-3 text-sm text-warning">
        {COPY}
      </div>
    );
  }
  if (variant === 'print') {
    return <p className="text-xs text-text-muted">{COPY}</p>;
  }
  return <p className="text-xs text-text-muted">{COPY}</p>;
}
