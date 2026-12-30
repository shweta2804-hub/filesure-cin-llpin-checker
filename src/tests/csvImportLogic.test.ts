import { describe, it, expect } from 'vitest';
import { parseCsvText } from '../features/csvImport/logic/parseCsvText';
import { decodeFileText } from '../features/csvImport/logic/decodeFileText';
import {
  detectDelimiter,
  detectIdentifierColumn,
  isHeaderRow,
} from '../features/csvImport/logic/detectColumn';
import { CSV_MAX_BYTES, isFileTooLarge } from '../features/csvImport/logic/importLimits';

describe('decodeFileText', () => {
  it('strips UTF-8 BOM', () => {
    const decoded = decodeFileText('\uFEFFL17110MH1973PLC019786');
    expect(decoded.hadBom).toBe(true);
    expect(decoded.text.startsWith('L17110MH1973PLC019786')).toBe(true);
  });

  it('detects NUL bytes', () => {
    const decoded = decodeFileText('abc\u0000def');
    expect(decoded.hasNullBytes).toBe(true);
  });
});

describe('detectDelimiter', () => {
  it('detects comma', () => {
    expect(detectDelimiter('a,b\nc,d')).toBe(',');
  });

  it('detects semicolon', () => {
    expect(detectDelimiter('a;b\nc;d')).toBe(';');
  });

  it('detects tab', () => {
    expect(detectDelimiter('a\tb\nc\td')).toBe('\t');
  });

  it('detects pipe', () => {
    expect(detectDelimiter('a|b\nc|d')).toBe('|');
  });
});

describe('detectColumn', () => {
  it('detects header synonyms', () => {
    expect(isHeaderRow(['CIN', 'Name'])).toBe(true);
    expect(isHeaderRow([' Company Identifier '])).toBe(true);
    expect(detectIdentifierColumn(['Name', 'LLPIN'])).toBe(1);
  });
});

describe('limits', () => {
  it('rejects above 1 MB', () => {
    expect(CSV_MAX_BYTES).toBe(1048576);
  });
});

describe('parseCsvText', () => {
  it('parses simple CSV and detects header', () => {
    const parsed = parseCsvText('CIN\nL17110MH1973PLC019786');
    expect(parsed.hasHeader).toBe(true);
    expect(parsed.rows.length).toBe(1);
    expect(parsed.rows[0][0]).toBe('L17110MH1973PLC019786');
  });

  it('handles quoted comma', () => {
    const parsed = parseCsvText('"L17110MH1973PLC019786, extra"\n');
    expect(parsed.rows[0][0]).toBe('L17110MH1973PLC019786, extra');
  });

  it('respects delimiter override', () => {
    const parsed = parseCsvText('CIN;Name\nL17110MH1973PLC019786;Co', {
      delimiterOverride: ';',
    });
    expect(parsed.delimiter).toBe(';');
    expect(parsed.rows[0][0]).toBe('L17110MH1973PLC019786');
  });

  it('respects hasHeader override to treat first row as data', () => {
    const parsed = parseCsvText('L17110MH1973PLC019786\nAAA-1234', {
      hasHeaderOverride: false,
    });
    expect(parsed.hasHeader).toBe(false);
    expect(parsed.rows.length).toBe(2);
    expect(parsed.rows[0][0]).toBe('L17110MH1973PLC019786');
  });

  it('respects hasHeader override to treat first row as header', () => {
    const parsed = parseCsvText('L17110MH1973PLC019786\nAAA-1234', {
      hasHeaderOverride: true,
    });
    expect(parsed.hasHeader).toBe(true);
    expect(parsed.rows.length).toBe(1);
    expect(parsed.rows[0][0]).toBe('AAA-1234');
  });

  it('detects header synonyms case-insensitively', () => {
    expect(isHeaderRow(['cin'])).toBe(true);
    expect(isHeaderRow(['LLPIN'])).toBe(true);
    expect(isHeaderRow(['Registration'])).toBe(true);
    expect(isHeaderRow(['Name', 'Address'])).toBe(false);
  });
});

describe('importLimits', () => {
  it('rejects files above 1 MB', () => {
    expect(isFileTooLarge(CSV_MAX_BYTES + 1)).toBe(true);
  });

  it('accepts files at exactly 1 MB', () => {
    expect(isFileTooLarge(CSV_MAX_BYTES)).toBe(false);
  });

  it('accepts small files', () => {
    expect(isFileTooLarge(100)).toBe(false);
  });
});
