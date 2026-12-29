import type {
  BulkValidationOptions,
  BulkValidationReport,
  BulkValidationSummary,
  InputLimitsStatus,
  ValidationResult,
} from '../types/validation';
import { normalizeLine } from './normalizer';
import { parseIdentifier } from './identifierParser';
import { getValidationMessage } from '../constants/validationMessages';

const DEFAULT_MAX_ITEMS = 1000;
const DEFAULT_MAX_CHARS = 200000;

const CIN_PREFIXES = new Set(['L', 'U']);
const CIN_LENGTH = 21;

/**
 * Lightweight type detection for duplicate entries (no full validation).
 */
function detectType(normalized: string): 'CIN' | 'LLPIN' | 'UNKNOWN' {
  if (normalized.length === 0) return 'UNKNOWN';
  const firstChar = normalized[0];
  if (CIN_PREFIXES.has(firstChar) && normalized.length === CIN_LENGTH) {
    return 'CIN';
  }
  const withoutHyphen = normalized.replace(/-/g, '');
  if (/^[A-Z]{3}\d{4}$/.test(withoutHyphen) && withoutHyphen.length === 7) {
    return 'LLPIN';
  }
  return 'UNKNOWN';
}

function buildDuplicateResult(
  lineNumber: number,
  originalInput: string,
  normalizedInput: string,
  firstLineNumber: number
): ValidationResult {
  const type = detectType(normalizedInput);
  return {
    lineNumber,
    originalInput,
    normalizedInput,
    verificationLevel: 'STRUCTURAL_ONLY',
    identifierType: type,
    isValid: false,
    errors: [
      {
        code: 'DUPLICATE',
        segment: 'GENERAL',
        message: getValidationMessage('DUPLICATE', {
          firstLine: String(firstLineNumber),
        }),
      },
    ],
    warnings: [],
    decoded: {},
  };
}

function buildLimitExceededReport(
  maxItems: number,
  maxChars: number,
  itemCount: number,
  charCount: number
): BulkValidationReport {
  const limitType = itemCount > maxItems ? 'identifiers' : 'characters';
  const limit = itemCount > maxItems ? maxItems : maxChars;
  return {
    results: [],
    summary: {
      total: 0,
      valid: 0,
      invalid: 0,
      companies: 0,
      llps: 0,
      duplicates: 0,
      blankLinesSkipped: 0,
    },
    inputLimits: {
      withinLimits: false,
      maxItems,
      maxChars,
      itemCount,
      charCount,
    },
    limitExceededMessage: getValidationMessage('MAX_INPUT_EXCEEDED', {
      limitType,
      limit: String(limit),
    }),
  };
}

/**
 * Validate a bulk of identifiers from raw multi-line input.
 *
 * Pure function with zero React imports. Single linear pass; deduplication
 * via Map (no nested loops). Enforces input limits before processing.
 */
export function validateBulk(
  rawInput: string,
  options: BulkValidationOptions = {}
): BulkValidationReport {
  const maxItems = options.maxItems ?? DEFAULT_MAX_ITEMS;
  const maxChars = options.maxChars ?? DEFAULT_MAX_CHARS;
  const charCount = rawInput.length;

  // --- Character limit check ---
  if (charCount > maxChars) {
    return buildLimitExceededReport(maxItems, maxChars, 0, charCount);
  }

  // --- Split into lines ---
  const lines = rawInput.split(/\r?\n/);

  // --- First pass: normalize, count blanks, count non-blank items ---
  const normalizedLines: Array<{
    lineNumber: number;
    original: string;
    normalized: string;
    hasInternalWhitespace: boolean;
    isBlank: boolean;
  }> = [];

  let blankLinesSkipped = 0;
  let nonBlankCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const lineNumber = i + 1;
    const norm = normalizeLine(lines[i]);

    if (norm.isBlank) {
      blankLinesSkipped++;
      continue;
    }

    nonBlankCount++;
    normalizedLines.push({
      lineNumber,
      original: lines[i],
      normalized: norm.normalized,
      hasInternalWhitespace: norm.hasInternalWhitespace,
      isBlank: false,
    });
  }

  // --- Item limit check ---
  if (nonBlankCount > maxItems) {
    return buildLimitExceededReport(maxItems, maxChars, nonBlankCount, charCount);
  }

  // --- Second pass: validate each non-blank line ---
  const results: ValidationResult[] = [];
  const seen = new Map<string, number>(); // normalized -> first line number

  for (const entry of normalizedLines) {
    // Internal whitespace check
    if (entry.hasInternalWhitespace) {
      results.push({
        lineNumber: entry.lineNumber,
        originalInput: entry.original,
        normalizedInput: entry.normalized,
        verificationLevel: 'STRUCTURAL_ONLY',
        identifierType: 'UNKNOWN',
        isValid: false,
        errors: [
          {
            code: 'INTERNAL_WHITESPACE',
            segment: 'GENERAL',
            message: getValidationMessage('INTERNAL_WHITESPACE', {}),
          },
        ],
        warnings: [],
        decoded: {},
      });
      continue;
    }

    // Duplicate check
    const firstLine = seen.get(entry.normalized);
    if (firstLine !== undefined) {
      results.push(
        buildDuplicateResult(entry.lineNumber, entry.original, entry.normalized, firstLine)
      );
      continue;
    }

    seen.set(entry.normalized, entry.lineNumber);

    // Parse and validate
    const result = parseIdentifier(entry.original, entry.normalized, entry.lineNumber);
    results.push(result);
  }

  // --- Build summary ---
  let valid = 0;
  let invalid = 0;
  let companies = 0;
  let llps = 0;
  let duplicates = 0;

  for (const r of results) {
    if (r.isValid) valid++;
    else invalid++;

    if (r.identifierType === 'CIN') companies++;
    else if (r.identifierType === 'LLPIN') llps++;

    if (r.errors.some((e) => e.code === 'DUPLICATE')) {
      duplicates++;
    }
  }

  const summary: BulkValidationSummary = {
    total: results.length,
    valid,
    invalid,
    companies,
    llps,
    duplicates,
    blankLinesSkipped,
  };

  const inputLimits: InputLimitsStatus = {
    withinLimits: true,
    maxItems,
    maxChars,
    itemCount: nonBlankCount,
    charCount,
  };

  return {
    results,
    summary,
    inputLimits,
    limitExceededMessage: null,
  };
}
