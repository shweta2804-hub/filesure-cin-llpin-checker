interface ImportStatusAlertProps {
  message: string | null;
}

export function ImportStatusAlert({ message }: ImportStatusAlertProps) {
  if (!message) return null;
  return (
    <div className="rounded-lg border border-border bg-white p-3 text-sm text-text">{message}</div>
  );
}
