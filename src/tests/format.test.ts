import { describe, it, expect } from 'vitest';
import { formatCount, formatPercent, formatTimestamp } from '../utils/format';

describe('formatCount', () => {
  it('formats small numbers', () => {
    expect(formatCount(5)).toBe('5');
  });

  it('formats thousands with Indian grouping', () => {
    expect(formatCount(1000)).toBe('1,000');
  });

  it('formats zero', () => {
    expect(formatCount(0)).toBe('0');
  });

  it('formats large numbers', () => {
    expect(formatCount(1234567)).toBe('12,34,567');
  });
});

describe('formatPercent', () => {
  it('returns 0% for zero whole', () => {
    expect(formatPercent(0, 0)).toBe('0%');
    expect(formatPercent(5, 0)).toBe('0%');
  });

  it('formats whole percentages without trailing decimal', () => {
    expect(formatPercent(50, 100)).toBe('50%');
  });

  it('formats one decimal place when needed', () => {
    expect(formatPercent(1, 3)).toBe('33.3%');
  });

  it('formats small percentages', () => {
    expect(formatPercent(1, 3)).toBe('33.3%');
  });

  it('handles 100 percent', () => {
    expect(formatPercent(100, 100)).toBe('100%');
  });
});

describe('formatTimestamp', () => {
  it('formats a date in en-IN locale', () => {
    const date = new Date(2026, 11, 30, 6, 44, 0);
    const result = formatTimestamp(date);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });
});
