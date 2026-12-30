import { describe, it, expect } from 'vitest';
import { computeAnalytics } from '../features/analytics/logic/computeAnalytics';
import type { ValidationResult } from '../types/validation';

const results: ValidationResult[] = [
  {
    lineNumber: 1,
    originalInput: 'L17110MH1973PLC019786',
    normalizedInput: 'L17110MH1973PLC019786',
    verificationLevel: 'STRUCTURAL_ONLY',
    identifierType: 'CIN',
    isValid: true,
    errors: [],
    warnings: [],
    decoded: {
      listingStatusCode: 'L',
      listingStatus: 'Listed',
      industryCode: '17110',
      stateCode: 'MH',
      stateName: 'Maharashtra',
      incorporationYear: 1973,
      companyTypeCode: 'PLC',
      companyType: 'Public Limited Company',
      registrationNumber: '019786',
    },
  },
  {
    lineNumber: 2,
    originalInput: 'L17110MH1973PLC019786',
    normalizedInput: 'L17110MH1973PLC019786',
    verificationLevel: 'STRUCTURAL_ONLY',
    identifierType: 'CIN',
    isValid: false,
    errors: [{ code: 'DUPLICATE', segment: 'GENERAL', message: 'duplicate' }],
    warnings: [],
    decoded: {},
  },
  {
    lineNumber: 3,
    originalInput: 'AAA-1234',
    normalizedInput: 'AAA-1234',
    verificationLevel: 'STRUCTURAL_ONLY',
    identifierType: 'LLPIN',
    isValid: true,
    errors: [],
    warnings: [],
    decoded: { note: 'LLPIN' },
  },
];

describe('computeAnalytics', () => {
  it('counts totals and deduplicates distributions', () => {
    const analytics = computeAnalytics(results, { blankLinesSkipped: 1 });
    expect(analytics.totals.entries).toBe(3);
    expect(analytics.totals.valid).toBe(2);
    expect(analytics.totals.invalid).toBe(1);
    expect(analytics.totals.duplicates).toBe(1);
    expect(analytics.totals.blankLinesSkipped).toBe(1);
    expect(analytics.byType.map((item) => item.count)).toEqual([2, 1, 0]);
    expect(analytics.byListingStatus).toHaveLength(1);
    expect(analytics.byListingStatus[0].count).toBe(1);
  });

  it('handles zero entries', () => {
    const analytics = computeAnalytics([]);
    expect(analytics.totals.entries).toBe(0);
    expect(analytics.quality.errorRatePercent).toBeNull();
    expect(analytics.byType.every((item) => item.count === 0)).toBe(true);
  });
});
