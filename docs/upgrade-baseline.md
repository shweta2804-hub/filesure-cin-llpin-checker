# Upgrade Baseline

Commit: 2c91d76
Tree: src/, docs/, tests under src/tests.

Public exports: validateCin, validateLlpin, parseIdentifier, validateBulk, generateCsv, downloadCsv, normalizeLine, normalizeLlpin, getStateInfo, getCompanyTypeInfo, getValidationMessage.

ValidationResult types as in src/types/validation.ts.

Verification:
npm run test: 104 passed
npm run typecheck: pass
npm run lint: pass
npm run format:check: pass
npm run build: success

Implemented upgrade features:

- Phase 4/5 frontend: bulk validation, analytics dashboard, CSV/TSV/TXT import with PapaParse 5.7.2, 1 MB / 1,000-row limits, RFC 4180 parsing, UTF-8 BOM handling, delimiter detection, 20-row preview, source-row mapping, formula-injection guard, CSP meta tag.
- Phase 6 reports: buildReportModel, ReportView, print.css, copy-as-text, stale report notice, structural disclaimer, include-file-name option.
- Phase 7 education: static CIN/LLPIN guide, glossary, unverified tags, TOC links.
- Phase 8 privacy/hardening: privacy panel, clear-all-data confirmation, privacy test, reduced-motion CSS, tests for reports/education/privacy/csv logic.

Golden corpus not yet created.
Discrepancies: CLAUDE.md now present; repository copy governs.
Unresolved: Playwright not installed; Vercel analytics unknown; manual print/PDF verification not automated.
