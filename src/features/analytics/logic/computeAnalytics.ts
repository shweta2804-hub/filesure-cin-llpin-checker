import type { ValidationResult } from '../../../types/validation';
import type {
  AnalyticsSummary,
  ComputeAnalyticsOptions,
  DistributionItem,
  ErrorFrequencyItem,
} from './analyticsTypes';

function increment(map: Map<string, number>, key: string): void {
  map.set(key, (map.get(key) ?? 0) + 1);
}

function toDistribution(
  map: Map<string, number>,
  keyFn: (key: string) => string = (key) => key
): DistributionItem[] {
  return [...map.entries()].map(([key, count]) => ({
    key,
    label: keyFn(key),
    count,
  }));
}

export function computeAnalytics(
  results: readonly ValidationResult[],
  options: ComputeAnalyticsOptions = {}
): AnalyticsSummary {
  const scoped = options.scopeFilter ? results.filter(options.scopeFilter) : [...results];

  const totals = {
    entries: scoped.length,
    valid: scoped.filter((result) => result.isValid).length,
    invalid: scoped.filter((result) => !result.isValid).length,
    cin: scoped.filter((result) => result.identifierType === 'CIN').length,
    llpin: scoped.filter((result) => result.identifierType === 'LLPIN').length,
    unknownType: scoped.filter((result) => result.identifierType === 'UNKNOWN').length,
    duplicates: scoped.filter((result) => result.errors.some((error) => error.code === 'DUPLICATE'))
      .length,
    blankLinesSkipped: options.blankLinesSkipped ?? 0,
  };

  const withErrors = scoped.filter((result) => result.errors.length > 0).length;
  const withWarnings = scoped.filter((result) => result.warnings.length > 0).length;

  const quality = {
    withErrors,
    withWarnings,
    errorRatePercent: totals.entries === 0 ? null : (withErrors / totals.entries) * 100,
    warningRatePercent: totals.entries === 0 ? null : (withWarnings / totals.entries) * 100,
  };

  const typeMap = new Map<string, number>();
  for (const result of scoped) {
    increment(typeMap, result.identifierType);
  }
  const byType = [
    { key: 'CIN', label: 'CIN', count: typeMap.get('CIN') ?? 0 },
    { key: 'LLPIN', label: 'LLPIN', count: typeMap.get('LLPIN') ?? 0 },
    { key: 'UNKNOWN', label: 'Unknown', count: typeMap.get('UNKNOWN') ?? 0 },
  ];

  const seen = new Set<string>();
  const uniqueScoped = scoped.filter((result) => {
    if (seen.has(result.normalizedInput)) {
      return false;
    }
    seen.add(result.normalizedInput);
    return true;
  });

  const listingMap = new Map<string, number>();
  const stateMap = new Map<string, number>();
  const decadeMap = new Map<string, number>();
  const classificationMap = new Map<string, number>();

  for (const result of uniqueScoped) {
    if (result.identifierType !== 'CIN' || !result.isValid) {
      continue;
    }

    const decoded = result.decoded;
    increment(listingMap, decoded.listingStatus ?? 'Unknown');

    const stateLabel =
      decoded.stateName && decoded.stateCode
        ? `${decoded.stateCode} — ${decoded.stateName}`
        : 'Unrecognised';
    increment(stateMap, stateLabel);

    if (decoded.incorporationYear !== undefined) {
      const decade = Math.floor(decoded.incorporationYear / 10) * 10;
      increment(decadeMap, String(decade));
    }

    const classificationLabel =
      decoded.companyType && decoded.companyTypeCode
        ? `${decoded.companyTypeCode} — ${decoded.companyType}`
        : 'Unrecognised classification';
    increment(classificationMap, classificationLabel);
  }

  const byListingStatus = toDistribution(listingMap);
  const byState = toDistribution(stateMap).sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );
  const byDecade = [...decadeMap.entries()]
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([key, count]) => ({
      key,
      label: `${key}s`,
      count,
    }));
  const byClassification = toDistribution(classificationMap).sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );

  const errorMap = new Map<string, { count: number; entries: Set<number> }>();
  for (const result of scoped) {
    for (const error of result.errors as { code: string }[]) {
      const existing = errorMap.get(error.code) ?? { count: 0, entries: new Set<number>() };
      existing.count += 1;
      existing.entries.add(result.lineNumber);
      errorMap.set(error.code, existing);
    }
  }

  const errorFrequency: ErrorFrequencyItem[] = [...errorMap.entries()]
    .map(([code, value]) => ({
      code,
      count: value.count,
      entriesAffected: value.entries.size,
    }))
    .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));

  return {
    totals,
    quality,
    byType,
    byListingStatus,
    byState,
    byDecade,
    byClassification,
    errorFrequency,
  };
}
