import { useMemo, useRef, useState } from 'react';
import { computeAnalytics } from './features/analytics/logic/computeAnalytics';
import { buildReportModel, buildReportText } from './features/reports/logic/buildReportModel';
import { ReportView } from './features/reports/components/ReportView';
import { SegmentExplainer } from './features/segmentExplainer/components/SegmentExplainer';
import { EducationGuide } from './features/education/components/EducationGuide';
import { PrivacyPanel } from './features/privacy/components/PrivacyPanel';
import { parseIdentifier } from './utils/identifierParser';
import { useBulkValidation } from './hooks/useBulkValidation';
import { useCopyToClipboard } from './hooks/useCopyToClipboard';
import { useCsvImport } from './features/csvImport/hooks/useCsvImport';
import { CsvUploadPanel } from './components/CsvUploadPanel';
import { ColumnSelector } from './components/ColumnSelector';
import { CsvPreviewTable } from './components/CsvPreviewTable';
import { ImportStatusAlert } from './components/ImportStatusAlert';
import { ImportSummary } from './components/ImportSummary';
import { SAMPLE_IDENTIFIERS } from './constants/sampleData';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { IdentifierInput } from './components/IdentifierInput';
import { SummaryCards } from './components/SummaryCards';
import { FilterBar } from './components/FilterBar';
import { ResultsTable } from './components/ResultsTable';
import { ResultCard } from './components/ResultCard';
import { Alert } from './components/Alert';
import { EmptyState } from './components/EmptyState';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { FeatureErrorBoundary } from './components/FeatureErrorBoundary';
import { ReferenceSection } from './components/ReferenceSection';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import type { ValidationResult } from './types/validation';

export default function App() {
  const [tab, setTab] = useState<'single' | 'bulk'>('single');
  const [singleInput, setSingleInput] = useState('');
  const [singleResult, setSingleResult] = useState<ValidationResult | null>(null);
  const bulk = useBulkValidation();
  const [sourceKind, setSourceKind] = useState<'typed' | 'csv'>('typed');
  const [includeFileName, setIncludeFileName] = useState(false);
  const [reportModel, setReportModel] = useState<ReturnType<typeof buildReportModel> | null>(null);
  const [reportGeneratedSignature, setReportGeneratedSignature] = useState<string | null>(null);
  const [printError, setPrintError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedMessage, setClearedMessage] = useState<string | null>(null);
  const generateButtonRef = useRef<HTMLButtonElement>(null);
  const clipboard = useCopyToClipboard();

  const analytics = useMemo(() => {
    if (!bulk.report) return null;
    return computeAnalytics(bulk.report.results, {
      blankLinesSkipped: bulk.report.summary.blankLinesSkipped,
    });
  }, [bulk.report]);

  const csvImport = useCsvImport((report) => {
    bulk.setReport(report);
    setSourceKind('csv');
  });
  const sourceFileName = sourceKind === 'csv' ? (csvImport.state?.fileName ?? null) : null;

  const reportSignature = useMemo(() => {
    if (!bulk.report) return null;
    return JSON.stringify({
      summary: bulk.report.summary,
      count: bulk.report.results.length,
      sourceKind,
      sourceFileName,
    });
  }, [bulk.report, sourceKind, sourceFileName]);

  const reportStale = Boolean(
    reportModel && reportSignature && reportSignature !== reportGeneratedSignature
  );

  function generateReport() {
    if (!bulk.report || !analytics) return;
    const source =
      sourceKind === 'csv'
        ? { kind: 'csv' as const, fileName: sourceFileName }
        : { kind: 'typed' as const };
    const model = buildReportModel(bulk.report, analytics, { includeFileName, source });
    setReportModel(model);
    setReportGeneratedSignature(reportSignature);
    setPrintError(null);
  }

  function handlePrint() {
    try {
      window.print();
    } catch {
      setPrintError(
        "Printing is not available in this browser. Use Copy report as text or your browser's menu to print."
      );
    }
  }

  function handleCopyReport() {
    if (!reportModel) return;
    void clipboard.copy(buildReportText(reportModel));
  }

  function closeReport() {
    setReportModel(null);
    generateButtonRef.current?.focus();
  }

  function clearAllData() {
    setSingleInput('');
    setSingleResult(null);
    bulk.clear();
    csvImport.removeFile();
    setSourceKind('typed');
    setReportModel(null);
    setReportGeneratedSignature(null);
    setConfirmClear(false);
    setClearedMessage('All data on this page has been cleared.');
  }

  function validateSingle() {
    setSingleResult(parseIdentifier(singleInput, singleInput.trim().toUpperCase(), 1));
  }

  function clearSingle() {
    setSingleInput('');
    setSingleResult(null);
  }

  function loadSample() {
    bulk.setRawInput(SAMPLE_IDENTIFIERS);
  }

  const [sampleCin, setSampleCin] = useState<string | null>(null);

  function loadSampleCin() {
    setSampleCin('L17110MH1973PLC019786');
  }

  function clearSampleCin() {
    setSampleCin(null);
  }

  function validateBulkAll() {
    bulk.validate();
    setSourceKind('typed');
  }

  return (
    <div className="min-h-screen bg-background text-text">
      <Header />
      <Hero />
      <main id="validator" className="mx-auto max-w-6xl px-4 pb-10">
        <nav className="mb-6 flex gap-2">
          <button
            type="button"
            className={`btn ${tab === 'single' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('single')}
          >
            Single Validation
          </button>
          <button
            type="button"
            className={`btn ${tab === 'bulk' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('bulk')}
          >
            Bulk Validation
          </button>
        </nav>

        {tab === 'single' ? (
          <section className="space-y-4">
            <IdentifierInput
              value={singleInput}
              onChange={setSingleInput}
              onValidate={validateSingle}
              onClear={clearSingle}
              count={singleInput.trim() ? 1 : 0}
              variant="single"
            />
            {singleResult && (
              <div className="card p-4">
                <p>Type: {singleResult.identifierType}</p>
                <p>Status: {singleResult.isValid ? 'Valid' : 'Invalid'}</p>
                <p>Original: {singleResult.originalInput}</p>
                <p>Normalized: {singleResult.normalizedInput}</p>
                {singleResult.identifierType === 'CIN' && singleResult.isValid && (
                  <div>
                    <p>Listing: {singleResult.decoded.listingStatus}</p>
                    <p>Industry: {singleResult.decoded.industryCode}</p>
                    <p>
                      State: {singleResult.decoded.stateCode} {singleResult.decoded.stateName}
                    </p>
                    <p>Year: {singleResult.decoded.incorporationYear}</p>
                    <p>Type: {singleResult.decoded.companyType}</p>
                    <p>Reg: {singleResult.decoded.registrationNumber}</p>
                  </div>
                )}
                {singleResult.errors.map((error, index) => (
                  <p key={index} className="text-error">
                    {error.message}
                  </p>
                ))}
                {singleResult.warnings.map((warning, index) => (
                  <p key={index} className="text-warning">
                    {warning.message}
                  </p>
                ))}
              </div>
            )}
            {singleResult && singleResult.identifierType === 'CIN' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={loadSampleCin}
                    disabled={sampleCin !== null}
                  >
                    Use sample CIN
                  </button>
                  {sampleCin && (
                    <button type="button" className="btn btn-tertiary" onClick={clearSampleCin}>
                      Clear sample
                    </button>
                  )}
                </div>
                <FeatureErrorBoundary
                  featureId="segmentExplainer"
                  fallbackMessage="The segment explainer encountered an error. Validation results remain available."
                >
                  <SegmentExplainer cinInput={sampleCin ?? singleInput} />
                </FeatureErrorBoundary>
              </div>
            )}
          </section>
        ) : (
          <section className="space-y-4">
            <IdentifierInput
              value={bulk.rawInput}
              onChange={bulk.setRawInput}
              onValidate={validateBulkAll}
              onClear={bulk.clear}
              onLoadSample={loadSample}
              count={bulk.rawInput.split(/\r?\n/).filter((line) => line.trim()).length}
              limitMessage={bulk.report?.limitExceededMessage}
            />
            <CsvUploadPanel
              fileName={csvImport.state?.fileName ?? null}
              fileSize={csvImport.state?.fileSize ?? null}
              onFileSelect={csvImport.selectFile}
              onRemove={csvImport.removeFile}
            />
            {csvImport.state && (
              <FeatureErrorBoundary
                featureId="csvImport"
                fallbackMessage="CSV import encountered an error. Remove the file and try again."
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <ColumnSelector
                      columns={csvImport.state.columns}
                      selectedColumn={csvImport.state.selectedColumn}
                      onChange={csvImport.updateColumn}
                    />
                    <label className="flex items-center gap-2 text-sm text-text-muted">
                      <select
                        value={csvImport.state.delimiter}
                        onChange={(event) => csvImport.updateDelimiter(event.target.value)}
                        className="input input-sm"
                        aria-label="Delimiter override"
                      >
                        <option value=",">Comma (,)</option>
                        <option value=";">Semicolon (;)</option>
                        <option value="\t">Tab</option>
                        <option value="|">Pipe (|)</option>
                      </select>
                    </label>
                    <label className="flex items-center gap-2 text-sm text-text-muted cursor-pointer">
                      <input
                        type="checkbox"
                        checked={csvImport.state.hasHeader}
                        onChange={(event) => csvImport.updateHeader(event.target.checked)}
                        className="form-checkbox"
                      />
                      First row is a header
                    </label>
                  </div>
                  <CsvPreviewTable
                    rows={csvImport.state.previewRows}
                    rowNumbers={csvImport.state.sourceRowNumbers}
                    selectedColumn={csvImport.state.selectedColumn}
                  />
                  <ImportStatusAlert message={csvImport.state.parseError} />
                  {csvImport.state.nullByteWarning && (
                    <ImportStatusAlert message="The file contains null bytes and may not be readable as text." />
                  )}
                  {csvImport.state.replacementWarning && (
                    <ImportStatusAlert message="Some characters could not be read. Save the file as UTF-8 CSV and try again." />
                  )}
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={csvImport.validateSelected}
                    disabled={csvImport.state.loading}
                  >
                    {csvImport.state.loading ? 'Validating…' : 'Validate selected column'}
                  </button>
                </div>
              </FeatureErrorBoundary>
            )}
            {csvImport.state && (
              <ImportSummary
                state={{
                  fileName: csvImport.state.fileName,
                  fileSize: csvImport.state.fileSize,
                  delimiter: csvImport.state.delimiter,
                  hasHeader: csvImport.state.hasHeader,
                  totalDataRows: csvImport.state.totalDataRows,
                  blankLinesSkipped: csvImport.state.blankLinesSkipped,
                  rowsBeyondLimit: csvImport.state.rowsBeyondLimit,
                  truncatedRows: csvImport.state.truncatedRows,
                  nullByteWarning: csvImport.state.nullByteWarning,
                  replacementWarning: csvImport.state.replacementWarning,
                  parseError: csvImport.state.parseError,
                  status: csvImport.state.status,
                  loading: csvImport.state.loading,
                }}
              />
            )}
            {bulk.report && <SummaryCards summary={bulk.report.summary} />}
            {bulk.report && (
              <FeatureErrorBoundary featureId="analytics">
                <AnalyticsDashboard report={bulk.report} filteredResults={bulk.visibleRows} />
              </FeatureErrorBoundary>
            )}
            {bulk.report?.limitExceededMessage && (
              <Alert variant="error">{bulk.report.limitExceededMessage}</Alert>
            )}
            {bulk.report && bulk.report.results.length > 0 && (
              <>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    ref={generateButtonRef}
                    className="btn btn-primary"
                    disabled={!bulk.report}
                    onClick={generateReport}
                  >
                    Generate report
                  </button>
                  {reportStale && (
                    <p className="text-sm text-warning">
                      The results changed after this report was generated. Regenerate to update.
                    </p>
                  )}
                </div>
                {reportModel && (
                  <FeatureErrorBoundary
                    featureId="reports"
                    fallbackMessage="The report view encountered an error. Generate a new report to continue."
                  >
                    <ReportView
                      model={reportModel}
                      includeFileName={includeFileName}
                      onIncludeFileNameChange={(value) => {
                        setIncludeFileName(value);
                        generateReport();
                      }}
                      onPrint={handlePrint}
                      onCopy={handleCopyReport}
                      onClose={closeReport}
                      printError={printError}
                    />
                  </FeatureErrorBoundary>
                )}
                <FilterBar
                  search={bulk.search}
                  statusFilter={bulk.statusFilter}
                  typeFilter={bulk.typeFilter}
                  onSearchChange={bulk.setSearch}
                  onStatusFilterChange={bulk.setStatusFilter}
                  onTypeFilterChange={bulk.setTypeFilter}
                />
                <p className="text-sm text-text-muted">
                  Showing {bulk.visibleRows.length} of {bulk.report.results.length}
                </p>
                <div className="hidden md:block">
                  <ResultsTable
                    rows={bulk.visibleRows}
                    sortKey={bulk.sortKey}
                    sortDirection={bulk.sortDirection}
                    expandedIds={bulk.expandedIds}
                    onToggleSort={bulk.toggleSort}
                    onToggleExpanded={bulk.toggleExpanded}
                    onCopy={clipboard.copy}
                  />
                </div>
                <div className="grid gap-3 md:hidden">
                  {bulk.visibleRows.map((row) => (
                    <ResultCard
                      key={row.lineNumber}
                      result={row}
                      expanded={bulk.expandedIds.has(row.lineNumber)}
                      onToggle={() => bulk.toggleExpanded(row.lineNumber)}
                      onCopy={clipboard.copy}
                    />
                  ))}
                </div>
                <div className="flex gap-2">
                  <button type="button" className="btn btn-secondary" onClick={bulk.exportCsv}>
                    Export CSV
                  </button>
                </div>
              </>
            )}
            {bulk.report && bulk.report.results.length === 0 && (
              <EmptyState title="No results" description="Enter identifiers and validate them." />
            )}
          </section>
        )}

        <div className="mt-8 text-xs text-text-muted">
          FileSure performs structural validation only. It does not verify whether a company or LLP
          exists, is active, or is compliant with MCA records. Official verification requires
          checking MCA records.
        </div>
      </main>
      <FeatureErrorBoundary
        featureId="education"
        fallbackMessage="The education guide encountered an error."
      >
        <EducationGuide />
      </FeatureErrorBoundary>
      <FeatureErrorBoundary
        featureId="privacy"
        fallbackMessage="The privacy panel encountered an error."
      >
        <PrivacyPanel
          onClearAll={() => setConfirmClear(true)}
          confirmClear={confirmClear}
          onConfirmClear={clearAllData}
          onCancelClear={() => setConfirmClear(false)}
          clearedMessage={clearedMessage}
        />
      </FeatureErrorBoundary>
      <ReferenceSection />
      <AboutSection />
      <Footer />
    </div>
  );
}
