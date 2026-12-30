interface KpiTileProps {
  label: string;
  value: number;
}

export function KpiTile({ label, value }: KpiTileProps) {
  return (
    <div className="card p-4">
      <p className="text-xs font-medium uppercase text-text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-text">{value}</p>
    </div>
  );
}
