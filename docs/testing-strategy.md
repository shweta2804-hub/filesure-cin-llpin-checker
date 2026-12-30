# Testing Strategy

Run `npm run test`, `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm run build`.

Current test count: 105 passing. Coverage command: `npm run test:coverage`.

Test areas:

- CIN/LLPIN validators, identifier parser, bulk validator, CSV exporter, duplicates regression.
- Analytics (`computeAnalytics`, `DistributionChart`).
- Reports (`buildReportModel`).
- CSV import logic (`parseCsvText`, `decodeFileText`, `detectColumn`, `importLimits`).
- Education content integrity.
- Privacy (no network/storage writes for typed validation and clear-all-data).
- App integration (render, single validation, clear).

Accessibility: semantic HTML, native focus management, `prefers-reduced-motion` CSS, chart data tables, status color + text + icon. Manual QA per CLAUDE.md section 8.5.
