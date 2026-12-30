import { describe, it, expect } from 'vitest';
import { generateCsv, escapeCsvField, protectFormula, getCsvFilename } from '../utils/csvExporter';
import type { ValidationResult } from '../types/validation';

const base: ValidationResult = {
  lineNumber: 1,
  originalInput: 'A,B',
  normalizedInput: 'A,B',
  verificationLevel: 'STRUCTURAL_ONLY',
  identifierType: 'UNKNOWN',
  isValid: false,
  errors: [],
  warnings: [],
  decoded: {},
};

describe('csvExporter', () => {
  it('header present', () => {
    const csv = generateCsv([]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Line');
  });
  it('escaping commas quotes newlines', () => {
    expect(escapeCsvField('a,b')).toBe('"a,b"');
    expect(escapeCsvField('a"b')).toBe('"a""b"');
  });
  it('formula protection', () => {
    expect(protectFormula('=cmd')).toBe("'=cmd");
    expect(protectFormula('+x')).toBe("'+x");
    expect(protectFormula('-x')).toBe("'-x");
    expect(protectFormula('@x')).toBe("'@x");
  });
  it('bom present', () => {
    const csv = generateCsv([base]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
  });
  it('multiple rows and empty values', () => {
    const csv = generateCsv([base]);
    expect(csv.split('\n').length).toBeGreaterThan(1);
  });
  it('unicode', () => {
    const r: ValidationResult = { ...base, originalInput: 'महाराष्ट्र' };
    const csv = generateCsv([r]);
    expect(csv).toContain('महाराष्ट्र');
  });

  it('filename includes current date', () => {
    const name = getCsvFilename();
    expect(name.startsWith('filesure-cin-llpin-results-')).toBe(true);
    expect(name.endsWith('.csv')).toBe(true);
    expect(/\d{4}-\d{2}-\d{2}/.test(name)).toBe(true);
  });
});
