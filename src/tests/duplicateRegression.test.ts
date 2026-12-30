import { describe, it, expect } from 'vitest';
import { validateBulk } from '../utils/bulkValidator';

describe('duplicate regression', () => {
  it('exact duplicate second marked DUPLICATE', () => {
    const r = validateBulk(
      'L17110MH1973PLC019786\nINVALID123\nU72900MH2020PTC123456\nL17110MH1973PLC019786'
    );
    expect(r.results[3].errors[0].code).toBe('DUPLICATE');
    expect(r.results[3].errors[0].message).toContain('1');
  });
  it('normalized duplicate', () => {
    const r = validateBulk('l17110mh1973plc019786\nL17110MH1973PLC019786');
    expect(r.results[1].errors[0].code).toBe('DUPLICATE');
  });
  it('mixed types duplicates independent', () => {
    const r = validateBulk('AAA-1234\nAAA-1234\nL17110MH1973PLC019786\nL17110MH1973PLC019786');
    expect(r.results[1].errors[0].code).toBe('DUPLICATE');
    expect(r.results[3].errors[0].code).toBe('DUPLICATE');
  });
});
