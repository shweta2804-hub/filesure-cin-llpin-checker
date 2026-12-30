import Papa from 'papaparse';
import { CSV_MAX_DATA_ROWS } from './importLimits';
import { detectDelimiter, isHeaderRow } from './detectColumn';

export interface ParsedCsvError {
  readonly row: number;
  readonly message: string;
}

export interface ParsedCsv {
  readonly delimiter: string;
  readonly hasHeader: boolean;
  readonly headerRow: readonly string[];
  readonly rows: readonly (readonly string[])[];
  readonly errors: readonly ParsedCsvError[];
  readonly truncated: boolean;
}

export interface ParseCsvOptions {
  readonly delimiterOverride?: string;
  readonly hasHeaderOverride?: boolean;
}

export function parseCsvText(text: string, options: ParseCsvOptions = {}): ParsedCsv {
  const delimiter = options.delimiterOverride ?? detectDelimiter(text);
  const result = Papa.parse<string[]>(text, {
    delimiter,
    skipEmptyLines: false,
    dynamicTyping: false,
  });

  const rawRows = (result.data ?? []).map((row) => (row ?? []).map((cell) => String(cell ?? '')));

  // Remove a single trailing empty row caused by a final newline.
  if (rawRows.length > 0 && rawRows[rawRows.length - 1].every((cell) => cell === '')) {
    rawRows.pop();
  }

  const hasHeader = options.hasHeaderOverride ?? (rawRows.length > 0 && isHeaderRow(rawRows[0]));
  const headerRow = hasHeader
    ? rawRows[0]
    : (rawRows[0]?.map((_, index) => `Column ${index + 1}`) ?? []);
  const dataRows = hasHeader ? rawRows.slice(1) : rawRows;

  const truncated = dataRows.length > CSV_MAX_DATA_ROWS;
  const rows = truncated ? dataRows.slice(0, CSV_MAX_DATA_ROWS) : dataRows;

  const errors: ParsedCsvError[] = (result.errors ?? []).map((error) => ({
    row: (error.row ?? 0) + (hasHeader ? 2 : 1),
    message: error.message,
  }));

  if (result.errors.length > 0 && errors.length === 0) {
    errors.push({ row: 1, message: 'The file could not be parsed.' });
  }

  return {
    delimiter,
    hasHeader,
    headerRow,
    rows,
    errors,
    truncated,
  };
}
