import type { ValidationResult } from '../../../types/validation';

export interface DistributionItem {
  readonly key: string;
  readonly label: string;
  readonly count: number;
}

export interface ErrorFrequencyItem {
  readonly code: string;
  readonly count: number;
  readonly entriesAffected: number;
}

export interface AnalyticsSummary {
  readonly totals: {
    readonly entries: number;
    readonly valid: number;
    readonly invalid: number;
    readonly cin: number;
    readonly llpin: number;
    readonly unknownType: number;
    readonly duplicates: number;
    readonly blankLinesSkipped: number;
  };
  readonly quality: {
    readonly withErrors: number;
    readonly withWarnings: number;
    readonly errorRatePercent: number | null;
    readonly warningRatePercent: number | null;
  };
  readonly byType: readonly DistributionItem[];
  readonly byListingStatus: readonly DistributionItem[];
  readonly byState: readonly DistributionItem[];
  readonly byDecade: readonly DistributionItem[];
  readonly byClassification: readonly DistributionItem[];
  readonly errorFrequency: readonly ErrorFrequencyItem[];
}

export interface ComputeAnalyticsOptions {
  readonly scopeFilter?: (result: ValidationResult) => boolean;
  readonly blankLinesSkipped?: number;
}
