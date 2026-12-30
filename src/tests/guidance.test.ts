import { describe, it, expect } from 'vitest';
import {
  ERROR_GUIDANCE,
  WARNING_GUIDANCE,
  getGuidance,
  allGuidanceCodes,
} from '../features/guidance/logic/guidance';
import { levenshtein, deterministicSuggestions } from '../features/guidance/logic/suggest';
import { ValidationErrorCode, ValidationWarningCode } from '../types/validation';

const ERROR_CODES: ValidationErrorCode[] = [
  'EMPTY_INPUT',
  'INVALID_LENGTH',
  'INVALID_CHARACTERS',
  'INVALID_LISTING_STATUS',
  'INVALID_INDUSTRY_CODE',
  'INVALID_STATE_CODE',
  'UNKNOWN_STATE_CODE',
  'INVALID_YEAR_FORMAT',
  'YEAR_TOO_EARLY',
  'YEAR_IN_FUTURE',
  'INVALID_CLASSIFICATION_FORMAT',
  'INVALID_REGISTRATION_NUMBER',
  'INVALID_LLPIN_FORMAT',
  'INVALID_LLPIN_SEPARATOR',
  'UNKNOWN_TYPE',
  'INTERNAL_WHITESPACE',
  'DUPLICATE',
  'MAX_INPUT_EXCEEDED',
];

const WARNING_CODES: ValidationWarningCode[] = [
  'UNKNOWN_CLASSIFICATION',
  'UNKNOWN_INDUSTRY_CODE',
  'UNKNOWN_STATE_CODE',
  'STRUCTURAL_ONLY',
  'LLPIN_NOT_DECODABLE',
];

describe('guidance exhaustiveness', () => {
  it('every error code has guidance', () => {
    for (const code of ERROR_CODES) {
      expect(ERROR_GUIDANCE[code]).toBeDefined();
    }
  });

  it('every warning code has guidance', () => {
    for (const code of WARNING_CODES) {
      expect(WARNING_GUIDANCE[code]).toBeDefined();
    }
  });

  it('getGuidance resolves for every code', () => {
    for (const code of allGuidanceCodes()) {
      expect(getGuidance(code)).toBeDefined();
    }
  });

  it('no guidance uses "invalid" to describe real-world status', () => {
    for (const code of allGuidanceCodes()) {
      const g = getGuidance(code)!;
      const text = `${g.title} ${g.meaning} ${g.howToFix}`.toLowerCase();
      expect(text).not.toMatch(/\binvalid (company|llp|business|identifier|entity)\b/);
      expect(text).not.toMatch(/\b(is|are) invalid\b/);
    }
  });

  it('reference-list entries include limitation sentence', () => {
    for (const code of allGuidanceCodes()) {
      const g = getGuidance(code)!;
      if (g.scope === 'reference-list') {
        expect(g.meaning).toContain(
          'app’s reference list. If a code is missing from the list, it may be a limitation of the app rather than a problem with the identifier.'
        );
      }
    }
  });
});

describe('levenshtein', () => {
  it('kitten/sitting = 3', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
  });
  it('identical = 0', () => {
    expect(levenshtein('abc', 'abc')).toBe(0);
  });
  it('empty strings', () => {
    expect(levenshtein('', '')).toBe(0);
    expect(levenshtein('abc', '')).toBe(3);
    expect(levenshtein('', 'abc')).toBe(3);
  });
});

describe('deterministicSuggestions', () => {
  it('suggests whitespace removal when leading/trailing whitespace', () => {
    const suggestions = deterministicSuggestions({
      original: '  L17110MH1973PLC019786  ',
      normalized: 'L17110MH1973PLC019786',
      errorCodes: [],
    });
    expect(suggestions.some((s) => s.trigger === 'leading-or-trailing-whitespace')).toBe(true);
  });

  it('suggests uppercase for lowercase letters', () => {
    const suggestions = deterministicSuggestions({
      original: 'l17110mh1973plc019786',
      normalized: 'L17110MH1973PLC019786',
      errorCodes: [],
    });
    expect(suggestions.some((s) => s.trigger === 'lowercase-letters')).toBe(true);
  });

  it('suggests internal whitespace removal', () => {
    const suggestions = deterministicSuggestions({
      original: 'L17110 MH1973 PLC019786',
      normalized: 'L17110MH1973PLC019786',
      errorCodes: [],
    });
    expect(suggestions.some((s) => s.trigger === 'internal-whitespace')).toBe(true);
  });

  it('suggests length check for 20-char CIN-like input', () => {
    const suggestions = deterministicSuggestions({
      original: 'L17110MH1973PLC01978',
      normalized: 'L17110MH1973PLC01978',
      errorCodes: ['INVALID_LENGTH'],
    });
    expect(suggestions.some((s) => s.trigger === 'cin-length-near-21')).toBe(true);
  });

  it('does not suggest length check for non-CIN-like input', () => {
    const suggestions = deterministicSuggestions({
      original: 'ABC123',
      normalized: 'ABC123',
      errorCodes: ['INVALID_LENGTH'],
    });
    expect(suggestions.some((s) => s.trigger === 'cin-length-near-21')).toBe(false);
  });

  it('suggests state code heuristic only when state code is edit distance 1', () => {
    const suggestions = deterministicSuggestions({
      original: 'L17110MX1973PLC019786',
      normalized: 'L17110MX1973PLC019786',
      errorCodes: ['UNKNOWN_STATE_CODE'],
    });
    expect(suggestions.some((s) => s.trigger === 'state-heuristic-MH')).toBe(true);
  });

  it('state heuristic is capped at 3', () => {
    const suggestions = deterministicSuggestions({
      original: 'L17110XX1973PLC019786',
      normalized: 'L17110XX1973PLC019786',
      errorCodes: ['UNKNOWN_STATE_CODE'],
    });
    const stateSuggestions = suggestions.filter((s) => s.trigger.startsWith('state-heuristic-'));
    expect(stateSuggestions.length).toBeLessThanOrEqual(3);
  });

  it('whitespace removal result equals input without whitespace', () => {
    const original = '  L17 110MH 1973PLC019786  ';
    const withoutWhitespace = original.replace(/\s+/g, '');
    expect(withoutWhitespace).toBe('L17110MH1973PLC019786');
  });
});
