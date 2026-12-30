interface CsvPreviewTableProps {
  rows: string[][];
  rowNumbers: number[];
  selectedColumn: number;
}

export function CsvPreviewTable({ rows, rowNumbers, selectedColumn }: CsvPreviewTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className="p-2 text-left text-xs text-text-muted">
              #
            </th>
            {rows[0]?.map((_cell, cellIndex) => (
              <th
                key={cellIndex}
                scope="col"
                className={`p-2 text-left text-xs text-text-muted ${
                  cellIndex === selectedColumn ? 'font-medium' : ''
                }`}
              >
                Column {cellIndex + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-border">
              <td className="p-2 text-xs font-mono text-text-muted">{rowNumbers[rowIndex]}</td>
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={
                    cellIndex === selectedColumn ? 'bg-primary-light p-2 font-medium' : 'p-2'
                  }
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
