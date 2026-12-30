interface ColumnSelectorProps {
  columns: string[];
  selectedColumn: number;
  onChange: (index: number) => void;
}

export function ColumnSelector({ columns, selectedColumn, onChange }: ColumnSelectorProps) {
  return (
    <select
      className="input"
      value={selectedColumn}
      onChange={(event) => onChange(Number(event.target.value))}
      aria-label="Column selector"
    >
      {columns.map((column, index) => (
        <option key={`${column}-${index}`} value={index}>
          {column}
        </option>
      ))}
    </select>
  );
}
