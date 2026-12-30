# FileSure CIN & LLPIN Checker

Structural validation for Indian CIN and LLPIN identifiers.

> Independent tool. Not affiliated with or endorsed by the Ministry of Corporate Affairs (MCA). This tool checks structure and format only; it does not confirm that a company or LLP is registered, active, or compliant.

## Live demo

https://filesure-cin-llpin-checker-two.vercel.app

Deployment to this URL has not been re-verified in the current release session. See `docs/deployment.md`.

## Overview

FileSure is a client-side React web application that accepts multiple Indian Corporate Identification Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs), one per line, automatically detects the identifier type, validates structure, decodes each meaningful component, and explains formatting errors in plain language.

Target users: Chartered Accountants, Company Secretaries, lawyers, business owners, and finance and compliance professionals.

## Features

- Accept multiple identifiers, one per line.
- Automatic CIN vs LLPIN type detection.
- CIN structure validation and decoding: listing status, industry code, state code and name, incorporation year, company classification, registration number.
- LLPIN format validation (AAA-1234, with or without hyphen) without inventing decodable fields.
- Precise, position-specific error messages.
- Bulk validation with deduplication, blank-line handling, and line numbers.
- Results summary, filterable and sortable table, expandable detail rows.
- Search by identifier, state, and classification.
- Copy individual identifier and copy visible results.
- CSV export with UTF-8 BOM, RFC 4180 escaping, and spreadsheet formula-injection guard.
- CSV/TXT/TSV import with delimiter detection, UTF-8 BOM handling, 1 MB / 1,000-row limits, and source-row mapping.
- Analytics dashboard: KPI tiles and distributions by type, listing status, state, incorporation decade, and classification.
- CIN segment explainer with keyboard-operable segment selection.
- Intelligent error guidance with deterministic suggestions only (never auto-applied).
- Printable validation report with structural disclaimer, timestamp, and copy-as-text.
- Browser printing with pagination, repeated headers, and hidden application controls.
- Privacy panel with clear-all-data confirmation; nothing is stored in browser storage and nothing is sent to a server.
- Structural-only disclaimer throughout the UI and documentation.
- Responsive layout (desktop/tablet table, mobile cards).

## Technology stack

| Layer       | Technology                                                  | Notes                                                 |
| ----------- | ----------------------------------------------------------- | ----------------------------------------------------- |
| Build tool  | Vite                                                        | `react-ts` template                                   |
| UI library  | React 19                                                    | Function components and hooks only                    |
| Language    | TypeScript (`strict: true`)                                 | No `any` except explicit commented boundaries         |
| Styling     | Tailwind CSS v3                                             | Design tokens in `tailwind.config.js` and `index.css` |
| Icons       | Lucide React                                                |                                                       |
| Testing     | Vitest + React Testing Library + user-event + jest-dom      | Unit, component, and integration tests                |
| Linting     | ESLint (flat config) with typescript-eslint and react-hooks | Zero errors                                           |
| Formatting  | Prettier                                                    | `format` and `format:check` scripts                   |
| CSV parsing | PapaParse 5.7.2 (MIT, exact pin)                            | Client-side only                                      |
| Deployment  | Vercel                                                      | Static Vite build, no environment variables           |

## Architecture

Business logic lives in `src/utils/` and `src/features/*/logic/` with zero React imports. Presentation lives in `src/components/` and `src/features/*/components/`. Hooks in `src/hooks/` bridge them. See `docs/architecture.md` for the folder structure, data flow, and decision log.

State is managed with React hooks (`useBulkValidation`, `useCsvImport`). No Redux, Zustand, router, or UI component library is used. The app is a single page with in-page anchor navigation.

## Installation

Requires Node.js LTS (>=20) and npm.

```powershell
npm install
# or, for a clean install from the committed lockfile:
npm ci
```

## Local development

```powershell
npm run dev
```

Open the local URL shown by Vite. Test at 375 px, 768 px, and 1280 px widths.

## Testing

```powershell
npm run test
npm run test:coverage
```

Current automated suite: 104 tests across 15 files. Coverage is reported with `@vitest/coverage-v8`; `src/utils` is at 88.06% line coverage (below the 90% target).

## Build

```powershell
npm run build
npm run preview
```

The production build outputs to `dist/`. `npm run preview` serves the built app locally for smoke testing.

## Deployment to Vercel

See `docs/deployment.md`. Summary: push `master` to GitHub, import the repository in Vercel, confirm Vite preset / `npm run build` / `dist`, create a Preview deployment, run the smoke test, then promote to Production only with explicit approval. No environment variables are required.

## CIN structure

A CIN is 21 characters: listing status (L/U), five-character industry code, two-letter state code, four-digit incorporation year, three-letter company classification code, and six-digit registration number.

Example (illustrative): `L17110MH1973PLC019786`.

State and classification codes are checked against the app's reference lists, which may be incomplete. Unknown but well-formed codes produce warnings and remain structurally valid.

## LLPIN structure

An LLPIN is validated as three uppercase letters, a hyphen, and four digits (AAA-1234). The no-hyphen form (AAA1234) is accepted and normalized to `AAA-1234`. An LLPIN does not encode state, year, or entity type; no decoded fields are invented.

## Validation methodology

- **Structural validation** checks format, segments, and code tables. It does not confirm that a company or LLP exists, is active, or is compliant.
- **Verified** data requires querying the MCA master data or portal. This project does not do that and says so in the UI and docs.
- Uncertain rules are treated conservatively: warnings are attached instead of rejecting plausible identifiers. See `docs/validation-specification.md` and `docs/sources.md`.

## Official references

See `docs/sources.md` (Ministry of Corporate Affairs and the FileSure assignment specification).

## Limitations

- State code and company classification reference lists may be incomplete; unknown codes are warned, not rejected.
- LLPIN structure does not encode state, year, or entity type.
- No registry lookup, MCA verification, accounts, backend, database, or paid API.
- Identifiers and uploaded files are processed in memory only; nothing is persisted to `localStorage`, `sessionStorage`, cookies, or IndexedDB.
- No analytics or tracking code is included in the application. Vercel hosting may keep standard request logs for served files.
- `src/utils` line coverage is 88.06%, below the 90% target.
- Print/PDF output, screen-reader behavior, and Vercel analytics configuration require manual verification; see `docs/manual-verification-checklist.md`.
- `npm audit` reports 12 development-dependency vulnerabilities requiring breaking upgrades; production dependencies are clean.

## Development environment

- Node v26.3.0, npm v11.16.0, Git 2.54.0 (Windows PowerShell)
- React 19, TypeScript ~5.7.3, Vite 6, Vitest 2, Tailwind CSS 3, PapaParse 5.7.2

## AI development process

See `ai-chats/README.md`. AI conversation exports must be added manually as genuine, complete, unedited Markdown; transcripts are never fabricated.

## License

The code is provided for the FileSure assignment. The user should choose and add a license if desired.
