import { useState } from 'react';
import { parseIdentifier } from './utils/identifierParser';
import { validateBulk } from './utils/bulkValidator';
import { downloadCsv } from './utils/csvExporter';
import type { ValidationResult, BulkValidationReport } from './types/validation';

export default function App() {
  const [tab, setTab] = useState<'single' | 'bulk'>('single');
  const [singleInput, setSingleInput] = useState('');
  const [singleResult, setSingleResult] = useState<ValidationResult | null>(null);
  const [bulkInput, setBulkInput] = useState('');
  const [bulkReport, setBulkReport] = useState<BulkValidationReport | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'valid' | 'invalid'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'CIN' | 'LLPIN' | 'UNKNOWN'>('all');

  function validateSingle() {
    const r = parseIdentifier(singleInput, singleInput.trim().toUpperCase(), 1);
    setSingleResult(r);
  }
  function clearSingle() {
    setSingleInput('');
    setSingleResult(null);
  }
  function validateBulkAll() {
    setBulkReport(validateBulk(bulkInput));
  }
  function clearBulk() {
    setBulkInput('');
    setBulkReport(null);
  }

  const visible = (bulkReport?.results ?? []).filter((r) => {
    if (statusFilter === 'valid' && !r.isValid) return false;
    if (statusFilter === 'invalid' && r.isValid) return false;
    if (typeFilter !== 'all' && r.identifierType !== typeFilter) return false;
    if (
      search &&
      !r.normalizedInput.toLowerCase().includes(search.toLowerCase()) &&
      !r.originalInput.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-background text-text">
      <header className="bg-navy text-white p-4">
        <h1 className="text-xl font-semibold">FileSure</h1>
        <p className="text-sm">CIN & LLPIN Checker</p>
      </header>
      <main className="max-w-5xl mx-auto p-4">
        <nav className="flex gap-2 mb-4">
          <button className="btn btn-primary" onClick={() => setTab('single')}>
            Single Validation
          </button>
          <button className="btn btn-secondary" onClick={() => setTab('bulk')}>
            Bulk Validation
          </button>
        </nav>
        {tab === 'single' ? (
          <section>
            <label className="label" htmlFor="single">
              Identifier
            </label>
            <input
              id="single"
              className="input"
              value={singleInput}
              onChange={(e) => setSingleInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') validateSingle();
              }}
            />
            <div className="mt-2 flex gap-2">
              <button className="btn btn-primary" onClick={validateSingle}>
                Validate
              </button>
              <button className="btn btn-tertiary" onClick={clearSingle}>
                Clear
              </button>
            </div>
            {singleResult && (
              <div className="mt-4 card p-4">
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
                {singleResult.errors.map((e, i) => (
                  <p key={i} className="text-error">
                    {e.message}
                  </p>
                ))}
                {singleResult.warnings.map((w, i) => (
                  <p key={i} className="text-warning">
                    {w.message}
                  </p>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section>
            <label className="label" htmlFor="bulk">
              Identifiers (one per line)
            </label>
            <textarea
              id="bulk"
              className="input"
              rows={8}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
            />
            <p className="text-sm text-text-muted mt-1">
              {bulkInput.split(/\r?\n/).filter((l) => l.trim()).length} identifiers
            </p>
            <div className="mt-2 flex gap-2">
              <button className="btn btn-primary" onClick={validateBulkAll}>
                Validate All
              </button>
              <button className="btn btn-tertiary" onClick={clearBulk}>
                Clear
              </button>
              {bulkReport && (
                <button
                  className="btn btn-secondary"
                  onClick={() => downloadCsv(bulkReport.results)}
                >
                  Export CSV
                </button>
              )}
            </div>
            {bulkReport?.limitExceededMessage && (
              <p role="alert" className="text-error mt-2">
                {bulkReport.limitExceededMessage}
              </p>
            )}
            {bulkReport && (
              <div className="mt-4">
                <div className="flex gap-2 mb-2">
                  <input
                    className="input"
                    placeholder="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <select
                    className="input"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | 'valid' | 'invalid')}
                  >
                    <option value="all">All</option>
                    <option value="valid">Valid</option>
                    <option value="invalid">Invalid</option>
                  </select>
                  <select
                    className="input"
                    value={typeFilter}
                    onChange={(e) =>
                      setTypeFilter(e.target.value as 'all' | 'CIN' | 'LLPIN' | 'UNKNOWN')
                    }
                  >
                    <option value="all">All</option>
                    <option value="CIN">CIN</option>
                    <option value="LLPIN">LLPIN</option>
                    <option value="UNKNOWN">Unknown</option>
                  </select>
                </div>
                <p className="text-sm text-text-muted mb-2">
                  Showing {visible.length} of {bulkReport.results.length}
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr>
                        <th className="text-left p-2">Line</th>
                        <th className="text-left p-2">Identifier</th>
                        <th className="text-left p-2">Type</th>
                        <th className="text-left p-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((r) => (
                        <tr key={r.lineNumber} className="border-t">
                          <td className="p-2">{r.lineNumber}</td>
                          <td className="p-2">{r.normalizedInput}</td>
                          <td className="p-2">{r.identifierType}</td>
                          <td className="p-2">{r.isValid ? 'Valid' : 'Invalid'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}
        <div className="mt-6 text-xs text-text-muted">
          FileSure performs structural validation only. It does not verify whether a company or LLP
          exists, is active, or is compliant with MCA records. Official verification requires
          checking MCA records.
        </div>
      </main>
      <footer className="p-4 text-center text-xs text-text-muted">
        Independent tool. Not affiliated with or endorsed by the Ministry of Corporate Affairs.
      </footer>
    </div>
  );
}
