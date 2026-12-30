import { ResultRow } from './ResultRow';
import type { SortDirection, SortKey } from '../hooks/useBulkValidation';
import type { ValidationResult } from '../types/validation';

interface ResultsTableProps {
  rows: ValidationResult[];
  sortKey: SortKey;
  sortDirection: SortDirection;
  expandedIds: Set<number>;
  onToggleSort: (key: SortKey) => void;
  onToggleExpanded: (lineNumber: number) => void;
  onCopy: (value: string) => void;
}

function ariaSort(
  key: SortKey,
  sortKey: SortKey,
  sortDirection: SortDirection
): 'ascending' | 'descending' | 'none' {
  if (key !== sortKey) return 'none';
  return sortDirection === 'asc' ? 'ascending' : 'descending';
}

export function ResultsTable({
  rows,
  sortKey,
  sortDirection,
  expandedIds,
  onToggleSort,
  onToggleExpanded,
  onCopy,
}: ResultsTableProps) {
  const sortableHeader = (label: string, key: SortKey) => (
    <th scope="col" className="p-2 text-left">
      <button
        type="button"
        className="inline-flex items-center gap-1 font-medium"
        onClick={() => onToggleSort(key)}
        aria-sort={ariaSort(key, sortKey, sortDirection)}
      >
        {label}
      </button>
    </th>
  );

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-background">
          <tr>
            {sortableHeader('Line', 'line')}
            {sortableHeader('Identifier', 'identifier')}
            {sortableHeader('Type', 'type')}
            {sortableHeader('Status', 'status')}
            <th scope="col" className="p-2 text-left">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <ResultRow
              key={row.lineNumber}
              result={row}
              expanded={expandedIds.has(row.lineNumber)}
              onToggle={() => onToggleExpanded(row.lineNumber)}
              onCopy={onCopy}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
