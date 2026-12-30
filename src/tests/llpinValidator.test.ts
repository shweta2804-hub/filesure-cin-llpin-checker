import { describe, it, expect } from 'vitest';
import { validateLlpin } from '../utils/llpinValidator';
import { normalizeLine, normalizeLlpin } from '../utils/normalizer';

describe('validateLlpin', () => {
  it('accepts AAA-1234', () => {
    const r = validateLlpin('AAA-1234', 'AAA-1234', 1);
    expect(r.isValid).toBe(true);
    expect(r.normalizedInput).toBe('AAA-1234');
    expect(r.warnings.length).toBe(1);
  });
  it('accepts AAA1234 and normalizes', () => {
    const r = validateLlpin('AAA1234', 'AAA1234', 1);
    expect(r.isValid).toBe(true);
    expect(r.normalizedInput).toBe('AAA-1234');
  });
  it('rejects bad separator', () => {
    const r = validateLlpin('AAA--1234', 'AAA--1234', 1);
    expect(r.isValid).toBe(false);
    expect(r.errors[0].code).toBe('INVALID_LLPIN_SEPARATOR');
  });
  it('rejects empty', () => {
    const r = validateLlpin('', '', 1);
    // validator does not handle empty specially; format error
    expect(r.isValid).toBe(false);
  });
});

describe('normalizer', () => {
  it('trims and uppercases', () => {
    const n = normalizeLine('  abc  ');
    expect(n.normalized).toBe('ABC');
    expect(n.isBlank).toBe(false);
    expect(n.hasInternalWhitespace).toBe(false);
  });
  it('detects blank', () => {
    const n = normalizeLine('   ');
    expect(n.isBlank).toBe(true);
  });
  it('detects internal whitespace', () => {
    const n = normalizeLine('a b');
    expect(n.hasInternalWhitespace).toBe(true);
  });
  it('normalizeLlpin adds hyphen', () => {
    expect(normalizeLlpin('AAA1234')).toBe('AAA-1234');
    expect(normalizeLlpin('AAA-1234')).toBe('AAA-1234');
    expect(normalizeLlpin('XYZ')).toBe('XYZ');
  });
});
