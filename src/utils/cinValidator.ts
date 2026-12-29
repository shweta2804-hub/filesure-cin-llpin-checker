import type {
  CinDecoded,
  CinInvalidResult,
  CinValidResult,
  ValidationError,
  ValidationWarning,
} from '../types/validation';
import { getStateInfo } from '../constants/stateCodes';
import { getCompanyTypeInfo } from '../constants/companyTypes';
import { getValidationMessage } from '../constants/validationMessages';

const CIN_LENGTH = 21;
const MIN_YEAR = 1850;
const ALPHANUMERIC = /^[A-Z0-9]+$/;
const UPPERCASE_LETTERS = /^[A-Z]+$/;
const DIGITS = /^\d+$/;

interface ValidationContext {
  errors: ValidationError[];
  warnings: ValidationWarning[];
  decoded: Partial<CinDecoded>;
}

function addError(
  ctx: ValidationContext,
  code: ValidationError['code'],
  segment: ValidationError['segment'],
  params: Record<string, string>
): void {
  ctx.errors.push({
    code,
    segment,
    message: getValidationMessage(code, params),
  });
}

function addWarning(
  ctx: ValidationContext,
  code: ValidationWarning['code'],
  params: Record<string, string>
): void {
  ctx.warnings.push({
    code,
    message: getValidationMessage(code, params),
  });
}

function getCurrentYear(now: Date): number {
  return now.getFullYear();
}

/**
 * Validate and decode a single CIN.
 *
 * Pure function with zero React imports. Accepts an optional `now` parameter
 * (defaults to current date) so year-range tests are deterministic.
 */
export function validateCin(
  originalInput: string,
  normalized: string,
  lineNumber: number,
  now: Date = new Date()
): CinValidResult | CinInvalidResult {
  const ctx: ValidationContext = {
    errors: [],
    warnings: [],
    decoded: {},
  };

  const currentYear = getCurrentYear(now);

  // --- Length check ---
  if (normalized.length !== CIN_LENGTH) {
    return {
      lineNumber,
      originalInput,
      normalizedInput: normalized,
      verificationLevel: 'STRUCTURAL_ONLY',
      identifierType: 'CIN',
      isValid: false,
      errors: [
        {
          code: 'INVALID_LENGTH',
          segment: 'LENGTH',
          message: getValidationMessage('INVALID_LENGTH', {
            expected: String(CIN_LENGTH),
            actual: String(normalized.length),
          }),
        },
      ],
      warnings: [],
      decoded: {},
    };
  }

  // --- Character class check ---
  if (!ALPHANUMERIC.test(normalized)) {
    for (let i = 0; i < normalized.length; i++) {
      if (!/[A-Z0-9]/.test(normalized[i])) {
        addError(ctx, 'INVALID_CHARACTERS', 'GENERAL', {
          position: String(i + 1),
          found: normalized[i],
        });
        break; // report first invalid position
      }
    }
    return buildResult(ctx, lineNumber, normalized, originalInput);
  }

  // --- Segment extractions ---
  const listingStatusCode = normalized[0] as 'L' | 'U';
  const industryCode = normalized.slice(1, 6);
  const stateCode = normalized.slice(6, 8);
  const yearStr = normalized.slice(8, 12);
  const classificationCode = normalized.slice(12, 15);
  const registrationNumber = normalized.slice(15, 21);

  // --- Listing status ---
  if (listingStatusCode !== 'L' && listingStatusCode !== 'U') {
    addError(ctx, 'INVALID_LISTING_STATUS', 'LISTING', {
      found: listingStatusCode,
    });
  } else {
    ctx.decoded.listingStatusCode = listingStatusCode;
    ctx.decoded.listingStatus = listingStatusCode === 'L' ? 'Listed' : 'Unlisted';
  }

  // --- Industry code (positions 2-6) ---
  // Accept exactly 5 alphanumeric chars (character class UNVERIFIED; conservative)
  if (industryCode.length !== 5 || !ALPHANUMERIC.test(industryCode)) {
    addError(ctx, 'INVALID_INDUSTRY_CODE', 'INDUSTRY', {});
  } else {
    ctx.decoded.industryCode = industryCode;
  }

  // --- State code (positions 7-8) ---
  const stateInfo = getStateInfo(stateCode);
  if (stateCode.length !== 2 || !UPPERCASE_LETTERS.test(stateCode)) {
    addError(ctx, 'INVALID_STATE_CODE', 'STATE', { code: stateCode });
  } else if (!stateInfo) {
    addWarning(ctx, 'UNKNOWN_STATE_CODE', { code: stateCode });
    ctx.decoded.stateCode = stateCode;
    ctx.decoded.stateName = null;
  } else {
    ctx.decoded.stateCode = stateCode;
    ctx.decoded.stateName = stateInfo.name;
  }

  // --- Year (positions 9-12) ---
  if (yearStr.length !== 4 || !DIGITS.test(yearStr)) {
    addError(ctx, 'INVALID_YEAR_FORMAT', 'YEAR', {});
  } else {
    const year = parseInt(yearStr, 10);
    ctx.decoded.incorporationYear = year;
    if (year < MIN_YEAR) {
      addError(ctx, 'YEAR_TOO_EARLY', 'YEAR', {
        year: String(year),
        minimum: String(MIN_YEAR),
      });
    } else if (year > currentYear) {
      addError(ctx, 'YEAR_IN_FUTURE', 'YEAR', {
        year: String(year),
        current: String(currentYear),
      });
    }
  }

  // --- Classification (positions 13-15) ---
  if (classificationCode.length !== 3 || !UPPERCASE_LETTERS.test(classificationCode)) {
    addError(ctx, 'INVALID_CLASSIFICATION_FORMAT', 'CLASSIFICATION', {});
  } else {
    ctx.decoded.companyTypeCode = classificationCode;
    const typeInfo = getCompanyTypeInfo(classificationCode);
    if (!typeInfo) {
      addWarning(ctx, 'UNKNOWN_CLASSIFICATION', { code: classificationCode });
      ctx.decoded.companyType = null;
    } else {
      ctx.decoded.companyType = typeInfo.label;
    }
  }

  // --- Registration number (positions 16-21) ---
  if (registrationNumber.length !== 6 || !DIGITS.test(registrationNumber)) {
    addError(ctx, 'INVALID_REGISTRATION_NUMBER', 'REGISTRATION', {});
  } else {
    ctx.decoded.registrationNumber = registrationNumber;
  }

  return buildResult(ctx, lineNumber, normalized, originalInput);
}

function buildResult(
  ctx: ValidationContext,
  lineNumber: number,
  normalized: string,
  originalInput: string
): CinValidResult | CinInvalidResult {
  const isValid = ctx.errors.length === 0;

  const base = {
    lineNumber,
    originalInput,
    normalizedInput: normalized,
    verificationLevel: 'STRUCTURAL_ONLY' as const,
    warnings: ctx.warnings,
  };

  if (isValid) {
    return {
      ...base,
      identifierType: 'CIN' as const,
      isValid: true,
      errors: [],
      decoded: ctx.decoded as CinDecoded,
    };
  }

  return {
    ...base,
    identifierType: 'CIN' as const,
    isValid: false,
    errors: ctx.errors,
    decoded: ctx.decoded,
  };
}
