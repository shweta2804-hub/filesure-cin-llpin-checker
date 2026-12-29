import type { IdentifierType, VerificationLevel } from './identifier';

export type ValidationSegment =
  | 'LENGTH'
  | 'LISTING'
  | 'INDUSTRY'
  | 'STATE'
  | 'YEAR'
  | 'CLASSIFICATION'
  | 'REGISTRATION'
  | 'SEPARATOR'
  | 'GENERAL';

export type ValidationErrorCode =
  | 'EMPTY_INPUT'
  | 'INVALID_LENGTH'
  | 'INVALID_CHARACTERS'
  | 'INVALID_LISTING_STATUS'
  | 'INVALID_INDUSTRY_CODE'
  | 'INVALID_STATE_CODE'
  | 'UNKNOWN_STATE_CODE'
  | 'INVALID_YEAR_FORMAT'
  | 'YEAR_TOO_EARLY'
  | 'YEAR_IN_FUTURE'
  | 'INVALID_CLASSIFICATION_FORMAT'
  | 'INVALID_REGISTRATION_NUMBER'
  | 'INVALID_LLPIN_FORMAT'
  | 'INVALID_LLPIN_SEPARATOR'
  | 'UNKNOWN_TYPE'
  | 'INTERNAL_WHITESPACE'
  | 'DUPLICATE'
  | 'MAX_INPUT_EXCEEDED';

export type ValidationWarningCode =
  | 'UNKNOWN_CLASSIFICATION'
  | 'UNKNOWN_INDUSTRY_CODE'
  | 'UNKNOWN_STATE_CODE'
  | 'STRUCTURAL_ONLY'
  | 'LLPIN_NOT_DECODABLE';

export interface ValidationError {
  code: ValidationErrorCode;
  segment?: ValidationSegment;
  message: string;
}

export interface ValidationWarning {
  code: ValidationWarningCode;
  message: string;
}

export interface BaseResult {
  lineNumber: number;
  originalInput: string;
  normalizedInput: string;
  verificationLevel: VerificationLevel;
  warnings: ValidationWarning[];
}

export interface CinDecoded {
  listingStatusCode: 'L' | 'U';
  listingStatus: 'Listed' | 'Unlisted';
  industryCode: string;
  stateCode: string;
  stateName: string | null;
  incorporationYear: number;
  companyTypeCode: string;
  companyType: string | null;
  registrationNumber: string;
}

export interface CinValidResult extends BaseResult {
  identifierType: 'CIN';
  isValid: true;
  errors: [];
  decoded: CinDecoded;
}

export interface CinInvalidResult extends BaseResult {
  identifierType: 'CIN';
  isValid: false;
  errors: ValidationError[];
  decoded: Partial<CinDecoded>;
}

export interface LlpinValidResult extends BaseResult {
  identifierType: 'LLPIN';
  isValid: true;
  errors: [];
  decoded: { note: string };
}

export interface LlpinInvalidResult extends BaseResult {
  identifierType: 'LLPIN';
  isValid: false;
  errors: ValidationError[];
  decoded: Record<string, never>;
}

export interface UnknownResult extends BaseResult {
  identifierType: 'UNKNOWN';
  isValid: false;
  errors: ValidationError[];
  decoded: Record<string, never>;
}

export type ValidationResult =
  CinValidResult | CinInvalidResult | LlpinValidResult | LlpinInvalidResult | UnknownResult;

export interface BulkValidationOptions {
  maxItems?: number;
  maxChars?: number;
}

export interface InputLimitsStatus {
  withinLimits: boolean;
  maxItems: number;
  maxChars: number;
  itemCount: number;
  charCount: number;
}

export interface BulkValidationSummary {
  total: number;
  valid: number;
  invalid: number;
  companies: number;
  llps: number;
  duplicates: number;
  blankLinesSkipped: number;
}

export interface BulkValidationReport {
  results: ValidationResult[];
  summary: BulkValidationSummary;
  inputLimits: InputLimitsStatus;
  limitExceededMessage: string | null;
}

export function isCinResult(result: ValidationResult): result is CinValidResult | CinInvalidResult {
  return result.identifierType === 'CIN';
}

export function isLlpinResult(
  result: ValidationResult
): result is LlpinValidResult | LlpinInvalidResult {
  return result.identifierType === 'LLPIN';
}

export function isUnknownResult(result: ValidationResult): result is UnknownResult {
  return result.identifierType === 'UNKNOWN';
}

export function isValidResult(
  result: ValidationResult
): result is CinValidResult | LlpinValidResult {
  return result.isValid === true;
}

export type IdentifierTypeExported = IdentifierType;
