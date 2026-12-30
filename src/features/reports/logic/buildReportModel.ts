import type { BulkValidationReport } from '../../../types/validation';
import type { AnalyticsSummary } from '../../analytics/logic/analyticsTypes';
import type { ValidationResult } from '../../../types/validation';
import { formatTimestamp } from '../../../utils/format';
import { protectFormula } from '../../../utils/csvExporter';

export interface ReportRow {
  readonly line: number;
  readonly identifier: string;
  readonly original: string | null;
  readonly type: string;
  readonly status: 'Valid' | 'Invalid' | 'Duplicate';
  readonly keyFields: readonly { readonly label: string; readonly value: string }[];
  readonly errorCodes: readonly string[];
  readonly warningCodes: readonly string[];
}

export interface ReportModel {
  readonly title: 'CIN & LLPIN Validation Report';
  readonly generatedAt: string;
  readonly source:
    { readonly kind: 'typed' } | { readonly kind: 'csv'; readonly fileName: string | null };
  readonly summary: AnalyticsSummary['totals'] & { readonly errorRatePercent: number | null };
  readonly distributions: {
    readonly byType: AnalyticsSummary['byType'];
    readonly byListingStatus: AnalyticsSummary['byListingStatus'];
    readonly byDecade: AnalyticsSummary['byDecade'];
  };
  readonly rows: readonly ReportRow[];
  readonly disclaimer: string;
}

export interface BuildReportOptions {
  readonly includeFileName?: boolean;
  readonly source?:
    { readonly kind: 'typed' } | { readonly kind: 'csv'; readonly fileName: string | null };
}

const DISCLAIMER =
  'This tool checks structure and format only. It does not confirm that a company or LLP is registered, active, or compliant with the Ministry of Corporate Affairs. To verify registration status, check the MCA portal directly.';

function truncateIdentifier(value: string): string {
  return value.length > 64 ? `${value.slice(0, 64)}…` : value;
}

export function buildReportModel(
  report: BulkValidationReport,
  analytics: AnalyticsSummary,
  options: BuildReportOptions = {}
): ReportModel {
  const includeFileName = options.includeFileName ?? false;
  const source =
    options.source?.kind === 'csv'
      ? {
          kind: 'csv' as const,
          fileName: includeFileName ? (options.source.fileName ?? null) : null,
        }
      : { kind: 'typed' as const };

  const rows: ReportRow[] = report.results.map((result: ValidationResult) => {
    const isDuplicate = result.errors.some((error) => error.code === 'DUPLICATE');
    const status: ReportRow['status'] = isDuplicate
      ? 'Duplicate'
      : result.isValid
        ? 'Valid'
        : 'Invalid';
    const keyFields: { label: string; value: string }[] = [];

    if (result.identifierType === 'CIN' && result.isValid) {
      keyFields.push(
        { label: 'Listing', value: result.decoded.listingStatus },
        { label: 'Industry', value: result.decoded.industryCode },
        {
          label: 'State',
          value: `${result.decoded.stateCode} ${result.decoded.stateName ?? ''}`.trim(),
        },
        { label: 'Year', value: String(result.decoded.incorporationYear) },
        { label: 'Type', value: result.decoded.companyType ?? result.decoded.companyTypeCode },
        { label: 'Registration', value: result.decoded.registrationNumber }
      );
    }

    return {
      line: result.lineNumber,
      identifier: truncateIdentifier(result.normalizedInput),
      original: result.originalInput === result.normalizedInput ? null : result.originalInput,
      type: result.identifierType,
      status,
      keyFields,
      errorCodes: result.errors.map((error) => error.code),
      warningCodes: result.warnings.map((warning) => warning.code),
    };
  });

  return {
    title: 'CIN & LLPIN Validation Report',
    generatedAt: formatTimestamp(new Date()),
    source,
    summary: {
      ...analytics.totals,
      errorRatePercent: analytics.quality.errorRatePercent,
    },
    distributions: {
      byType: analytics.byType,
      byListingStatus: analytics.byListingStatus,
      byDecade: analytics.byDecade,
    },
    rows,
    disclaimer: DISCLAIMER,
  };
}

export function buildReportText(model: ReportModel): string {
  const lines: string[] = [];
  lines.push(model.title);
  lines.push(`Generated at: ${model.generatedAt}`);
  lines.push(
    `Source: ${
      model.source.kind === 'typed'
        ? 'Typed input'
        : `Imported file: ${protectFormula(model.source.fileName ?? '(name withheld)')}`
    }`
  );
  lines.push('');
  lines.push('Line\tIdentifier\tType\tStatus\tErrors\tWarnings');
  for (const row of model.rows) {
    const escape = (value: string) => (/^[=+\-@]/.test(value) ? `'${value}` : value);
    lines.push(
      [
        String(row.line),
        escape(row.identifier),
        row.type,
        row.status,
        escape(row.errorCodes.join('; ')),
        escape(row.warningCodes.join('; ')),
      ].join('\t')
    );
  }
  lines.push('');
  lines.push(model.disclaimer);
  return lines.join('\n');
}
