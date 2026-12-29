import type { ValidationResult } from '../types/validation';
import { validateCin } from './cinValidator';
import { validateLlpin } from './llpinValidator';
import { getValidationMessage } from '../constants/validationMessages';

const CIN_PREFIXES = new Set(['L', 'U']);
const CIN_LENGTH = 21;

/**
 * Detect the identifier type and dispatch to the appropriate validator.
 *
 * Pure function with zero React imports. Receives the normalized (uppercased,
 * trimmed) input and the original input for display.
 */
export function parseIdentifier(
  originalInput: string,
  normalizedInput: string,
  lineNumber: number,
  now?: Date
): ValidationResult {
  // Empty input
  if (normalizedInput.length === 0) {
    return buildUnknownResult(lineNumber, originalInput, normalizedInput, 'EMPTY_INPUT', {});
  }

  const firstChar = normalizedInput[0];

  // CIN candidate: starts with L or U and length is exactly 21
  if (CIN_PREFIXES.has(firstChar) && normalizedInput.length === CIN_LENGTH) {
    return validateCin(originalInput, normalizedInput, lineNumber, now);
  }

  // LLPIN candidate: matches 3 letters + optional hyphen + 4 digits
  if (isLlpinCandidate(normalizedInput)) {
    return validateLlpin(originalInput, normalizedInput, lineNumber);
  }

  // Unknown type
  return buildUnknownResult(lineNumber, originalInput, normalizedInput, 'UNKNOWN_TYPE', {
    length: String(normalizedInput.length),
    chars: normalizedInput,
  });
}

/**
 * Check if a normalized string could be an LLPIN candidate.
 *
 * Accepts: AAA-1234 (with hyphen) or AAA1234 (without hyphen, 7 chars).
 * Anything with internal whitespace is not a candidate (handled elsewhere).
 */
function isLlpinCandidate(normalized: string): boolean {
  const withoutHyphen = normalized.replace(/-/g, '');
  return /^[A-Z]{3}\d{4}$/.test(withoutHyphen) && withoutHyphen.length === 7;
}

function buildUnknownResult(
  lineNumber: number,
  originalInput: string,
  normalizedInput: string,
  code: 'EMPTY_INPUT' | 'UNKNOWN_TYPE',
  params: Record<string, string>
): ValidationResult {
  return {
    lineNumber,
    originalInput,
    normalizedInput,
    verificationLevel: 'STRUCTURAL_ONLY',
    identifierType: 'UNKNOWN',
    isValid: false,
    errors: [
      {
        code,
        segment: 'GENERAL',
        message: getValidationMessage(code, params),
      },
    ],
    warnings: [],
    decoded: {},
  };
}
