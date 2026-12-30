import { describe, it, expect } from 'vitest';
import { buildReportModel, buildReportText } from '../features/reports/logic/buildReportModel';
import type { ValidationResult } from '../types/validation';
import type { AnalyticsSummary } from '../features/analytics/logic/analyticsTypes';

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
];

const analytics: AnalyticsSummary = {
  totals: {
    entries: 2,
    valid: 1,
    invalid: 1,
    cin: 2,
    llpin: 0,
    unknownType: 0,
    duplicates: 1,
    blankLinesSkipped: 0,
  },
  quality: { withErrors: 1, withWarnings: 0, errorRatePercent: 50, warningRatePercent: 0 },
  byType: [{ key: 'CIN', label: 'CIN', count: 2 }],
  byListingStatus: [{ key: 'Listed', label: 'Listed', count: 1 }],
  byState: [{ key: 'MH — Maharashtra', label: 'MH — Maharashtra', count: 1 }],
  byDecade: [{ key: '1970', label: '1970s', count: 1 }],
  byClassification: [
    { key: 'PLC — Public Limited Company', label: 'PLC — Public Limited Company', count: 1 },
  ],
  errorFrequency: [{ code: 'DUPLICATE', count: 1, entriesAffected: 1 }],
};

describe('buildReportModel', () => {
  it('maps duplicate status and excludes file name by default', () => {
    const report = {
      results,
      summary: {
        total: 2,
        valid: 1,
        invalid: 1,
        companies: 2,
        llps: 0,
        duplicates: 1,
        blankLinesSkipped: 0,
      },
      inputLimits: {
        withinLimits: true,
        maxItems: 1000,
        maxChars: 200000,
        itemCount: 2,
        charCount: 100,
      },
      limitExceededMessage: null,
    };
    const model = buildReportModel(report, analytics, {
      source: { kind: 'csv', fileName: 'data.csv' },
    });
    expect(model.rows[1].status).toBe('Duplicate');
    expect(
      (model.source as { readonly kind: 'csv'; readonly fileName: string | null }).fileName
    ).toBeNull();
  });

  it('includes file name only when opted in', () => {
    const report = {
      results,
      summary: {
        total: 2,
        valid: 1,
        invalid: 1,
        companies: 2,
        llps: 0,
        duplicates: 1,
        blankLinesSkipped: 0,
      },
      inputLimits: {
        withinLimits: true,
        maxItems: 1000,
        maxChars: 200000,
        itemCount: 2,
        charCount: 100,
      },
      limitExceededMessage: null,
    };
    const defaultModel = buildReportModel(report, analytics, {
      source: { kind: 'csv', fileName: 'data.csv' },
    });
    const includedModel = buildReportModel(report, analytics, {
      includeFileName: true,
      source: { kind: 'csv', fileName: 'data.csv' },
    });
    expect(
      (defaultModel.source as { readonly kind: 'csv'; readonly fileName: string | null }).fileName
    ).toBeNull();
    expect(
      (includedModel.source as { readonly kind: 'csv'; readonly fileName: string | null }).fileName
    ).toBe('data.csv');
  });

  it('plain text export has header plus rows plus disclaimer', () => {
    const report = {
      results,
      summary: {
        total: 2,
        valid: 1,
        invalid: 1,
        companies: 2,
        llps: 0,
        duplicates: 1,
        blankLinesSkipped: 0,
      },
      inputLimits: {
        withinLimits: true,
        maxItems: 1000,
        maxChars: 200000,
        itemCount: 2,
        charCount: 100,
      },
      limitExceededMessage: null,
    };
    const model = buildReportModel(report, analytics);
    const text = buildReportText(model);
    const lines = text.split('\n');
    expect(lines.length).toBe(results.length + 7);
    expect(text).toContain(model.disclaimer);
  });
});
