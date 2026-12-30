import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface StatusBadgeProps {
  isValid: boolean;
  isDuplicate?: boolean;
}

export function StatusBadge({ isValid, isDuplicate = false }: StatusBadgeProps) {
  if (isDuplicate) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2 py-1 text-xs font-medium text-warning">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        Duplicate
      </span>
    );
  }
  if (isValid) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-1 text-xs font-medium text-success">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Valid
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-error/10 px-2 py-1 text-xs font-medium text-error">
      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
      Invalid
    </span>
  );
}
