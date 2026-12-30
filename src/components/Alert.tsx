interface AlertProps {
  variant?: 'error' | 'warning' | 'info';
  children: React.ReactNode;
}

export function Alert({ variant = 'info', children }: AlertProps) {
  const styles = {
    error: 'border-error/30 bg-error/5 text-error',
    warning: 'border-warning/30 bg-warning/5 text-warning',
    info: 'border-primary/30 bg-primary-light text-primary',
  }[variant];

  return <div className={`rounded-lg border p-3 text-sm ${styles}`}>{children}</div>;
}
