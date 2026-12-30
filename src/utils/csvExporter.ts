import type { ValidationResult } from '../types/validation';
import { isCinResult, isLlpinResult } from '../types/validation';

const COLUMNS = [
  'Line',
  'Original Identifier',
  'Normalized Identifier',
  'Identifier Type',
  'Validation Status',
  'Listing Status',
  'Industry Code',
  'State Code',
  'State Name',
  'Incorporation Year',
  'Classification Code',
  'Classification',
  'Registration Number',
  'Verification Level',
  'Errors',
  'Warnings',
];

const NOT_APPLICABLE = 'Not applicable';
const NOT_ENCODED = 'Not encoded in LLPIN';

const DANGEROUS_PREFIX = /^[=+\-@]/;

/**
 * Escape a CSV field per RFC 4180.
 *
 * Wrap fields containing comma, double quote, newline, or carriage return in
 * double quotes, and double any internal double quotes.
 */
export function escapeCsvField(field: string): string {
  const value = String(field ?? '');
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Protect against spreadsheet formula injection.
 *
 * If a field begins with =, +, -, or @, prefix with a single quote in the CSV
 * output only. This prevents Excel/LibreOffice from interpreting the value as
 * a formula.
 */
export function protectFormula(field: string): string {
  const value = String(field ?? '');
  if (DANGEROUS_PREFIX.test(value)) {
    return `'${value}`;
  }
  return value;
}

/**
 * Generate a filename with the current date: filesure-cin-llpin-results-YYYY-MM-DD.csv
 */
export function getCsvFilename(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `filesure-cin-llpin-results-${yyyy}-${mm}-${dd}.csv`;
}

/**
 * Extract row data from a validation result for CSV export.
 */
function rowForResult(result: ValidationResult): string[] {
  const line = String(result.lineNumber);
  const original = result.originalInput;
  const normalized = result.normalizedInput;
  const type = result.identifierType;
  const status = result.errors.some((e) => e.code === 'DUPLICATE')
    ? 'Duplicate'
    : result.isValid
      ? 'Valid'
      : 'Invalid';
  const verificationLevel = result.verificationLevel;

  let listingStatus = '';
  let industryCode = '';
  let stateCode = '';
  let stateName = '';
  let incorporationYear = '';
  let classificationCode = '';
  let classification = '';
  let registrationNumber = '';

  if (isCinResult(result)) {
    const d = result.decoded;
    listingStatus = d.listingStatus ?? NOT_APPLICABLE;
    industryCode = d.industryCode ?? NOT_APPLICABLE;
    stateCode = d.stateCode ?? NOT_APPLICABLE;
    stateName = d.stateName ?? NOT_APPLICABLE;
    incorporationYear =
      d.incorporationYear !== undefined ? String(d.incorporationYear) : NOT_APPLICABLE;
    classificationCode = d.companyTypeCode ?? NOT_APPLICABLE;
    classification = d.companyType ?? NOT_APPLICABLE;
    registrationNumber = d.registrationNumber ?? NOT_APPLICABLE;
  } else if (isLlpinResult(result)) {
    if (result.isValid) {
      listingStatus = NOT_ENCODED;
      industryCode = NOT_ENCODED;
      stateCode = NOT_ENCODED;
      stateName = NOT_ENCODED;
      incorporationYear = NOT_ENCODED;
      classificationCode = NOT_ENCODED;
      classification = NOT_ENCODED;
      registrationNumber = NOT_ENCODED;
    } else {
      listingStatus = NOT_APPLICABLE;
      industryCode = NOT_APPLICABLE;
      stateCode = NOT_APPLICABLE;
      stateName = NOT_APPLICABLE;
      incorporationYear = NOT_APPLICABLE;
      classificationCode = NOT_APPLICABLE;
      classification = NOT_APPLICABLE;
      registrationNumber = NOT_APPLICABLE;
    }
  } else {
    // UNKNOWN type
    listingStatus = NOT_APPLICABLE;
    industryCode = NOT_APPLICABLE;
    stateCode = NOT_APPLICABLE;
    stateName = NOT_APPLICABLE;
    incorporationYear = NOT_APPLICABLE;
    classificationCode = NOT_APPLICABLE;
    classification = NOT_APPLICABLE;
    registrationNumber = NOT_APPLICABLE;
  }

  const errors = result.errors.map((e) => e.message).join('; ');
  const warnings = result.warnings.map((w) => w.message).join('; ');

  return [
    line,
    original,
    normalized,
    type,
    status,
    listingStatus,
    industryCode,
    stateCode,
    stateName,
    incorporationYear,
    classificationCode,
    classification,
    registrationNumber,
    verificationLevel,
    errors,
    warnings,
  ];
}

/**
 * Generate CSV content (with UTF-8 BOM) from validation results.
 *
 * Pure function. No DOM dependencies.
 */
export function generateCsv(results: ValidationResult[]): string {
  const rows: string[] = [];

  // Header
  rows.push(COLUMNS.map(escapeCsvField).join(','));

  // Data rows
  for (const result of results) {
    const fields = rowForResult(result).map((f) => escapeCsvField(protectFormula(f)));
    rows.push(fields.join(','));
  }

  return `\uFEFF${rows.join('\n')}`;
}

/**
 * Trigger a CSV download for the given results.
 *
 * Uses a Blob and object URL, then revokes the URL. Requires DOM (browser).
 */
export function downloadCsv(results: ValidationResult[], filename?: string): void {
  const csv = generateCsv(results);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename ?? getCsvFilename();
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  URL.revokeObjectURL(url);
}
