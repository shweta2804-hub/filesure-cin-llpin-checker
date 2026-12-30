import { useCallback, useState } from 'react';
import { validateBulk } from '../../../utils/bulkValidator';
import { parseCsvText } from '../logic/parseCsvText';
import { decodeFileText } from '../logic/decodeFileText';
import { detectIdentifierColumn } from '../logic/detectColumn';
import {
  CSV_MAX_BYTES,
  CSV_MAX_CELL_CHARS,
  CSV_MAX_DATA_ROWS,
  CSV_PREVIEW_ROWS,
} from '../logic/importLimits';
import type { BulkValidationReport } from '../../../types/validation';

export interface CsvImportState {
  fileName: string;
  fileSize: number;
  delimiter: string;
  hasHeader: boolean;
  columns: string[];
  selectedColumn: number;
  rows: string[][];
  previewRows: string[][];
  sourceRowNumbers: number[];
  totalDataRows: number;
  truncatedRows: boolean;
  blankLinesSkipped: number;
  rowsBeyondLimit: number;
  parseError: string | null;
  replacementWarning: boolean;
  nullByteWarning: boolean;
  status: string;
  loading: boolean;
  // Decoded file text retained in memory (session only) so delimiter/header overrides
  // can re-parse without re-reading the file. Never persisted to storage.
  readonly decodedText: string;
}

export interface CsvImportReturn {
  state: CsvImportState | null;
  selectFile: (file: File) => void;
  removeFile: () => void;
  updateHeader: (value: boolean) => void;
  updateDelimiter: (value: string) => void;
  updateColumn: (value: number) => void;
  validateSelected: () => void;
}

function deriveFromParsed(
  fileName: string,
  fileSize: number,
  parsed: ReturnType<typeof parseCsvText>,
  override: { delimiterOverride?: string; hasHeaderOverride?: boolean } = {}
): Omit<CsvImportState, 'decodedText'> {
  const delimiter = override.delimiterOverride ?? parsed.delimiter;
  const hasHeader = override.hasHeaderOverride ?? parsed.hasHeader;
  const headerRow = hasHeader ? parsed.headerRow : [];
  const columns = [
    ...(headerRow.length ? headerRow : (parsed.rows[0]?.map((_, i) => `Column ${i + 1}`) ?? [])),
  ];
  // parsed.rows already excludes the header row (parseCsvText handles that),
  // so use it directly as dataRows.
  const dataRows = parsed.rows;
  const selectedColumn = detectIdentifierColumn(headerRow.length ? headerRow : columns);
  const sourceRowNumbers = dataRows.map((_, index) => (hasHeader ? index + 2 : index + 1));
  const previewRows = dataRows.slice(0, CSV_PREVIEW_ROWS).map((row) => [...row]);
  const blankLinesSkipped = dataRows.filter((row) => row.every((cell) => cell === '')).length;
  const rowsBeyondLimit = parsed.truncated ? Math.max(0, dataRows.length - CSV_MAX_DATA_ROWS) : 0;

  return {
    fileName,
    fileSize,
    delimiter,
    hasHeader,
    columns,
    selectedColumn,
    rows: dataRows.map((row) => [...row]),
    previewRows,
    sourceRowNumbers,
    totalDataRows: dataRows.length,
    truncatedRows: parsed.truncated,
    blankLinesSkipped,
    rowsBeyondLimit,
    parseError:
      parsed.errors.length > 0
        ? `The file could not be read because of a formatting problem near row ${parsed.errors[0].row}. Check for unclosed quotes and try again.`
        : dataRows.length === 0 && hasHeader
          ? 'The file has a header row but no data rows.'
          : columns.length > 0 && selectedColumn >= columns.length
            ? 'The selected column does not exist in this file. Choose another column.'
            : null,
    replacementWarning: false,
    nullByteWarning: false,
    status: '',
    loading: false,
  };
}

export function useCsvImport(onImported: (report: BulkValidationReport) => void): CsvImportReturn {
  const [state, setState] = useState<CsvImportState | null>(null);

  const readFileText = useCallback(async (file: File): Promise<string> => {
    if (typeof file.text === 'function') {
      return file.text();
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }, []);

  const removeFile = useCallback(() => {
    setState(null);
  }, []);

  const selectFile = useCallback(
    async (file: File) => {
      if (file.size > CSV_MAX_BYTES) {
        setState({
          fileName: file.name,
          fileSize: file.size,
          delimiter: ',',
          hasHeader: false,
          columns: [],
          selectedColumn: 0,
          rows: [],
          previewRows: [],
          sourceRowNumbers: [],
          totalDataRows: 0,
          truncatedRows: false,
          blankLinesSkipped: 0,
          rowsBeyondLimit: 0,
          parseError:
            'This file is larger than 1 MB. Split it into smaller files and upload each one.',
          replacementWarning: false,
          nullByteWarning: false,
          status: '',
          loading: false,
          decodedText: '',
        });
        return;
      }

      setState((current) => ({
        ...(current ?? {
          fileName: file.name,
          fileSize: file.size,
          delimiter: ',',
          hasHeader: false,
          columns: [],
          selectedColumn: 0,
          rows: [],
          previewRows: [],
          sourceRowNumbers: [],
          totalDataRows: 0,
          truncatedRows: false,
          blankLinesSkipped: 0,
          rowsBeyondLimit: 0,
          parseError: null,
          replacementWarning: false,
          nullByteWarning: false,
          status: 'Reading file…',
          loading: true,
          decodedText: '',
        }),
        status: 'Reading file…',
        loading: true,
      }));

      try {
        const raw = await readFileText(file);
        const decoded = decodeFileText(raw);
        if (decoded.text.trim() === '') {
          setState({
            fileName: file.name,
            fileSize: file.size,
            delimiter: ',',
            hasHeader: false,
            columns: [],
            selectedColumn: 0,
            rows: [],
            previewRows: [],
            sourceRowNumbers: [],
            totalDataRows: 0,
            truncatedRows: false,
            blankLinesSkipped: 0,
            rowsBeyondLimit: 0,
            parseError: 'The file is empty.',
            replacementWarning: false,
            nullByteWarning: false,
            status: '',
            loading: false,
            decodedText: '',
          });
          return;
        }

        const parsed = parseCsvText(decoded.text);
        const derived = deriveFromParsed(file.name, file.size, parsed);
        setState({
          ...derived,
          replacementWarning: decoded.hasReplacementCharacters,
          nullByteWarning: decoded.hasNullBytes,
          decodedText: decoded.text,
        });
      } catch {
        setState({
          fileName: file.name,
          fileSize: file.size,
          delimiter: ',',
          hasHeader: false,
          columns: [],
          selectedColumn: 0,
          rows: [],
          previewRows: [],
          sourceRowNumbers: [],
          totalDataRows: 0,
          truncatedRows: false,
          blankLinesSkipped: 0,
          rowsBeyondLimit: 0,
          parseError:
            'The file could not be read because of a formatting problem near row 1. Check for unclosed quotes and try again.',
          replacementWarning: false,
          nullByteWarning: false,
          status: '',
          loading: false,
          decodedText: '',
        });
      }
    },
    [readFileText]
  );

  const updateHeader = useCallback(
    (value: boolean) => {
      if (!state) return;
      const parsed = parseCsvText(state.decodedText, {
        delimiterOverride: state.delimiter,
        hasHeaderOverride: value,
      });
      const derived = deriveFromParsed(state.fileName, state.fileSize, parsed, {
        delimiterOverride: state.delimiter,
        hasHeaderOverride: value,
      });
      setState((current) =>
        current ? { ...current, ...derived, decodedText: current.decodedText } : current
      );
    },
    [state]
  );

  const updateDelimiter = useCallback(
    (value: string) => {
      if (!state) return;
      const parsed = parseCsvText(state.decodedText, {
        delimiterOverride: value,
        hasHeaderOverride: state.hasHeader,
      });
      const derived = deriveFromParsed(state.fileName, state.fileSize, parsed, {
        delimiterOverride: value,
        hasHeaderOverride: state.hasHeader,
      });
      setState((current) =>
        current ? { ...current, ...derived, decodedText: current.decodedText } : current
      );
    },
    [state]
  );

  const updateColumn = useCallback((value: number) => {
    setState((current) => (current ? { ...current, selectedColumn: value } : current));
  }, []);

  const validateSelected = useCallback(() => {
    if (!state || state.parseError) return;
    if (state.selectedColumn >= state.columns.length) {
      setState((current) =>
        current
          ? {
              ...current,
              parseError: 'The selected column does not exist in this file. Choose another column.',
              status: '',
            }
          : current
      );
      return;
    }

    setState((current) =>
      current
        ? {
            ...current,
            status: `Validating ${current.sourceRowNumbers.length} rows…`,
            loading: true,
          }
        : current
    );

    const values = state.rows.map((row) => {
      const cell = row[state.selectedColumn] ?? '';
      return cell.slice(0, CSV_MAX_CELL_CHARS);
    });

    const report = validateBulk(values.join('\n'));
    const mappedResults = report.results.map((result) => ({
      ...result,
      lineNumber: state.sourceRowNumbers[result.lineNumber - 1] ?? result.lineNumber,
    }));
    const mappedReport: BulkValidationReport = {
      ...report,
      results: mappedResults,
    };

    setState((current) => (current ? { ...current, status: '', loading: false } : current));
    onImported(mappedReport);
  }, [state, onImported]);

  return {
    state,
    selectFile,
    removeFile,
    updateHeader,
    updateDelimiter,
    updateColumn,
    validateSelected,
  };
}
