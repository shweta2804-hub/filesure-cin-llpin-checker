import { useMemo, useState } from 'react';
import { computeAnalytics } from '../features/analytics/logic/computeAnalytics';
import { DistributionChart } from './DistributionChart';
import { ErrorFrequencyTable } from './ErrorFrequencyTable';
import { KpiTile } from './KpiTile';
import { StructuralDisclaimer } from './StructuralDisclaimer';
import type { BulkValidationReport, ValidationResult } from '../types/validation';

interface AnalyticsDashboardProps {
  report: BulkValidationReport | null;
  filteredResults?: ValidationResult[];
}

export function AnalyticsDashboard({ report, filteredResults }: AnalyticsDashboardProps) {
  const [applyFilters, setApplyFilters] = useState(false);
  const analytics = useMemo(() => {
    if (!report || report.results.length === 0) {
      return null;
    }
    const scoped = applyFilters && filteredResults ? filteredResults : report.results;
    return computeAnalytics(scoped, { blankLinesSkipped: report.summary.blankLinesSkipped });
  }, [report, applyFilters, filteredResults]);

  if (!report || report.results.length === 0 || !analytics) {
    return <p className="text-sm text-text-muted">No identifiers found</p>;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text">Analytics</h2>
        <label className="flex items-center gap-2 text-sm text-text-muted">
          <input
            type="checkbox"
            checked={applyFilters}
            onChange={(event) => setApplyFilters(event.target.checked)}
          />
          Apply table filters to analytics
        </label>
      </div>
      {applyFilters && <p className="text-sm text-text-muted">Showing filtered results</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <KpiTile label="Entries" value={analytics.totals.entries} />
        <KpiTile label="Valid" value={analytics.totals.valid} />
        <KpiTile label="Invalid" value={analytics.totals.invalid} />
        <KpiTile label="CIN" value={analytics.totals.cin} />
        <KpiTile label="LLPIN" value={analytics.totals.llpin} />
        <KpiTile label="Unknown" value={analytics.totals.unknownType} />
        <KpiTile label="Duplicates" value={analytics.totals.duplicates} />
        <KpiTile label="Blank skipped" value={analytics.totals.blankLinesSkipped} />
      </div>
      <p className="text-sm text-text-muted">
        Data quality: {analytics.quality.withErrors} with errors, {analytics.quality.withWarnings}{' '}
        with warnings.
      </p>
      <DistributionChart
        title="By type"
        items={analytics.byType}
        total={analytics.totals.entries}
        emptyMessage="No identifiers to chart"
      />
      <DistributionChart
        title="By listing status"
        items={analytics.byListingStatus}
        total={analytics.totals.valid}
        emptyMessage="No valid CIN results to chart"
      />
      <DistributionChart
        title="By state"
        items={analytics.byState}
        total={analytics.totals.valid}
        emptyMessage="No valid CIN results to chart"
      />
      <DistributionChart
        title="By decade"
        items={analytics.byDecade}
        total={analytics.totals.valid}
        emptyMessage="No valid CIN results to chart"
      />
      <DistributionChart
        title="By classification"
        items={analytics.byClassification}
        total={analytics.totals.valid}
        emptyMessage="No valid CIN results to chart"
      />
      <section className="card p-4">
        <h3 className="text-base font-semibold text-text">Error frequency</h3>
        <ErrorFrequencyTable items={analytics.errorFrequency} />
      </section>
      <StructuralDisclaimer variant="inline" />
    </section>
  );
}
