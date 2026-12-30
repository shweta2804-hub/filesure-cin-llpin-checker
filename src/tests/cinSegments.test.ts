import { describe, it, expect } from 'vitest';
import { evaluateCinSegments } from '../features/segmentExplainer/logic/cinSegments';
import { validateCin } from '../utils/cinValidator';

describe('evaluateCinSegments', () => {
  it('segments match offsets for valid example', () => {
    const report = evaluateCinSegments('L17110MH1973PLC019786');
    expect(report.identifierLength).toBe(21);
    expect(report.segments.listingStatus.raw).toBe('L');
    expect(report.segments.listingStatus.status.kind).toBe('pass');
    expect(report.segments.industryCode.raw).toBe('17110');
    expect(report.segments.stateCode.raw).toBe('MH');
    expect(report.segments.stateCode.status.kind).toBe('pass');
    expect(report.segments.incorporationYear.raw).toBe('1973');
    expect(report.segments.classificationCode.raw).toBe('PLC');
    expect(report.segments.registrationNumber.raw).toBe('019786');
    const offsets = Object.values(report.segments).reduce((sum, s) => sum + (s.end - s.start), 0);
    expect(offsets).toBe(21);
  });

  it('marks listing status fail for invalid listing char', () => {
    const report = evaluateCinSegments('X17110MH1973PLC019786');
    expect(report.segments.listingStatus.status.kind).toBe('fail');
    const validator = validateCin('X17110MH1973PLC019786', 'X17110MH1973PLC019786', 1);
    expect(validator.isValid).toBe(false);
    if (!validator.isValid) {
      expect(validator.errors.some((e) => e.code === 'INVALID_LISTING_STATUS')).toBe(true);
    }
    const segStatus = report.segments.listingStatus.status;
    if (segStatus.kind === 'fail') {
      expect(segStatus.code).toBe('INVALID_LISTING_STATUS');
    }
  });

  it('marks state code warning for unknown state', () => {
    const report = evaluateCinSegments('L17110ZZ1973PLC019786');
    expect(report.segments.stateCode.status.kind).toBe('warning');
  });

  it('marks classification warning for unknown classification', () => {
    const report = evaluateCinSegments('L17110MH1973XYZ019786');
    expect(report.segments.classificationCode.status.kind).toBe('warning');
  });

  it('returns not-evaluated for length 20 input', () => {
    const report = evaluateCinSegments('L17110MH1973PLC01978');
    for (const seg of Object.values(report.segments)) {
      expect(seg.status.kind).toBe('not-evaluated');
    }
  });

  it('returns not-evaluated for length 22 input', () => {
    const report = evaluateCinSegments('L17110MH1973PLC019786X');
    for (const seg of Object.values(report.segments)) {
      expect(seg.status.kind).toBe('not-evaluated');
    }
  });

  it('returns not-evaluated for non-alphanumeric input', () => {
    const report = evaluateCinSegments('L17110MH1973PLC01978!');
    for (const seg of Object.values(report.segments)) {
      expect(seg.status.kind).toBe('not-evaluated');
    }
  });

  it('consistency: segment fail codes subset of validator error codes', () => {
    const inputs = [
      'X17110MH1973PLC019786',
      'L17110MH1973PLC019786',
      'L17110MH1973PLC01978',
      'L17110MH1973PLC019786X',
      'L17110MH1973PLC01978!',
      'L17110121973PLC019786',
      'L17110MH19ABPLC019786',
      'L17110MH1973PLCABCDEF',
      'L17110MH1973PLC019786',
    ];
    for (const input of inputs) {
      const report = evaluateCinSegments(input);
      const validator = validateCin(input, input, 1);
      const validatorCodes = validator.isValid ? [] : validator.errors.map((e) => e.code);
      const segmentCodes = Object.values(report.segments)
        .map((s) => (s.status.kind === 'fail' ? s.status.code : null))
        .filter((c): c is NonNullable<typeof c> => c !== null);
      for (const c of segmentCodes) {
        expect(validatorCodes).toContain(c);
      }
    }
  });
});
