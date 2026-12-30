import type { ValidationErrorCode, ValidationWarningCode } from '../../../types/validation';

export interface Guidance {
  readonly title: string;
  readonly meaning: string;
  readonly howToFix: string;
  readonly example: string;
  readonly scope: 'structure' | 'reference-list' | 'input';
  readonly sourceRef: string;
  readonly ruleRef: string;
}

export interface GuidanceEntry {
  readonly code: string;
  readonly guidance: Guidance;
}

export interface DeterministicSuggestion {
  readonly trigger: string;
  readonly suggestion: string;
  readonly label: string;
}

export const ERROR_GUIDANCE: Readonly<Record<ValidationErrorCode, Guidance>> = {
  EMPTY_INPUT: {
    title: 'Empty identifier',
    meaning: 'No identifier was provided for validation.',
    howToFix: 'Enter a CIN or LLPIN to validate.',
    example: 'L17110MH1973PLC019786',
    scope: 'input',
    sourceRef: 'docs/validation-specification.md#empty-input',
    ruleRef: 'bulkValidator.validateBulk / identifierParser.parseIdentifier',
  },
  INVALID_LENGTH: {
    title: 'Incorrect length',
    meaning:
      'A CIN must be exactly 21 characters. This check counts every character after trimming and normalizing.',
    howToFix:
      'Count the characters. A CIN has 21 characters: 1 listing character, 5 industry characters, 2 state characters, 4 year characters, 3 classification characters, and 6 registration characters.',
    example: 'L17110MH1973PLC019786 (21 characters)',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#cin',
    ruleRef: 'cinValidator.validateCin length check',
  },
  INVALID_CHARACTERS: {
    title: 'Invalid character',
    meaning:
      'The identifier contains a character that is not an uppercase letter (A-Z) or digit (0-9).',
    howToFix: 'Remove punctuation, spaces, symbols, or lowercase letters. Use only A-Z and 0-9.',
    example: 'L17110MH1973PLC019786',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#cin',
    ruleRef: 'cinValidator.validateCin character class check',
  },
  INVALID_LISTING_STATUS: {
    title: 'Listing status not recognized',
    meaning: 'Position 1 must be L (listed company) or U (unlisted company).',
    howToFix: 'Change the first character to L or U.',
    example: 'L17110MH1973PLC019786',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#cin',
    ruleRef: 'cinValidator.validateCin listing status check',
  },
  INVALID_INDUSTRY_CODE: {
    title: 'Industry code not valid',
    meaning: 'Positions 2-6 must be five alphanumeric characters forming the industry code.',
    howToFix: 'Verify positions 2-6 contain five letters or digits.',
    example: 'L17110MH1973PLC019786',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#cin',
    ruleRef: 'cinValidator.validateCin industry code check',
  },
  INVALID_STATE_CODE: {
    title: 'State code not valid',
    meaning: 'Positions 7-8 must be two uppercase letters (A-Z).',
    howToFix:
      'Confirm positions 7-8 are two uppercase letters matching an Indian state or union territory code.',
    example: 'L17110MH1973PLC019786',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#cin',
    ruleRef: 'cinValidator.validateCin state code check',
  },
  UNKNOWN_STATE_CODE: {
    title: 'State code not in reference list',
    meaning:
      'Positions 7-8 are two uppercase letters, but the code is not in the app’s state reference list. This check uses the app’s reference list. If a code is missing from the list, it may be a limitation of the app rather than a problem with the identifier.',
    howToFix:
      'Verify the state code against an official MCA source. The format is valid even if the app cannot decode it.',
    example: 'L17110MH1973PLC019786',
    scope: 'reference-list',
    sourceRef: 'docs/sources.md',
    ruleRef: 'cinValidator.validateCin state code lookup',
  },
  INVALID_YEAR_FORMAT: {
    title: 'Year format not valid',
    meaning: 'Positions 9-12 must be exactly four digits.',
    howToFix: 'Confirm positions 9-12 are four digits representing the incorporation year.',
    example: 'L17110MH1973PLC019786',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#cin',
    ruleRef: 'cinValidator.validateCin year format check',
  },
  YEAR_TOO_EARLY: {
    title: 'Year too early',
    meaning: 'The incorporation year is earlier than 1850.',
    howToFix: 'Check the year digits at positions 9-12 for a transcription error.',
    example: 'L17110MH1973PLC019786',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#cin',
    ruleRef: 'cinValidator.validateCin year range check',
  },
  YEAR_IN_FUTURE: {
    title: 'Year in the future',
    meaning: 'The incorporation year is after the current year.',
    howToFix: 'Check the year digits at positions 9-12 for a transcription error.',
    example: 'L17110MH1973PLC019786',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#cin',
    ruleRef: 'cinValidator.validateCin year range check',
  },
  INVALID_CLASSIFICATION_FORMAT: {
    title: 'Classification code format not valid',
    meaning: 'Positions 13-15 must be exactly three uppercase letters (A-Z).',
    howToFix: 'Confirm positions 13-15 are three uppercase letters.',
    example: 'L17110MH1973PLC019786',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#cin',
    ruleRef: 'cinValidator.validateCin classification code check',
  },
  INVALID_REGISTRATION_NUMBER: {
    title: 'Registration number not valid',
    meaning: 'Positions 16-21 must be exactly six digits.',
    howToFix: 'Confirm positions 16-21 are six digits.',
    example: 'L17110MH1973PLC019786',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#cin',
    ruleRef: 'cinValidator.validateCin registration number check',
  },
  INVALID_LLPIN_FORMAT: {
    title: 'LLPIN format not valid',
    meaning:
      'An LLPIN must be seven characters: three uppercase letters, a hyphen, and four digits (AAA-1234).',
    howToFix: 'Check that the identifier matches AAA-1234 exactly.',
    example: 'AAA-1234',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#llpin',
    ruleRef: 'llpinValidator.validateLlpin format check',
  },
  INVALID_LLPIN_SEPARATOR: {
    title: 'LLPIN separator not valid',
    meaning: 'Position 4 of an LLPIN must be a hyphen (-).',
    howToFix: 'Insert a hyphen between the three letters and four digits.',
    example: 'AAA-1234',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#llpin',
    ruleRef: 'llpinValidator.validateLlpin separator check',
  },
  UNKNOWN_TYPE: {
    title: 'Identifier type not recognized',
    meaning:
      'The identifier does not match the CIN format (21 characters) or the LLPIN format (AAA-1234).',
    howToFix: 'Confirm the identifier is a CIN or an LLPIN and re-check its length and structure.',
    example: 'L17110MH1973PLC019786 or AAA-1234',
    scope: 'input',
    sourceRef: 'docs/validation-specification.md',
    ruleRef: 'identifierParser.parseIdentifier type detection',
  },
  INTERNAL_WHITESPACE: {
    title: 'Internal whitespace',
    meaning: 'The identifier contains a space or other whitespace between characters.',
    howToFix: 'Remove all spaces and whitespace from within the identifier.',
    example: 'L17110MH1973PLC019786',
    scope: 'input',
    sourceRef: 'docs/validation-specification.md#whitespace',
    ruleRef: 'identifierParser.normalizeLine internal whitespace check',
  },
  DUPLICATE: {
    title: 'Duplicate identifier',
    meaning:
      'This identifier appears earlier in the list at another line. Only the first occurrence counts in summary charts.',
    howToFix: 'Remove the duplicate entry if only unique identifiers should be validated.',
    example: 'L17110MH1973PLC019786 (appears again on a later line)',
    scope: 'input',
    sourceRef: 'docs/validation-specification.md#duplicate-entry',
    ruleRef: 'bulkValidator.validateBulk duplicate detection',
  },
  MAX_INPUT_EXCEEDED: {
    title: 'Input limit exceeded',
    meaning: 'The number of identifiers or total characters exceeds the allowed limit.',
    howToFix: 'Split the list into smaller files or paste fewer identifiers and validate again.',
    example: 'Up to 1,000 identifiers per batch',
    scope: 'input',
    sourceRef: 'docs/upgrade-specification.md#f5-csv-upload',
    ruleRef: 'bulkValidator.validateBulk input limits',
  },
};

export const WARNING_GUIDANCE: Readonly<Record<ValidationWarningCode, Guidance>> = {
  UNKNOWN_CLASSIFICATION: {
    title: 'Classification code not in reference list',
    meaning:
      'Positions 13-15 are three uppercase letters, but the code is not in the app’s classification reference list. This check uses the app’s reference list. If a code is missing from the list, it may be a limitation of the app rather than a problem with the identifier.',
    howToFix:
      'Verify the classification against an official MCA source. The identifier remains structurally valid.',
    example: 'L17110MH1973PLC019786',
    scope: 'reference-list',
    sourceRef: 'docs/sources.md',
    ruleRef: 'cinValidator.validateCin classification code lookup',
  },
  UNKNOWN_INDUSTRY_CODE: {
    title: 'Industry code not in reference list',
    meaning:
      'The industry code is not in the app’s industry reference list. This check uses the app’s reference list. If a code is missing from the list, it may be a limitation of the app rather than a problem with the identifier.',
    howToFix:
      'Verify the industry code against an official MCA source. The identifier remains structurally valid.',
    example: 'L17110MH1973PLC019786',
    scope: 'reference-list',
    sourceRef: 'docs/sources.md',
    ruleRef: 'cinValidator.validateCin industry code lookup',
  },
  UNKNOWN_STATE_CODE: {
    title: 'State code not in reference list',
    meaning:
      'Positions 7-8 are two uppercase letters, but the code is not in the app’s state reference list. This check uses the app’s reference list. If a code is missing from the list, it may be a limitation of the app rather than a problem with the identifier.',
    howToFix:
      'Verify the state code against an official MCA source. The format is valid even if the app cannot decode it.',
    example: 'L17110MH1973PLC019786',
    scope: 'reference-list',
    sourceRef: 'docs/sources.md',
    ruleRef: 'cinValidator.validateCin state code lookup',
  },
  STRUCTURAL_ONLY: {
    title: 'Structural validation only',
    meaning:
      'This result reflects structure and format only. It does not confirm that the company or LLP is registered, active, or compliant with the Ministry of Corporate Affairs.',
    howToFix: 'To verify registration status, check the MCA portal directly.',
    example: 'L17110MH1973PLC019786',
    scope: 'input',
    sourceRef: 'docs/validation-specification.md#conservative-behavior',
    ruleRef: 'verificationLevel.STRUCTURAL_ONLY',
  },
  LLPIN_NOT_DECODABLE: {
    title: 'LLPIN not decodable',
    meaning:
      'An LLPIN is checked for format only. It does not encode state, year, or company type.',
    howToFix: 'No further structural checks are available for an LLPIN.',
    example: 'AAA-1234',
    scope: 'structure',
    sourceRef: 'docs/validation-specification.md#llpin',
    ruleRef: 'llpinValidator.validateLlpin',
  },
};

export function getGuidance(code: string): Guidance | undefined {
  const byError = ERROR_GUIDANCE as Record<string, Guidance>;
  const byWarning = WARNING_GUIDANCE as Record<string, Guidance>;
  return byError[code] ?? byWarning[code];
}

export function allGuidanceCodes(): readonly string[] {
  return [...Object.keys(ERROR_GUIDANCE), ...Object.keys(WARNING_GUIDANCE)];
}
