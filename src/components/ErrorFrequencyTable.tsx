import type { ErrorFrequencyItem } from '../features/analytics/logic/analyticsTypes';

interface ErrorFrequencyTableProps {
  items: readonly ErrorFrequencyItem[];
}

export function ErrorFrequencyTable({ items }: ErrorFrequencyTableProps) {
  if (items.length === 0) {
    return <p className="text-sm text-text-muted">No errors</p>;
  }

  return (
    <table className="w-full text-sm">
      <thead>
        <tr>
          <th scope="col" className="text-left">
            Code
          </th>
          <th scope="col" className="text-left">
            Count
          </th>
          <th scope="col" className="text-left">
            Entries
          </th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.code} className="border-t border-border">
            <td>{item.code}</td>
            <td>{item.count}</td>
            <td>{item.entriesAffected}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
