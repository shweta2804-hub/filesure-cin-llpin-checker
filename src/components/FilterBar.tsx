interface FilterBarProps {
  search: string;
  statusFilter: 'all' | 'valid' | 'invalid';
  typeFilter: 'all' | 'CIN' | 'LLPIN' | 'UNKNOWN';
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: 'all' | 'valid' | 'invalid') => void;
  onTypeFilterChange: (value: 'all' | 'CIN' | 'LLPIN' | 'UNKNOWN') => void;
}

export function FilterBar({
  search,
  statusFilter,
  typeFilter,
  onSearchChange,
  onStatusFilterChange,
  onTypeFilterChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <input
        className="input"
        placeholder="Search identifiers"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        aria-label="Search identifiers"
      />
      <select
        className="input"
        value={statusFilter}
        onChange={(event) =>
          onStatusFilterChange(event.target.value as 'all' | 'valid' | 'invalid')
        }
        aria-label="Status filter"
      >
        <option value="all">All statuses</option>
        <option value="valid">Valid</option>
        <option value="invalid">Invalid</option>
      </select>
      <select
        className="input"
        value={typeFilter}
        onChange={(event) =>
          onTypeFilterChange(event.target.value as 'all' | 'CIN' | 'LLPIN' | 'UNKNOWN')
        }
        aria-label="Type filter"
      >
        <option value="all">All types</option>
        <option value="CIN">CIN</option>
        <option value="LLPIN">LLPIN</option>
        <option value="UNKNOWN">Unknown</option>
      </select>
    </div>
  );
}
