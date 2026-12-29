import type { ValidationErrorCode, ValidationWarningCode } from '../types/validation';

/**
 * Human-readable validation messages keyed by error/warning code.
 *
 * Every message lives here; logic must never inline strings. Messages are
 * specific: they include expected vs actual values, positions found, and
 * segments so users can correct their input.
 */

const MESSAGES: Record<
  ValidationErrorCode | ValidationWarningCode,
  (params: Record<string, string>) => string
> = {
  EMPTY_INPUT: () => 'The input is empty. Enter one CIN or LLPIN identifier per line.',

  INVALID_LENGTH: ({ expected, actual }) =>
    `The CIN must be 21 characters. This entry has ${actual} characters (expected ${expected}).`,

  INVALID_CHARACTERS: ({ position, found }) =>
    `Position ${position} contains an invalid character '${found}'. CINs may only contain uppercase letters (A-Z) and digits (0-9).`,

  INVALID_LISTING_STATUS: ({ found }) =>
    `Position 1 must be L (listed) or U (unlisted). Found '${found}'.`,

  INVALID_INDUSTRY_CODE: () => 'The industry code (positions 2-6) must be exactly 5 characters.',

  INVALID_STATE_CODE: ({ code }) =>
    `The state code '${code}' is not a valid two-letter Indian state or union territory code.`,

  UNKNOWN_STATE_CODE: ({ code }) =>
    `The state code '${code}' is not in the app's reference list of Indian states and union territories. The format is valid, but the state could not be decoded.`,

  INVALID_YEAR_FORMAT: () => 'The year of incorporation (positions 9-12) must be exactly 4 digits.',

  YEAR_TOO_EARLY: ({ year, minimum }) =>
    `The incorporation year ${year} is before the earliest plausible year ${minimum}.`,

  YEAR_IN_FUTURE: ({ year, current }) =>
    `The incorporation year ${year} is in the future (current year is ${current}).`,

  INVALID_CLASSIFICATION_FORMAT: () =>
    'The company classification code (positions 13-15) must be exactly 3 uppercase letters (A-Z).',

  INVALID_REGISTRATION_NUMBER: () =>
    'The registration number (positions 16-21) must be exactly 6 digits.',

  INVALID_LLPIN_FORMAT: () =>
    'The LLPIN must match the format AAA-1234: three uppercase letters, a hyphen, and four digits (7 characters total).',

  INVALID_LLPIN_SEPARATOR: () =>
    'The LLPIN separator must be a single hyphen between the three letters and four digits (e.g. AAA-1234).',

  UNKNOWN_TYPE: ({ length, chars }) =>
    `Could not identify the identifier type. Observed ${length} character(s): '${chars}'. A CIN is 21 characters starting with L or U; an LLPIN is AAA-1234.`,

  INTERNAL_WHITESPACE: () =>
    'Internal whitespace (spaces or tabs within the identifier) is not allowed. Leading and trailing spaces are ignored automatically.',

  DUPLICATE: ({ firstLine }) =>
    `Duplicate of the identifier on line ${firstLine}. Only the first occurrence is validated.`,

  MAX_INPUT_EXCEEDED: ({ limitType, limit }) =>
    `Input limit exceeded: more than ${limit} ${limitType}. Please reduce the input and try again.`,

  UNKNOWN_CLASSIFICATION: ({ code }) =>
    `The classification code '${code}' is not in the app's reference list. The format is valid, but the classification could not be decoded.`,

  UNKNOWN_INDUSTRY_CODE: ({ code }) =>
    `The industry code '${code}' is not recognised by the app. The format is valid.`,

  STRUCTURAL_ONLY: () =>
    'Structural validation only: this checks format and segments, not whether the entity is registered, active, or compliant. Verify on the MCA portal.',

  LLPIN_NOT_DECODABLE: () =>
    'LLPIN structure does not encode state, year, or entity type. Verify on the MCA portal.',
};

export function getValidationMessage(
  code: ValidationErrorCode | ValidationWarningCode,
  params: Record<string, string> = {}
): string {
  const render = MESSAGES[code];
  if (!render) {
    return `Validation issue: ${code}`;
  }
  return render(params);
}

export function formatMessage(
  code: ValidationErrorCode | ValidationWarningCode,
  params: Record<string, string>
): string {
  return getValidationMessage(code, params);
}
