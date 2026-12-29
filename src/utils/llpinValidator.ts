import type {
  LlpinInvalidResult,
  LlpinValidResult,
  ValidationError,
  ValidationWarning,
} from '../types/validation';
import { getValidationMessage } from '../constants/validationMessages';

const LLPIN_WITH_HYPHEN = /^[A-Z]{3}-\d{4}$/;
const LLPIN_WITHOUT_HYPHEN = /^[A-Z]{3}\d{4}$/;
const LLPIN_NOTE =
  'LLPIN structure does not encode state, year, or entity type. Verify on the MCA portal.';

function addError(
  errors: ValidationError[],
  code: ValidationError['code'],
  segment: ValidationError['segment'],
  params: Record<string, string>
): void {
  errors.push({
    code,
    segment,
    message: getValidationMessage(code, params),
  });
}

function addWarning(
  warnings: ValidationWarning[],
  code: ValidationWarning['code'],
  params: Record<string, string>
): void {
  warnings.push({
    code,
    message: getValidationMessage(code, params),
  });
}

/**
 * Validate and decode a single LLPIN.
 *
 * Pure function with zero React imports. Accepts both hyphenated (AAA-1234)
 * and non-hyphenated (AAA1234) forms; normalizes to the hyphenated canonical
 * form. Never invents decoded fields — LLPIN encodes no state, year, or type.
 */
export function validateLlpin(
  originalInput: string,
  normalized: string,
  lineNumber: number
): LlpinValidResult | LlpinInvalidResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  // Canonicalize: insert hyphen if no-hyphen form (AAA1234 -> AAA-1234)
  let canonical = normalized;
  if (LLPIN_WITHOUT_HYPHEN.test(normalized)) {
    canonical = `${normalized.slice(0, 3)}-${normalized.slice(3)}`;
  }

  // Validate canonical form
  if (!LLPIN_WITH_HYPHEN.test(canonical)) {
    // Distinguish separator errors from general format errors
    const hasMisplacedHyphen = /-/.test(normalized) && !LLPIN_WITH_HYPHEN.test(canonical);
    if (hasMisplacedHyphen) {
      addError(errors, 'INVALID_LLPIN_SEPARATOR', 'SEPARATOR', {});
    } else {
      addError(errors, 'INVALID_LLPIN_FORMAT', 'GENERAL', {});
    }

    return {
      lineNumber,
      originalInput,
      normalizedInput: canonical,
      verificationLevel: 'STRUCTURAL_ONLY',
      identifierType: 'LLPIN',
      isValid: false,
      errors,
      warnings,
      decoded: {},
    };
  }

  addWarning(warnings, 'LLPIN_NOT_DECODABLE', {});

  return {
    lineNumber,
    originalInput,
    normalizedInput: canonical,
    verificationLevel: 'STRUCTURAL_ONLY',
    identifierType: 'LLPIN',
    isValid: true,
    errors: [],
    warnings,
    decoded: { note: LLPIN_NOTE },
  };
}
