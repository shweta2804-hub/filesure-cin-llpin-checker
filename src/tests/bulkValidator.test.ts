import { describe, it, expect } from 'vitest';
import { validateBulk } from '../utils/bulkValidator';

describe('bulkValidator', () => {
  it('handles multiple CINs', () => {
    const r = validateBulk('L17110MH1973PLC019786\nU72200MH2015PTC000123');
    expect(r.summary.total).toBe(2);
  });
  it('handles multiple LLPINs', () => {
    const r = validateBulk('AAA-1234\nBBB-5678');
    expect(r.summary.total).toBe(2);
  });
  it('mixed types', () => {
    const r = validateBulk('L17110MH1973PLC019786\nAAA-1234');
    expect(r.summary.companies).toBe(1);
    expect(r.summary.llps).toBe(1);
  });
  it('blank lines preserved numbering', () => {
    const r = validateBulk('L17110MH1973PLC019786\n\nAAA-1234');
    expect(r.summary.blankLinesSkipped).toBe(1);
    expect(r.results[1].lineNumber).toBe(3);
  });
  it('duplicates', () => {
    const r = validateBulk('AAA-1234\nAAA-1234');
    expect(r.summary.duplicates).toBe(1);
  });
  it('case-insensitive duplicates normalized', () => {
    const r = validateBulk('aaa-1234\nAAA-1234');
    expect(r.summary.duplicates).toBe(1);
  });
  it('first occurrence reference', () => {
    const r = validateBulk('AAA-1234\nAAA-1234');
    expect(r.results[1].errors[0].code).toBe('DUPLICATE');
  });
  it('exactly 1000', () => {
    const input = Array.from(
      { length: 1000 },
      (_, i) => `AAA-${String(i).padStart(4, '0').slice(-4)}`
    ).join('\n');
    const r = validateBulk(input);
    expect(r.inputLimits.withinLimits).toBe(true);
    expect(r.summary.total).toBe(1000);
  });
  it('1001 refused', () => {
    const input = Array.from({ length: 1001 }, () => 'AAA-1234').join('\n');
    const r = validateBulk(input);
    expect(r.inputLimits.withinLimits).toBe(false);
  });
  it('exactly 200000 chars', () => {
    const base = 'A'.repeat(199990) + '\n' + 'B';
    const r = validateBulk(base);
    expect(r.inputLimits.withinLimits).toBe(true);
  });
  it('exceeds 200000 chars', () => {
    const base = 'A'.repeat(200001);
    const r = validateBulk(base);
    expect(r.inputLimits.withinLimits).toBe(false);
  });
  it('empty input', () => {
    const r = validateBulk('');
    expect(r.summary.total).toBe(0);
    expect(r.summary.blankLinesSkipped).toBe(1);
  });
});
