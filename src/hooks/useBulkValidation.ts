import { useCallback, useMemo, useState } from 'react';
import { validateBulk } from '../utils/bulkValidator';
import { downloadCsv } from '../utils/csvExporter';
import type { BulkValidationReport, ValidationResult } from '../types/validation';

export type SortKey = 'line' | 'identifier' | 'type' | 'status';
export type SortDirection = 'asc' | 'desc';

export interface UseBulkValidationResult {
  rawInput: string;
  report: BulkValidationReport | null;
  search: string;
  statusFilter: 'all' | 'valid' | 'invalid';
  typeFilter: 'all' | 'CIN' | 'LLPIN' | 'UNKNOWN';
  sortKey: SortKey;
  sortDirection: SortDirection;
  expandedIds: Set<number>;
  visibleRows: ValidationResult[];
  setSearch: (value: string) => void;
  setStatusFilter: (value: 'all' | 'valid' | 'invalid') => void;
  setTypeFilter: (value: 'all' | 'CIN' | 'LLPIN' | 'UNKNOWN') => void;
  setRawInput: (value: string) => void;
  setReport: (report: BulkValidationReport | null) => void;
  validate: () => void;
  clear: () => void;
  toggleSort: (key: SortKey) => void;
  toggleExpanded: (lineNumber: number) => void;
  exportCsv: () => void;
}

export function useBulkValidation(): UseBulkValidationResult {
  const [rawInput, setRawInput] = useState('');
  const [report, setReport] = useState<BulkValidationReport | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'valid' | 'invalid'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'CIN' | 'LLPIN' | 'UNKNOWN'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('line');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  const validate = useCallback(() => {
    setReport(validateBulk(rawInput));
    setSearch('');
    setStatusFilter('all');
    setTypeFilter('all');
    setSortKey('line');
    setSortDirection('asc');
    setExpandedIds(new Set());
  }, [rawInput]);

  const clear = useCallback(() => {
    setRawInput('');
    setReport(null);
    setSearch('');
    setStatusFilter('all');
    setTypeFilter('all');
    setSortKey('line');
    setSortDirection('asc');
    setExpandedIds(new Set());
  }, []);

  const toggleSort = useCallback((key: SortKey) => {
    setSortKey((currentKey) => {
      if (currentKey === key) {
        setSortDirection((currentDirection) => (currentDirection === 'asc' ? 'desc' : 'asc'));
        return currentKey;
      }
      setSortDirection('asc');
      return key;
    });
  }, []);

  const toggleExpanded = useCallback((lineNumber: number) => {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(lineNumber)) {
        next.delete(lineNumber);
      } else {
        next.add(lineNumber);
      }
      return next;
    });
  }, []);

  const exportCsv = useCallback(() => {
    if (report) {
      downloadCsv(report.results);
    }
  }, [report]);

  const visibleRows = useMemo(() => {
    const rows = (report?.results ?? []).filter((result) => {
      if (statusFilter === 'valid' && !result.isValid) return false;
      if (statusFilter === 'invalid' && result.isValid) return false;
      if (typeFilter !== 'all' && result.identifierType !== typeFilter) return false;
      if (
        search &&
        !result.normalizedInput.toLowerCase().includes(search.toLowerCase()) &&
        !result.originalInput.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...rows].sort((a, b) => {
      let comparison = 0;
      if (sortKey === 'line') comparison = a.lineNumber - b.lineNumber;
      else if (sortKey === 'identifier')
        comparison = a.normalizedInput.localeCompare(b.normalizedInput);
      else if (sortKey === 'type') comparison = a.identifierType.localeCompare(b.identifierType);
      else {
        const aStatus = a.isValid ? 'Valid' : 'Invalid';
        const bStatus = b.isValid ? 'Valid' : 'Invalid';
        comparison = aStatus.localeCompare(bStatus);
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [report, search, statusFilter, typeFilter, sortKey, sortDirection]);

  return {
    rawInput,
    report,
    search,
    statusFilter,
    typeFilter,
    sortKey,
    sortDirection,
    expandedIds,
    visibleRows,
    setSearch,
    setStatusFilter,
    setTypeFilter,
    setRawInput,
    setReport,
    validate,
    clear,
    toggleSort,
    toggleExpanded,
    exportCsv,
  };
}
