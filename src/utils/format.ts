export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function formatPercent(part: number, whole: number): string {
  if (whole === 0) {
    return '0%';
  }
  const value = (part / whole) * 100;
  return `${value.toFixed(1).replace(/\.0$/, '')}%`;
}

export function formatTimestamp(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}
