# Architecture

## Folder structure

See `CLAUDE.md` section 7.1. The implementation uses `src/components`, `src/hooks`, `src/utils`, `src/constants`, `src/types`, `src/tests`, plus `src/features/analytics`, `src/features/reports`, `src/features/education`, `src/features/privacy`, and `src/features/csvImport`.

## Data flow

Raw input is normalized, validated by pure utilities, summarized by `useBulkValidation`, and rendered by presentational components. Analytics and reports derive from the same `BulkValidationReport` so dashboard totals match table counts.

## Decision log

| Date       | Decision                                                                                                                       | Reason                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| 2026-12-29 | Keep validation engine pure and React-free                                                                                     | Testability and separation of concerns                                                         |
| 2026-12-29 | Use pagination-ready table with expanded rows                                                                                  | Avoid virtualization complexity                                                                |
| 2026-12-29 | Use PapaParse 5.7.2 for CSV/TSV import                                                                                         | RFC 4180 parsing, delimiter detection, MIT licence; pinned exact version                       |
| 2026-12-29 | Client-side only processing; no storage or network                                                                             | Privacy and FileSure assignment constraints                                                    |
| 2026-12-29 | Structural-only disclaimer in report, UI, and docs                                                                             | Validation does not confirm MCA registration                                                   |
| 2026-12-30 | Consolidated duplicate CSP meta tags into one effective policy in index.html; favicon fixed to /favicon.svg                    | Remove redundant narrower policy; clickjacking covered by X-Frame-Options: DENY in vercel.json |
| 2026-12-30 | Added vercel.json with Vite build config and security headers                                                                  | Explicit deployment config; headers apply on next deployment only                              |
| 2026-12-30 | Pinned PapaParse and @types/papaparse to exact versions                                                                        | Avoid supply-chain drift; installed versions unchanged                                         |
| 2026-12-30 | Made golden corpus test read-only; it now compares against committed baseline.json/golden.json                                 | Previous test regenerated its own baseline and could not detect validator changes              |
| 2026-12-30 | CSV exporter maps DUPLICATE results to "Duplicate" status; buildReportText guards imported file name against formula injection | Spec compliance for duplicate status and spreadsheet injection safety                          |
