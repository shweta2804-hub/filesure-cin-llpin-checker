# Upgrade Specification: FileSure CIN & LLPIN Checker

| Field                 | Value                                                                                                                   |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Document type         | Engineering implementation specification                                                                                |
| Target repository     | https://github.com/shweta2804-hub/filesure-cin-llpin-checker                                                            |
| Production deployment | https://filesure-cin-llpin-checker-two.vercel.app                                                                       |
| Application type      | Frontend-only React, TypeScript and Vite single-page application                                                        |
| Intended consumer     | Kilo Code (coding agent)                                                                                                |
| Save as               | `docs/upgrade-specification.md`                                                                                         |
| Status                | Draft for implementation. Phase 0 must reconcile this document with the live repository before any feature work begins. |

---

## 0. Read This First: Baseline Verification Status

### 0.1 What was verified and what was not

This specification was written without full read access to the source repository. The verification status is recorded here so the implementing agent does not treat assumptions as facts.

| Item                                                                                   | Status                                    | Evidence / Action                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production URL is reachable and returns the application's HTML head                    | **Verified (metadata only)**              | Page title "FileSure CIN & LLPIN Checker"; meta description states the tool performs structural validation only and is not affiliated with the Ministry of Corporate Affairs.                                          |
| Production application behavior (inputs, outputs, UI layout)                           | **Not verified**                          | Requires manual smoke test in Phase 0.                                                                                                                                                                                 |
| Repository source tree, file names, and existing component names                       | **Not verified**                          | Repository read attempt was blocked by a rate limit. Phase 0 must audit the actual tree.                                                                                                                               |
| Existing `CLAUDE.md` in the repository                                                 | **Not verified**                          | The implementing agent must read the repository copy. If it differs from the earlier master file, the repository copy wins for implementation details and the difference must be logged in `docs/upgrade-baseline.md`. |
| Existing validators (`cinValidator`, `llpinValidator`, `bulkValidator`, `csvExporter`) | **Assumed from the master specification** | Phase 0 must confirm names, exports, and return shapes. Where they differ, adapt this specification, never the validators' behavior.                                                                                   |
| Existing test suite and pass status                                                    | **Not verified**                          | Phase 0 must run the suite and record results.                                                                                                                                                                         |
| Vercel project configuration                                                           | **Not verified**                          | Phase 0 must confirm build command, output directory, and whether any analytics or speed insights are enabled in the Vercel dashboard.                                                                                 |

### 0.2 Phase 0 is mandatory and blocking

Kilo Code must not begin Phase 1 until it has produced `docs/upgrade-baseline.md` containing:

1. The repository tree (top two levels) and the commit hash the work starts from.
2. The actual public exports of every validation module, with their TypeScript signatures.
3. The actual `ValidationResult` (or equivalent) types as defined in the repository.
4. The output of `npm run test`, `npm run typecheck`, `npm run lint`, and `npm run build`, copied verbatim.
5. A **golden corpus** capture (Section 9.1): the JSON output of current validation for every fixture in the corpus.
6. A list of every discrepancy between this specification's assumptions and the repository.
7. A list of anything that cannot be reconciled and needs human decision.

If a discrepancy affects a feature, the feature's section must be revised in `docs/upgrade-specification.md` before implementation, with the revision recorded in the Decision Log.

### 0.3 Unverified official-rule information

The following items are **unverified** and must not be hard-coded as official rules without evidence from an MCA source recorded in `docs/sources.md`:

- Completeness of the state and union territory code table.
- Completeness of the company classification code table.
- Exact LLPIN structure (length, character classes, hyphen status).
- Any statement about which classification codes correspond to government, foreign, or Section 8 companies.
- Any statement that a particular industry code corresponds to a particular NIC description.
- Any statement that the incorporation year field equals a registration date.

Features in this specification are designed so that they do not depend on these items being complete. Where the guidance text needs a rule, the text must cite its source or state "unverified".

---

## 1. Scope and Goals

### 1.1 In scope

Seven features:

| ID  | Feature                                   | Short name        |
| --- | ----------------------------------------- | ----------------- |
| F1  | Bulk validation analytics dashboard       | Analytics         |
| F2  | CIN segment explainer                     | Segment Explainer |
| F3  | Intelligent validation error guidance     | Error Guidance    |
| F4  | Professional validation reports and print | Reports           |
| F5  | CSV upload, preview, and bulk processing  | CSV Import        |
| F6  | CIN and LLPIN educational guide           | Education         |
| F7  | Privacy transparency                      | Privacy           |

### 1.2 Out of scope

- Any backend, database, user account, or server-side API.
- Any call to MCA portal endpoints, MCA data feeds, or third-party verification or enrichment APIs.
- Any paid service, including paid charting, OCR, or AI APIs.
- Any claim that a validated identifier corresponds to a registered, active, or compliant company or LLP.
- Persistence of identifiers across page reloads (no `localStorage`, `sessionStorage`, `IndexedDB`, or cookies for user data).
- Shareable URLs that encode identifiers.
- Excel (`.xlsx`) upload. Only delimited text is accepted in this release.
- Multi-language UI beyond English.

### 1.3 Non-negotiable constraints

1. **Preserve existing validation behavior.** No feature may change the result of any existing validator for any existing input. Proven by golden corpus tests (Section 9.1).
2. **Never invent official CIN or LLPIN rules.** Any new rule requires a source entry.
3. **Never claim structural validation establishes MCA registration.** Every feature that displays a result must carry the structural-only disclaimer where a verdict is shown, using the shared component in Section 4.4.
4. **No backend or paid API.**
5. **Reusable React components.** Presentational components take data via props and contain no validation logic.
6. **Strict TypeScript.** `strict: true`. No `any`. No `@ts-ignore`. `@ts-expect-error` allowed only in tests with a one-line justification comment.
7. **Pure business logic.** Everything in `src/utils` and `src/features/*/logic` is free of React imports.

### 1.4 Success measures

- All existing tests continue to pass without modification, except where a test asserted an internal implementation detail that was intentionally refactored, documented in the Decision Log.
- Golden corpus output is byte-identical before and after the upgrade.
- Lighthouse accessibility score for the production build is not lower than the pre-upgrade baseline recorded in Phase 0.
- Production bundle size increase is less than 60 KB gzipped for the entire upgrade (measured and recorded per phase). If exceeded, the phase must be reviewed before release.

---

## 2. Architecture Overview

### 2.1 Layering

```
UI layer        src/components/**, src/features/*/components/**     Presentational, props only
Hook layer      src/hooks/**, src/features/*/hooks/**               State orchestration, side effects
Logic layer     src/utils/**, src/features/*/logic/**               Pure functions, no React
Data layer      src/constants/**, src/features/*/content/**         Static data and copy
Type layer      src/types/**                                        Shared types
```

Dependencies flow downward only. Logic must never import from components or hooks. Components may import hooks, logic, types, and constants. Tests may import anything.

### 2.2 Recommended folder additions

Add these alongside the existing structure. Do not move existing files unless Phase 0 shows that doing so is already the repository's convention.

```
src/
  features/
    analytics/
      logic/
        computeAnalytics.ts
        analyticsTypes.ts          (or types in src/types)
        decadeBuckets.ts
      components/
        AnalyticsDashboard.tsx
        DistributionChart.tsx      (generic bar list)
        KpiTile.tsx
        ErrorFrequencyTable.tsx
      tests/
    segmentExplainer/
      logic/
        cinSegments.ts             (span map, reuses cinValidator output)
      components/
        CinSegmentExplainer.tsx
        SegmentStrip.tsx
        SegmentDetail.tsx
      tests/
    guidance/
      content/
        errorGuidance.ts           (Record<ValidationErrorCode, Guidance>)
        suggestions.ts             (deterministic suggestions only)
      logic/
        getGuidance.ts
        suggestDeterministic.ts
      components/
        ErrorGuidancePanel.tsx
      tests/
    reports/
      logic/
        buildReportModel.ts
      components/
        ReportView.tsx
        ReportHeader.tsx
        ReportSummary.tsx
        ReportTable.tsx
        ReportFooter.tsx
      print.css                    (or src/styles/print.css)
      tests/
    csvImport/
      logic/
        parseCsvText.ts
        detectColumn.ts
        importLimits.ts
        decodeFileText.ts
      components/
        CsvUploadPanel.tsx
        CsvPreviewTable.tsx
        ColumnSelector.tsx
        ImportStatusAlert.tsx
      hooks/
        useCsvImport.ts
      tests/
    education/
      content/
        cinGuide.ts
        llpinGuide.ts
        glossary.ts
      components/
        EducationGuide.tsx
        GlossaryList.tsx
        ContentSection.tsx
      tests/
    privacy/
      content/
        privacyStatements.ts
      components/
        PrivacyPanel.tsx
        ClearDataButton.tsx
      tests/
  components/                      (existing shared components; reuse)
    StructuralDisclaimer.tsx       (new shared component, see 4.4)
    Button.tsx                     (new if no shared button exists; check Phase 0)
    Card.tsx
    Alert.tsx                      (exists in the master spec; reuse if present)
```

If the repository already has equivalent modules under other names, reuse them. Record the mapping in `docs/upgrade-baseline.md`.

### 2.3 Application state model

Current state (as specified in the master CLAUDE.md, to be confirmed in Phase 0): raw input text, validation report, filters, sort, and expanded row IDs in `useBulkValidation`.

Additions:

| State                                                                         | Owner                                    | Lifetime     | Notes                                                     |
| ----------------------------------------------------------------------------- | ---------------------------------------- | ------------ | --------------------------------------------------------- |
| Source of identifiers (`typed` or `csv`)                                      | App-level hook                           | Session only | Determines which input panel supplied the current report. |
| CSV import state (file metadata, parsed rows, selected column, import status) | `useCsvImport`                           | Session only | Cleared by "Clear all data". Never persisted.             |
| Analytics (derived)                                                           | `useMemo` over the report                | Derived      | Not stored.                                               |
| Selected segment index (for F2)                                               | `CinSegmentExplainer` local state        | Component    | Not shared.                                               |
| Report view visibility (F4)                                                   | App-level boolean                        | Session      | Toggles the report view; does not change the URL.         |
| Guidance panel open state                                                     | Row-level, like existing expansion state | Session      | Reuses existing expanded-row mechanism if present.        |

No feature adds global state management. If state needs to cross components, lift it to the nearest common parent or to the existing `useBulkValidation` hook.

### 2.4 Navigation without a router

Do not add a router library. Current in-page anchors remain. The report view (F4) is implemented as an in-page section with a dedicated "Report" action that:

- Renders the `ReportView` component.
- Scrolls it into view.
- Is included in the print output when the user chooses to print.

The print stylesheet hides the application chrome (header, input, filters) and shows only the `ReportView` section. See Section 6.4.

---

## 3. Cross-Cutting Principles

### 3.1 Determinism

Every logic function must be deterministic given its inputs. Functions that depend on the current date (for example, year bounds) must accept `now: Date` or `currentYear: number` as a parameter. Components obtain the current year from the existing source and pass it down.

### 3.2 Immutability

Logic functions must not mutate their inputs. Validation results and analytics objects are treated as read-only after creation. Use `readonly` in types where the shape is final.

### 3.3 Error boundaries

Each feature panel (analytics, segment explainer, guidance, reports, CSV import, education, privacy) must be wrapped in a React error boundary. A failure in one feature must not blank the validator or the results table. Create one reusable `FeatureErrorBoundary` component in `src/components/`. It renders a neutral message, offers "Try again", and logs only an error code, never the input.

### 3.4 Logging

- No identifiers, file contents, file names containing user data, or row values may be logged to the console.
- Production errors may log an error code and a feature ID.
- A lint rule or code review checklist item must forbid `console.log` in `src/features/**` and `src/utils/**`. Use `no-console` ESLint rule set to `error` for these paths, with an explicit allowance only where justified.

### 3.5 Accessibility baseline

All new components must meet WCAG 2.2 Level AA for the features they implement, including:

- Keyboard operability with visible focus.
- Text alternatives for charts. Every chart has an adjacent data table or a list with the same numbers.
- Status never conveyed by color alone. Pair color with text and an icon.
- `prefers-reduced-motion` respected for any transition.
- Live regions for asynchronous status (CSV parsing progress, validation completion, copy confirmations).

### 3.6 Performance budget

- Analytics computation over 1,000 results: under 20 ms on a mid-range laptop (measured in a Vitest benchmark-style test with a generous threshold of 100 ms to avoid flakiness in CI; record the measured value in the test output).
- CSV parsing of a 1 MB file: under 300 ms.
- Print preparation for 1,000 rows: the report renders without blocking the main thread for more than 200 ms.
- No new runtime dependency without a recorded size impact.

---

## 4. Shared Components and Contracts

### 4.1 Result contract (must be confirmed in Phase 0)

All features consume the existing validation result type. This specification refers to it as `ValidationResult`. The implementing agent must use the repository's actual name. The fields this specification relies on are:

- Identifier type (`CIN`, `LLPIN`, or unknown).
- Validity flag.
- Original input and normalized input.
- Line number.
- Decoded fields (CIN only), such as listing status, industry code, state code and name, year, classification code and label, registration number.
- Error entries (code, segment, message).
- Warning entries.
- Duplicate reference, if present.

If the repository lacks any of these fields, the feature must derive the value from the existing public API and must not change the validator. If derivation is impossible, the feature is blocked and the blocker is recorded in Phase 0.

### 4.2 Error code exhaustiveness

Error and warning codes are string-literal unions. Feature F3 depends on exhaustive mapping. Use a `Record<ValidationErrorCode, Guidance>` type so that TypeScript fails the build if a code is added without guidance. The same pattern applies to warning codes.

### 4.3 Structured results for analytics

Analytics operates on the same report array the results table uses, so counts in the dashboard match counts in the table. A test asserts equality between the dashboard totals and the table row counts for the same report.

### 4.4 `StructuralDisclaimer` component

Props:

```ts
interface StructuralDisclaimerProps {
  variant: 'inline' | 'banner' | 'print';
}
```

Required copy (exact wording, may be translated later):

> This tool checks structure and format only. It does not confirm that a company or LLP is registered, active, or compliant with the Ministry of Corporate Affairs. To verify registration status, check the MCA portal directly.

Test: render each feature's results view and assert the disclaimer text is present.

### 4.5 `FeatureErrorBoundary` component

Props: `featureId: string`, `children`, optional `fallbackMessage`.

Behavior: catches render errors, shows a neutral message with a "Try again" button that resets the boundary, and reports `featureId` and the error name (not the message, which may contain user data) to the console in development only.

### 4.6 Chart primitive

Implement `DistributionChart` as a horizontal bar list rendered with HTML and CSS, not a canvas or third-party chart library. Rationale: accessibility, print fidelity, zero dependency, and small bundle.

Props:

```ts
interface DistributionItem {
  key: string;
  label: string;
  count: number;
}

interface DistributionChartProps {
  title: string;
  items: readonly DistributionItem[];
  total: number; // denominator for percentages; 0 is handled
  emptyMessage: string;
  maxItems?: number; // default 10; remainder aggregated as "Other"
}
```

Rules:

- Percentages use `total`. If `total` is 0, show "0%" and no bars, never `NaN`.
- Bars use `role="img"` with `aria-label` summarizing the value, plus a visually hidden or adjacent table with identical data.
- Bar width is computed from `count / maxCount` and clamped to [0, 100].

### 4.7 Format helpers

`src/utils/format.ts`:

- `formatCount(n: number): string` using `Intl.NumberFormat('en-IN')`.
- `formatPercent(part: number, whole: number): string` returning `"0%"` when `whole` is 0, otherwise one decimal place, no trailing `.0`.
- `formatTimestamp(d: Date): string` using `Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })`.

Tests must cover zero denominators, large numbers, and rounding.

---

## 5. Feature Specifications

Each feature section follows the same structure: purpose, users, requirements, UI behavior, data contract, edge cases, failure scenarios, security, tests, and acceptance criteria.

---

### F1. Bulk Validation Analytics Dashboard

#### F1.1 Purpose

Give the user an at-a-glance view of the batch they just validated: how many identifiers were valid, which error types dominate, how identifiers distribute by entity type, listing status, state, incorporation decade, and classification. The dashboard describes the input set only. It does not describe companies in the MCA registry.

#### F1.2 Users

Compliance professionals reviewing a list of identifiers from a client file, and analysts checking data quality before importing into another system.

#### F1.3 Functional requirements

- FR-A1: Show KPI tiles for total entries, valid, invalid, CIN count, LLPIN count, unknown type count, duplicate count, and blank lines skipped (values from the existing bulk summary where present; any value not present in the summary must be computed by `computeAnalytics` and tested).
- FR-A2: Show a distribution by identifier type (CIN, LLPIN, unknown), as counts and percentages of total non-blank entries.
- FR-A3: Show a distribution by listing status (Listed, Unlisted) for valid CIN results only.
- FR-A4: Show a distribution by state, using valid CIN results only, grouped by state code with the state name as the label. Unknown state codes do not appear in valid results; if they do, they are grouped under "Unrecognised".
- FR-A5: Show a distribution by incorporation decade (for example, "1970s"), using valid CIN results only. Decade buckets are computed from the year; they are not official categories.
- FR-A6: Show a distribution by company classification, using valid CIN results with a recognised classification only. Unknown classifications are grouped under "Unrecognised classification".
- FR-A7: Show an error frequency table: each error code that occurred, its count, the number of distinct entries affected, and a short label from the guidance content (F3). Sorted by count descending, ties broken by code alphabetically.
- FR-A8: Show a "Data quality" summary: percentage of entries with at least one error, percentage with at least one warning, and count of duplicates.
- FR-A9: Each chart is accompanied by a data table (may be collapsed behind a disclosure button) with the same values.
- FR-A10: The dashboard updates whenever the report changes (typed input or CSV import) and reflects the current filter state only if a toggle "Apply table filters to analytics" is on. Default off. The default scope is the full report.
- FR-A11: Empty report shows the empty state, not zeroed charts.

#### F1.4 Data contract

```ts
interface AnalyticsSummary {
  totals: {
    entries: number; // non-blank entries validated
    valid: number;
    invalid: number;
    cin: number;
    llpin: number;
    unknownType: number;
    duplicates: number;
    blankLinesSkipped: number;
  };
  quality: {
    withErrors: number;
    withWarnings: number;
    errorRatePercent: number | null; // null when entries is 0
    warningRatePercent: number | null;
  };
  byType: readonly DistributionItem[];
  byListingStatus: readonly DistributionItem[];
  byState: readonly DistributionItem[];
  byDecade: readonly DistributionItem[];
  byClassification: readonly DistributionItem[];
  errorFrequency: readonly ErrorFrequencyItem[];
}

interface ErrorFrequencyItem {
  code: ValidationErrorCode;
  count: number;
  entriesAffected: number;
}
```

`computeAnalytics(results: readonly ValidationResult[], options?: { scopeFilter?: (r: ValidationResult) => boolean }): AnalyticsSummary`

Pure, no React. Must not mutate input.

#### F1.5 Decade bucket rules

- Decade = `Math.floor(year / 10) * 10`, labelled `"<decade>s"`.
- Only years in valid CIN results. Years that fail validation do not contribute.
- Buckets are sorted chronologically. Empty buckets are omitted.
- Decade buckets are a presentation grouping only. They must not be described as official or regulatory periods.

#### F1.6 Edge cases

| Case                                        | Required behavior                                                                                                                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Zero entries                                | Empty state; no charts; no `NaN` or division by zero.                                                                                                                          |
| Only blank lines                            | Empty state with message "No identifiers found". `blankLinesSkipped` shown.                                                                                                    |
| All invalid                                 | Charts show valid-only distributions as empty with message "No valid CIN results to chart". Error frequency still shown.                                                       |
| All valid CIN                               | Error frequency shows "No errors". Quality rates show 0%.                                                                                                                      |
| 1,000 entries, many unknown classifications | Distribution shows top 10 plus "Other"; the table view shows all rows.                                                                                                         |
| Duplicate entries                           | Duplicates count toward `entries` but analytics on valid distributions must not double count. Rule: distributions use only the first occurrence of each normalized identifier. |
| Year equals current year                    | Included. Year above current year is invalid under existing rules, so excluded.                                                                                                |
| Filtered view on                            | Totals recompute from filtered subset; label the scope visibly ("Showing filtered results").                                                                                   |

#### F1.7 Failure scenarios

- If `computeAnalytics` throws, the feature boundary shows a message and the rest of the app works. Test by injecting a throwing function.
- If the report is partially defined (missing optional fields), the analytics function must treat missing fields as absent, not crash.

#### F1.8 Security and privacy

- No identifiers are displayed in analytics tables except through the error frequency table, which shows codes and counts only. No identifier lists in analytics.
- Analytics is not sent anywhere.

#### F1.9 Tests

Unit (`computeAnalytics`):

- Counts equal sums over a mixed fixture (CIN, LLPIN, unknown, invalid, duplicate, blank).
- Percentages for zero denominators.
- Decade grouping at boundaries (1979, 1980, current year).
- Duplicates counted once in distributions, counted in `duplicates`.
- Error frequency ordering and tie-breaking.
- Scope filter changes totals.
- Input not mutated (deep-freeze input in test).

Component:

- `DistributionChart` renders bars with correct widths and clamps.
- `DistributionChart` with total 0 renders "0%".
- Data table toggle reveals identical values.
- `AnalyticsDashboard` shows empty state for empty report.

Integration:

- Validate a fixture of 50 entries, assert dashboard totals equal results table row counts and summary text.

#### F1.10 Acceptance criteria

- AC-A1: For any report, `analytics.totals.valid + analytics.totals.invalid === analytics.totals.entries`.
- AC-A2: For any report, `byType` counts sum to `entries`.
- AC-A3: No percentage is `NaN` or `Infinity` in any rendered output, verified by tests with zero and large inputs.
- AC-A4: Every chart has an accessible data table with identical values.
- AC-A5: Dashboard totals match the results table for the same report, verified by an integration test.
- AC-A6: Analytics computation over 1,000 results runs in under 100 ms in CI.

---

### F2. CIN Segment Explainer

#### F2.1 Purpose

Show a single CIN as six labelled segments, with the characters of each segment, what the segment represents, and whether that segment passed the existing validation. The explainer helps users learn the structure and locate an error.

#### F2.2 Users

Users reviewing an individual identifier, and users learning the CIN structure.

#### F2.3 Functional requirements

- FR-S1: Accept a CIN string from either the user-typed input (selected row) or a sample. Explainer input is a single string, not a file.
- FR-S2: Render a 21-cell strip where each cell is one character, grouped visually into the six segments (sizes 1, 5, 2, 4, 3, 6).
- FR-S3: Each segment has a label: Listing status, Industry code, State code, Incorporation year, Company classification, Registration number.
- FR-S4: Selecting a segment (click, Enter, Space, or arrow keys across the strip) shows detail: raw characters, decoded meaning, and segment validation status.
- FR-S5: Segment status is derived from the validator's segment-level errors (see 5.2.1). Statuses: `pass`, `fail` (with error code and message), `warning` (with warning code), `not-evaluated` (when the identifier is not a CIN or was rejected before segment evaluation).
- FR-S6: For non-CIN input (LLPIN or unknown), the explainer shows a neutral message and does not draw segments.
- FR-S7: The explainer shows the structural-only disclaimer in its result area.
- FR-S8: Provide "Use a sample CIN" and "Use a row from the results table" entry points. Row selection (if the row-level action exists) is an enhancement; if the results table lacks a selection mechanism, add an "Explain" action to each row expansion.

#### F2.4 Segment definitions (documentation-level)

The explainer labels follow the structure documented in the master specification's Section 3.2. Each segment's meaning text is in `segmentExplanations.ts` and must cite `docs/sources.md`. Where the meaning depends on a lookup (industry code description, classification description), the detail states that the lookup is part of the app's reference list and may not be exhaustive.

Segment text must not state anything about the registration number beyond "the registration number segment as formatted in the identifier". Do not claim that it is a serial number issued in a particular sequence, that it encodes a date, or that it reflects a registration date, unless a source confirms it. Mark as **unverified** in the content file if any such claim is later proposed.

#### F2.5 Required refactor (behavior-preserving)

To provide segment-level status, the CIN validator must expose per-segment results. Implement this as an additional function, not a change to the existing validator's return value:

```ts
// src/utils/cinSegments.ts (or features/segmentExplainer/logic)
export function evaluateCinSegments(normalized: string): CinSegmentReport;
```

`evaluateCinSegments` may call the existing validator's internal helpers. If those helpers are private, extract them into internal modules without changing exports' behavior. The validator's public return values must remain byte-identical (golden corpus).

```ts
type SegmentKey =
  | 'listingStatus'
  | 'industryCode'
  | 'stateCode'
  | 'incorporationYear'
  | 'classificationCode'
  | 'registrationNumber';

type SegmentStatus =
  | { kind: 'pass'; decoded: string }
  | { kind: 'fail'; code: ValidationErrorCode; message: string; raw: string }
  | {
      kind: 'warning';
      code: ValidationWarningCode;
      message: string;
      decoded: string | null;
      raw: string;
    }
  | { kind: 'not-evaluated'; reason: string };

interface CinSegmentReport {
  identifierLength: number;
  segments: Readonly<
    Record<SegmentKey, { start: number; end: number; raw: string; status: SegmentStatus }>
  >;
}
```

Offsets are zero-based, end-exclusive, matching the strip layout.

#### F2.6 Edge cases

| Case                                     | Required behavior                                                                                                                                                                                                             |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Length 21 with listing character invalid | Listing segment `fail`; other segments evaluated independently where the validator allows.                                                                                                                                    |
| Length not 21                            | Strip shows the actual characters up to 21 without segment boundaries beyond the length; a message explains the length error; segment status `not-evaluated` for all segments that cannot be aligned. Do not guess alignment. |
| Lowercase input                          | Normalized before display; original shown in a separate line.                                                                                                                                                                 |
| Whitespace input                         | Trimmed for display; internal whitespace shown as a distinct "space" marker and flagged.                                                                                                                                      |
| Empty input                              | Explainer empty state.                                                                                                                                                                                                        |
| Unknown but well-formed state code       | State segment shows `fail` with the existing code, or the existing behavior if it is a warning. Mirror the validator. Do not reinterpret.                                                                                     |
| Unknown classification                   | Classification segment `warning` with existing warning code.                                                                                                                                                                  |
| Very long input (10,000 characters)      | Display truncated to first 64 characters with a note; validation of the full string still runs; no layout break.                                                                                                              |
| Non-ASCII characters                     | Shown as-is in the strip; validator marks them invalid. Use `textContent`.                                                                                                                                                    |

#### F2.7 Security

- Input rendered as text only.
- No identifier in document title, URL, or any attribute that leaks outside the component. Use `aria-label` for segments that contain the characters, which is acceptable because it is on-screen content.

#### F2.8 Tests

Unit (`evaluateCinSegments`):

- For the assignment example `L17110MH1973PLC019786`, every segment's `raw` equals the expected slice and status is `pass` where the existing validator passes.
- For each segment, one invalid case produces `fail` with the same error code the existing validator emits for the whole identifier. This is the consistency test: the segment's code must appear in the validator's full error list for the same input.
- Length 20 and 22 inputs: `not-evaluated` for alignment-dependent segments.
- Offsets sum to 21 for length-21 input.

Consistency test (important): for a corpus of CIN variants, the set of segment `fail` codes must be a subset of the validator's error codes for that input, and if the validator reports an error with a segment, the segment report must mark that segment `fail`.

Component:

- Strip renders 21 cells and 6 groups.
- Keyboard: arrow keys move focus between segments; Enter selects.
- Non-CIN input shows neutral message.
- Disclaimer present.

Golden test: `evaluateCinSegments` must not change the validator's public output (re-run golden corpus).

#### F2.9 Acceptance criteria

- AC-S1: Segment boundaries match Section 3.2 of the master specification for every length-21 input.
- AC-S2: Each segment's pass or fail status is consistent with the full validator's error list for the same input (consistency test passes over the corpus).
- AC-S3: The explainer never shows a segment as `pass` when the validator reports an error in that segment.
- AC-S4: Keyboard-only users can select every segment and read its detail.
- AC-S5: Golden corpus output for the validator is unchanged.

---

### F3. Intelligent Validation Error Guidance

#### F3.1 Purpose

Turn each error and warning code into an explanation that says what the check means, why the identifier was flagged, what to check, and an example of the expected form. Provide only **deterministic** suggestions. Never guess what the user meant.

#### F3.2 Functional requirements

- FR-G1: Every `ValidationErrorCode` and `ValidationWarningCode` has a `Guidance` entry, enforced by the type system (Section 4.2).
- FR-G2: `Guidance` contains:
  - `title`: short label.
  - `meaning`: what the check tests, in plain language.
  - `howToFix`: concrete steps the user can take to re-check the identifier.
  - `example`: an illustrative example that is either the sample CIN or a clearly marked synthetic string. Never a real company's identifier.
  - `scope`: `'structure' | 'reference-list' | 'input'`. Reference-list means the answer depends on the app's code table, which may be incomplete.
  - `sourceRef`: an identifier pointing to an entry in `docs/validation-specification.md` or `docs/sources.md`.
- FR-G3: The guidance panel appears in each row's expanded details (F-existing row expansion) and in the report (F4).
- FR-G4: The guidance panel includes the structural disclaimer, shown once per panel.
- FR-G5: Deterministic suggestions (Section F3.4) are shown only when the rule's trigger is met and are labelled "Suggestion" with a note that the user must confirm.
- FR-G6: Suggestions are never auto-applied to the input.
- FR-G7: Guidance copy must not use the word "invalid" to describe a real company. Use "the identifier does not match the expected format" instead.

#### F3.3 Guidance content rules

- Each `meaning` must be traceable to the validator's actual rule. The content file includes a `ruleRef` pointing to the validator function and the rule's description. A test asserts that every `ruleRef` resolves to an existing exported symbol or documented constant.
- Each `scope: 'reference-list'` entry must include the sentence: "This check uses the app's reference list. If a code is missing from the list, it may be a limitation of the app rather than a problem with the identifier."
- Any guidance claim about official meaning must have a source. Otherwise it must say "Unverified".

#### F3.4 Deterministic suggestions

Allowed suggestion types (each requires a unit test):

| Trigger                                                                                                   | Suggestion                                                                               | Constraint                                                                                                                                                                                         |
| --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Leading or trailing whitespace                                                                            | Remove whitespace.                                                                       | Already normalized by validator; show as an informational note only.                                                                                                                               |
| Lowercase letters                                                                                         | Use uppercase.                                                                           | Informational; validator already accepts lowercase, so this appears only if the validator warns about case, which it currently does not. Implementation must check the actual behavior in Phase 0. |
| Internal whitespace                                                                                       | Remove spaces inside the identifier.                                                     | Shown as a suggestion; not auto-applied.                                                                                                                                                           |
| Length one short or one long of 21 for CIN-like input starting with L or U                                | "The identifier has N characters; a CIN has 21. Check for a missing or extra character." | Must not name a position.                                                                                                                                                                          |
| Length one short or long of 8 for LLPIN-like input (only if LLPIN length is verified; otherwise disabled) | Same wording.                                                                            | Disabled until verified in Phase 0 (see 0.3).                                                                                                                                                      |
| State code not in list and within edit distance 1 of a listed code                                        | "Did you mean XX (state name)?"                                                          | Only edit distance 1 (Levenshtein), at most 3 suggestions, ranked by alphabetical order. Labelled heuristic.                                                                                       |

Explicitly **not allowed**:

- Substituting letter O for digit 0, or I for 1, or any similar character confusion rule. Reason: it would guess user intent and could alter a valid-looking identifier incorrectly. If a future decision adds this, it requires a documented justification and an opt-in toggle, default off.
- Suggesting a classification code by similarity.
- Suggesting an industry code or registration number.
- Filling any field automatically.

#### F3.5 Edge cases

| Case                                                     | Required behavior                                                                                                                           |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Multiple errors on one identifier                        | Show each guidance entry in the order the validator emits errors. Do not deduplicate by title.                                              |
| Warning only, identifier still valid                     | Show warning guidance under a "Notes" heading, not as an error.                                                                             |
| Unknown type                                             | Show guidance for `UNKNOWN_TYPE` only, plus suggestions allowed by length rules if they apply.                                              |
| Duplicate entry                                          | Show guidance for `DUPLICATE`: "This identifier appears earlier in the list at line N. Only the first occurrence counts in summary charts." |
| Guidance entry missing at runtime (should be impossible) | Fallback generic text, and a test catches it at build time. Runtime fallback logs error code only.                                          |

#### F3.6 Tests

Unit:

- Exhaustiveness: the guidance map has a key for every code in the code union. Achieved by type check and a runtime test that iterates a list of codes exported from the types module.
- `ruleRef` resolution test.
- Every suggestion rule has a positive and negative test.
- Levenshtein distance function tested with known pairs (kitten/sitting = 3, identical = 0, empty strings).
- Suggestions never produce a string that differs from the input in any way other than the stated transformation (test: whitespace removal result equals input without whitespace).

Component:

- Panel renders guidance for each error code in a fixture.
- "Suggestion" label present on every suggestion.
- No button or action auto-applies a suggestion (assert input value unchanged after clicking any suggestion control, if one exists; suggestions are informational in v1, with a "Copy suggestion" action only).

Integration:

- Validate a fixture containing one entry per error code; the results table row expansion shows the matching title for each.

#### F3.7 Acceptance criteria

- AC-G1: TypeScript fails to compile when an error code has no guidance entry (demonstrated by a deliberate negative test in a scratch file during development; not committed).
- AC-G2: No guidance text uses the word "invalid" to describe the identifier's real-world status.
- AC-G3: Every `reference-list` entry includes the required limitation sentence.
- AC-G4: No suggestion is applied to the input automatically.
- AC-G5: Heuristic suggestions are labelled "Suggestion" and are never shown as verified facts.

---

### F4. Professional Validation Reports and Print Functionality

#### F4.1 Purpose

Let a user produce a clean, printable summary of a validation run that they can file, share with a colleague, or save as PDF using the browser's print dialog. The report must carry the structural-only disclaimer and the timestamp.

#### F4.2 Users

Chartered accountants, company secretaries, and compliance teams preparing working papers.

#### F4.3 Functional requirements

- FR-R1: "Generate report" action creates a `ReportModel` from the current report and analytics. The report view appears in-page.
- FR-R2: "Print report" action calls `window.print()`. The print stylesheet displays only the report.
- FR-R3: "Copy report as text" action copies a plain-text version, using the same model.
- FR-R4: Report content:
  - Title: "CIN & LLPIN Validation Report".
  - Generated at (local timestamp, from `formatTimestamp`).
  - Source: "Typed input" or "Imported file: <file name>" (see F4.5 on file name privacy).
  - Summary totals and quality rates.
  - Analytics distributions (F1), as tables only in print (charts do not need to print, tables are authoritative).
  - Full results table: line, identifier (normalized), type, status, decoded key fields, error codes, warning codes.
  - Structural-only disclaimer at the top and in the footer.
  - Page footer with page number (CSS counter) and the disclaimer text.
- FR-R5: The report paginates for print. Table header repeats on each printed page.
- FR-R6: Report generation for more than 1,000 rows is not supported. The report shows a limit message if the input exceeds the existing limit; this should not happen with existing validation limits.
- FR-R7: The report does not include the raw input text, only normalized identifiers and original values where they differ.
- FR-R8: Report view has a "Close report" action that returns focus to the triggering button.

#### F4.4 Print stylesheet requirements

- Use `@media print` in `src/features/reports/print.css` (imported globally).
- Hide all application chrome: header, hero, input, filters, footer navigation, buttons, and the rest of the results UI.
- Show the report container only.
- Page size A4 and US Letter both supported via `@page { size: A4; margin: 15mm; }` with a note that the user's browser settings may override it.
- Colors: print in grayscale-safe palette; status conveyed by text, not color.
- Avoid `position: fixed` elements in print output.
- Table rows do not break across pages: `tr { break-inside: avoid; }`.
- Links: none in report, or if present, print the URL in text.

#### F4.5 Privacy considerations in reports

- The report contains the identifiers the user validated. This is user data. The user is informed in the Report view before printing: "This report contains the identifiers you validated. Store or share it according to your own data-handling rules."
- The file name is not included in the report by default. If the imported file name is shown, it must be the user's own choice via a checkbox "Include file name in report", default off.
- The report must not include browser or device information.

#### F4.6 Report model

```ts
interface ReportModel {
  title: 'CIN & LLPIN Validation Report';
  generatedAt: string; // formatted for display
  source: { kind: 'typed' } | { kind: 'csv'; fileName: string | null };
  summary: AnalyticsSummary['totals'] & { errorRatePercent: number | null };
  distributions: {
    byType: readonly DistributionItem[];
    byListingStatus: readonly DistributionItem[];
    byDecade: readonly DistributionItem[];
  };
  rows: readonly ReportRow[];
  disclaimer: string;
}

interface ReportRow {
  line: number;
  identifier: string; // normalized
  original: string | null; // null when equal to identifier
  type: string;
  status: 'Valid' | 'Invalid' | 'Duplicate';
  keyFields: readonly { label: string; value: string }[];
  errorCodes: readonly string[];
  warningCodes: readonly string[];
}
```

`buildReportModel(report, analytics, options)` is pure. `options.includeFileName` defaults to false.

Status mapping rules: a duplicate entry is `Duplicate` regardless of validity; otherwise `Valid` if `isValid`, else `Invalid`. Unknown-type entries are `Invalid`.

#### F4.7 Plain-text copy format

Tab-separated header and rows, followed by the disclaimer sentence, using the same `ReportModel`. Uses the same CSV-injection guard as the CSV exporter if the copy is later pasted into a spreadsheet; since clipboard text is not a file, the guard is applied to any cell beginning with `=`, `+`, `-`, or `@` for consistency. Document this in the Decision Log.

#### F4.8 Edge cases

| Case                                        | Required behavior                                                                                                                                                     |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Empty report                                | Report button disabled, with help text explaining why.                                                                                                                |
| Only invalid entries                        | Report generated with status summary; no "all valid" wording.                                                                                                         |
| 1,000 rows                                  | Print paginates; test in Chrome print preview manually; rendering time under 200 ms.                                                                                  |
| Browser blocks `window.print`               | Catch the error, show a message "Printing is not available in this browser. Use Copy report as text or your browser's menu to print."                                 |
| Print dialog canceled                       | No state change; focus returns to the button.                                                                                                                         |
| Long identifier (10,000 chars)              | Cannot occur after existing limits; if it does, truncate display to 64 characters with an ellipsis and mark "truncated in report".                                    |
| Special characters (`<`, `&`, quotes)       | React escaping; no `dangerouslySetInnerHTML`. Test with a fixture.                                                                                                    |
| User switches input after generating report | Report becomes stale. Show a notice "The results changed after this report was generated. Regenerate to update." Do not auto-update the report while it is displayed. |

#### F4.9 Security

- All report content rendered via React text nodes.
- No external resources in the report (no remote fonts or images).
- `window.print` is called only from a user gesture handler.
- The clipboard write is called only from a user gesture handler.

#### F4.10 Tests

Unit:

- `buildReportModel` status mapping for valid, invalid, duplicate, unknown.
- `includeFileName` false by default; file name absent when false.
- Plain-text export line count equals rows + header.
- Injection guard applied in plain-text export.
- Stale-report detection: a hash or counter of the source report changes when input changes.

Component:

- `ReportView` renders title, timestamp, disclaimer, and all rows.
- Print button calls `window.print` (mocked) exactly once.
- Print failure shows fallback message.
- Close returns focus to the trigger.
- Special-character fixture renders literal text.

Integration:

- Generate report from typed input and from CSV import; assert row count equals results table row count.

Manual (recorded in `docs/testing-strategy.md`):

- Chrome print to PDF, A4 and Letter, 1 page and 40 page reports. Verify footer disclaimer and page numbers on every page. Verify table header repeats.
- Edge print to PDF.
- Firefox print preview.

#### F4.11 Acceptance criteria

- AC-R1: Every printed page contains the structural-only disclaimer in the footer.
- AC-R2: The report contains no raw input text unless the original differs from the normalized identifier.
- AC-R3: The file name is absent unless the user checked the option.
- AC-R4: Print output hides all application controls.
- AC-R5: Report totals match analytics totals for the same run.
- AC-R6: Stale report notice appears within one render cycle after input changes.

---

### F5. CSV Upload, Preview, and Bulk Processing

#### F5.1 Purpose

Let a user upload a delimited text file, choose which column holds identifiers, preview the first rows, and validate the selected column with the existing bulk validator. The file is processed entirely in the browser.

#### F5.2 Users

Professionals with client lists exported from spreadsheets.

#### F5.3 Accepted inputs

- File extensions: `.csv`, `.txt`, `.tsv`. Extension check is advisory only; the parser decides.
- MIME types: `text/csv`, `text/plain`, `text/tab-separated-values`, or empty. Other MIME types show a warning but are not blocked, because operating systems report MIME types inconsistently. The file is still rejected if it is not decodable text (see F5.6).
- Maximum file size: **1 MB** (1,048,576 bytes). Configurable constant `CSV_MAX_BYTES`.
- Maximum rows processed: **1,001 data rows** read (one more than the identifier limit so the limit message can show). Rows beyond the limit are not parsed into results.
- Maximum characters per cell processed: **200**. Longer cells are truncated for processing and flagged in the preview as "truncated"; this only affects the identifier column, where the validator will return INVALID_LENGTH anyway. Document this as a deliberate choice.

#### F5.4 Functional requirements

- FR-C1: File input via a button and via drag-and-drop onto a drop zone. Drop zone is keyboard accessible through the button; drag-and-drop is an enhancement.
- FR-C2: After selection, show file name, size, and detected delimiter.
- FR-C3: Parse the file using the chosen parser (Section F5.9).
- FR-C4: Header detection: if the first row contains a cell matching (case-insensitive, trimmed) one of `CIN`, `LLPIN`, `Identifier`, `Company Identifier`, `LLP Identifier`, `Registration`, then that column is preselected and the first row is treated as header. Otherwise, the user decides with a toggle "First row is a header" (default: detected value).
- FR-C5: Column selector lists all column names (or "Column 1", "Column 2" for headerless files). Default is the detected identifier column, otherwise column 1.
- FR-C6: Preview shows the first 20 data rows with the selected column highlighted, and row numbers as file line numbers.
- FR-C7: "Validate selected column" runs `validateBulk` on the selected column's values, joined with newlines, preserving original line order and mapping each result back to its source row number. Line numbers in results refer to the **file row number**, not the position within the column. Document the mapping rule.
- FR-C8: Blank cells are treated as blank lines and counted in `blankLinesSkipped`.
- FR-C9: After validation, the results view shows an import summary: file name (not shown in print unless opted in), rows read, rows skipped (blank), rows beyond the limit, and the source type.
- FR-C10: "Remove file" clears the import state and returns the app to the typed-input state (or to the empty state).
- FR-C11: The import never writes to storage.

#### F5.5 Delimiter detection

- Candidate delimiters: comma, semicolon, tab, pipe.
- Choose the delimiter whose parse of the first 20 lines produces the most consistent column count (mode), with ties resolved in the order comma, semicolon, tab, pipe. Show the detected delimiter with a dropdown override.
- Semicolon is common in Excel exports for Indian locales; test explicitly.

#### F5.6 Encoding handling

- Read as UTF-8 via `File.text()` (or `FileReader` if `File.text` is unavailable in the test environment).
- Strip a leading UTF-8 BOM.
- If the decoded text contains U+FFFD (replacement character), show a warning: "Some characters could not be read. Save the file as UTF-8 CSV and try again." Validation still runs; identifiers with replaced characters will fail validation, which is correct behavior.
- Do not attempt charset guessing.
- Normalize CRLF and CR line endings to LF before parsing, in the parser's input step only.

#### F5.7 Parsing rules

- RFC 4180 semantics: quoted fields, escaped quotes (`""`), embedded delimiters and newlines inside quotes.
- Empty trailing line ignored.
- Rows with fewer cells than the selected column index: the cell is treated as blank.
- Rows with more cells: extra cells ignored.
- Parser errors (for example unclosed quote): the parser reports the row number where the error began, and the import shows an error alert. The app does not validate a partially parsed file. The user can fix the file and re-upload.

#### F5.8 Limits and failure messages

| Condition                                                                                                                   | Message (exact text in `constants/validationMessages` or import messages file)                                                  |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| File larger than 1 MB                                                                                                       | "This file is larger than 1 MB. Split it into smaller files and upload each one."                                               |
| Not a text file (decoding yields many replacement characters, threshold: more than 1 percent of characters or any NUL byte) | "This file does not appear to be a text CSV file. Export it as CSV from your spreadsheet and try again."                        |
| Empty file                                                                                                                  | "The file is empty."                                                                                                            |
| Header only                                                                                                                 | "The file has a header row but no data rows."                                                                                   |
| More than 1,000 data rows                                                                                                   | "This file has more than 1,000 rows. Only the first 1,000 rows were validated." Processing continues with the first 1,000 rows. |
| Selected column index out of range (after header change)                                                                    | "The selected column does not exist in this file. Choose another column."                                                       |
| Parser error                                                                                                                | "The file could not be read because of a formatting problem near row N. Check for unclosed quotes and try again."               |

#### F5.9 Parser choice

Options:

1. Use **PapaParse** (MIT licence), pinned to an exact version. Mature, handles RFC 4180 and delimiter detection.
2. Write a custom parser.

**Decision for this specification: use PapaParse**, pinned to an exact current version, because hand-written CSV parsing is a common source of defects. Record the bundle size increase in `docs/architecture.md`. If its gzipped size exceeds the Section 1.4 budget, the implementing agent must stop and record the choice for human review before proceeding with a custom parser. Do not silently switch parsers.

Use PapaParse in streaming-off, synchronous mode for files at or below 1 MB. Parse in a Web Worker only if the benchmark exceeds 300 ms; record the benchmark result.

#### F5.10 Preview and performance

- Preview renders at most 20 rows, regardless of file size.
- Parsing and validation run in a hook with a loading state. The UI shows "Reading file…" and then "Validating N rows…" via an `aria-live` region.
- The parse runs after the file is read; do not block the file picker.

#### F5.11 Security

- Treat file content as untrusted text. Never execute, evaluate, or render it as HTML.
- Render cells through React text nodes only.
- Do not send the file anywhere.
- Revoke any object URL created for the file.
- Do not use the file name in `document.title`.
- File name shown in UI only as text, escaped by React.
- Do not place file contents in the URL.
- Reject files whose name contains path separators; the browser does this, but the UI should not display a path.
- CSV injection: exported CSV continues to pass through the injection guard (existing rule). Imported values are never written to the DOM as formulas.

#### F5.12 Edge cases (test matrix)

| Case                                                                               | Expected behavior                                                                                                                                            |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UTF-8 BOM                                                                          | Stripped; first header name correct.                                                                                                                         |
| CRLF line endings                                                                  | Parsed as LF; row numbers correct.                                                                                                                           |
| Quoted identifier with comma inside (for example `"L17110MH1973PLC019786, extra"`) | Parsed as single cell; validator reports INVALID_LENGTH.                                                                                                     |
| Multiline quoted cell                                                              | One cell with embedded newline; line numbers keep file row numbers; validator treats the cell as one identifier and reports the error.                       |
| Semicolon delimiter                                                                | Detected.                                                                                                                                                    |
| Tab delimiter (`.tsv`)                                                             | Detected.                                                                                                                                                    |
| All cells blank in the selected column                                             | Import summary shows all blank; empty-results state.                                                                                                         |
| Duplicate identifiers across rows                                                  | Handled by `validateBulk`; first occurrence counts.                                                                                                          |
| Header row only                                                                    | Error message from F5.8.                                                                                                                                     |
| 1,001 rows                                                                         | First 1,000 validated; message shown.                                                                                                                        |
| 1 MB exactly                                                                       | Accepted. 1 MB plus one byte rejected.                                                                                                                       |
| Binary file renamed `.csv`                                                         | Rejected by the text check.                                                                                                                                  |
| Column name with leading spaces                                                    | Trimmed for matching.                                                                                                                                        |
| Duplicate header names                                                             | First occurrence used for column selection; a warning shows the duplicate names.                                                                             |
| Very wide file (500 columns)                                                       | Column selector uses a scrollable list; preview shows only the selected column plus the first two columns.                                                   |
| Excel "CSV UTF-8" export                                                           | Accepted, BOM stripped.                                                                                                                                      |
| Windows-1252 accented character in a name column                                   | Non-selected column, not validated. No warning, because the selected column is clean. Only the selected column's replacement characters trigger the warning. |

#### F5.13 Tests

Unit (`parseCsvText`, `detectColumn`, `importLimits`, `decodeFileText`):

- Every row of the F5.12 matrix.
- Delimiter detection across comma, semicolon, tab, pipe.
- Header detection synonyms.
- Limit boundaries (1,000 vs 1,001; 1 MB vs 1 MB + 1).
- Binary detection with NUL bytes and replacement characters.

Component:

- `CsvUploadPanel`: select file via `userEvent.upload`; preview renders; column change updates highlight.
- Error alert displays the correct message for each failure in F5.8.
- "Remove file" resets state.

Integration:

- Upload a 50-row CSV with mixed valid, invalid, duplicate, and blank rows; validate selected column; assert results count, line numbers mapping to file rows, and dashboard totals.

Performance test: parse and validate a generated 1,000-row, 1 MB file; record elapsed time; assert under the Section 3.6 budget with the generous threshold.

#### F5.14 Acceptance criteria

- AC-C1: Files above 1 MB are rejected before parsing.
- AC-C2: Line numbers in results equal the file's physical row numbers, verified by test with blank rows and a multiline quoted cell.
- AC-C3: Preview shows at most 20 data rows.
- AC-C4: No file content is written to storage or sent over the network (verified by the privacy test, Section F7.6).
- AC-C5: Validation results for a CSV are identical to validation results for the same identifiers typed into the textarea, for any input the validator accepts (property-style test with generated lists).

---

### F6. CIN and LLPIN Educational Guide

#### F6.1 Purpose

Explain what CINs and LLPINs are, how the app reads them, what each segment means where that is documented, what the app cannot determine, and where to check registration status. Written for professionals who need to explain identifiers to clients.

#### F6.2 Functional requirements

- FR-E1: A guide section with sub-sections: "What is a CIN?", "Reading a CIN, segment by segment", "What is an LLPIN?", "What this tool can and cannot tell you", "Where to verify", "Glossary".
- FR-E2: The CIN segment section links to the segment explainer (F2) for a worked example.
- FR-E3: The LLPIN section states the verified facts only. Where the LLPIN structure is unverified, it says so in a visible note.
- FR-E4: Glossary terms: CIN, LLPIN, MCA, listed company, unlisted company, classification, incorporation year, registration number, structural validation, reference list, duplicate entry.
- FR-E5: Each factual statement carries a source reference (number linking to the sources list). Unsourced statements are prohibited.
- FR-E6: The guide includes the structural-only disclaimer in its "What this tool can and cannot tell you" section.
- FR-E7: The guide is static content, rendered from typed content files. No CMS, no fetch.

#### F6.3 Content governance

- Content lives in `src/features/education/content/*.ts` as typed objects with `sourceIds: readonly SourceId[]`.
- `SourceId` maps to entries in `docs/sources.md`, which must exist. A test checks that every `sourceId` used in content exists in a generated or maintained `sources.ts` index.
- A content item with `verification: 'unverified'` must render a visible "Unverified" tag.
- Copy must not promise completeness of code tables.

#### F6.4 Edge cases

- Guide content is long: must be navigable by an in-page table of contents, with the TOC anchor links working.
- Glossary has duplicate terms: test catches duplicates.
- Screen reader order: headings in correct hierarchy (h2 for sections, h3 for sub-sections).

#### F6.5 Tests

Unit: content integrity (all `sourceIds` resolve; no empty strings; glossary has unique keys; every `unverified` item carries the tag flag).

Component: TOC links move focus to the target heading; "Unverified" tag renders when flagged; glossary renders each term once.

Accessibility: axe test on the guide component.

#### F6.6 Acceptance criteria

- AC-E1: Every factual claim in the guide has a source reference or an "Unverified" tag.
- AC-E2: The guide contains no statement that a CIN or LLPIN confirms registration.
- AC-E3: TOC links are operable by keyboard.
- AC-E4: Content integrity test passes.

---

### F7. Privacy Transparency

#### F7.1 Purpose

State clearly and accurately what the application does and does not do with identifiers and files, in a way that a reviewer can verify. Provide a control to clear all session data.

#### F7.2 Functional requirements

- FR-P1: A Privacy panel (linked from the footer) that explains, in plain language:
  - Identifiers and uploaded files are processed in the browser.
  - The application does not send identifiers or file contents to any server it operates. (This is true by design; the privacy test in F7.6 verifies that the application code makes no network calls during validation and import.)
  - Nothing is saved to browser storage by the application.
  - The application does not use analytics or advertising trackers. **Verify this claim against the repository and the Vercel project settings in Phase 0 before the copy is published.** If Vercel Analytics or Speed Insights is enabled, the copy must say so and must not claim "no analytics".
  - The hosting provider (Vercel) serves the application files and may keep standard request logs for those files. The application does not transmit identifiers in requests, so identifiers are not part of those requests. Phrase this accurately; do not claim the host keeps no logs.
  - Printing, saving as PDF, and copying use the browser or operating system, which may keep their own history or clipboard data. The user is responsible for those copies.
  - Downloaded CSV files are saved to the user's device by the browser.
- FR-P2: "Clear all data" button: resets identifiers, CSV import state, report, filters, sort, expansion, and segment selection. Confirms with an inline confirmation (not `window.confirm`, to keep behavior consistent and testable). Cancel returns focus.
- FR-P3: After clearing, the page shows the initial empty state and an alert "All data on this page has been cleared."
- FR-P4: The Privacy panel states what is kept in memory until the tab is closed or reloaded.
- FR-P5: Provide a "What we don't collect" list in the panel, aligned with the verified behavior.
- FR-P6: Every statement in the panel is listed in `privacyStatements.ts` with an `id`, and each id is referenced in the privacy test so that an edit cannot silently remove a claim without test updates.

#### F7.3 Accuracy rules for copy

- Do not use the words "secure", "encrypted", "GDPR compliant", "certified", or "approved" without evidence. These are prohibited unless verified and recorded in `docs/sources.md`.
- Do not claim that the application is audited.
- Do not claim that no logs exist anywhere.

#### F7.4 Edge cases

- Clear all data while a CSV is parsing: cancel the parse (PapaParse supports abort in asynchronous mode; in synchronous mode, the operation completes before the state is updated, and the result is discarded if the import ID no longer matches). Implement with an import token: each import has an ID; results for a stale ID are ignored.
- Clear all data while a report is displayed: report view closes.
- Clipboard content after clear: the app cannot clear the system clipboard. The UI must not claim that it did. Copy confirmation remains until dismissed.
- Browser private mode: the app works without storage; no code path should fail if storage is unavailable.

#### F7.5 Security

- Clear action removes references to the text and file contents so they can be garbage-collected. Do not rely on this for security guarantees; state in the panel that the browser's memory management applies.
- No secrets are present in the repository or in the bundle.

#### F7.6 Tests

Privacy test (required, run in CI):

- Mock `fetch`, `XMLHttpRequest`, `navigator.sendBeacon`, and `WebSocket`, and spy on `localStorage.setItem`, `sessionStorage.setItem`, and `indexedDB.open`.
- Perform each of the following flows: typed validation, sample load, CSV upload and validation, analytics view, segment explainer, report generation, copy actions, CSV export, clear all data.
- Assert zero network calls and zero storage writes.
- The test must fail if any future code introduces these calls.

Note: this test does not prove the absence of browser-level or host-level logging. The panel copy reflects that limit.

Component:

- Clear button requires confirmation; cancel leaves data intact; confirm clears all states (assert via a rendered integration of each feature).
- Stale import result is ignored after clear.
- Privacy panel renders every statement id.

Content test: `privacyStatements.ts` ids are unique and the required claim set (listed in the test file) is present.

#### F7.7 Acceptance criteria

- AC-P1: The privacy test passes for every listed flow.
- AC-P2: No claim in the panel is absent from the Phase 0 verification record. Each claim has a verification note: "verified in code", "verified in Vercel settings", or "design statement".
- AC-P3: Clear all data resets every feature state and the empty state is shown.
- AC-P4: The panel uses none of the prohibited words in Section F7.3.

---

## 6. Integrated Application Behavior

### 6.1 Results area composition

The results area is composed of tabs or sections, in this order:

1. Summary cards (existing).
2. Results table with filters (existing).
3. Analytics dashboard (F1), collapsible.
4. Import summary (F5), shown only when the source is CSV.
5. Guidance (F3) is within row expansion, not a separate section.
6. Report view (F4), shown on demand.

Tabs are not required. If the page is long, use section headings and in-page navigation. Keep existing behavior of the results table unchanged.

### 6.2 Input composition

- Typed input (existing textarea) and CSV upload (F5) are two input modes. The active mode is a segmented control, "Type or paste" and "Upload CSV".
- Switching modes does not validate automatically. The user clicks Validate in the active mode.
- Switching modes after validation keeps the last report visible and labelled with its source until the user validates again. The report source label updates accordingly.

### 6.3 Segment explainer placement

Placed beneath the results table, with a "Explain a CIN" heading. It can be populated from the sample, from the typed input's first CIN, or from a "Explain" action in row expansion.

### 6.4 Print behavior

- The print stylesheet hides everything except the element with `data-print-region="report"`.
- The report region is rendered in the DOM only when generated. Hidden with `hidden` attribute when closed, so print sees only the generated report.
- Print styles are included in the production bundle; verify with the built CSS.

### 6.5 Session state reset rules

"Clear all data" and "Remove file" follow the rules in F5.4 and F7.2. Validate action replaces the report and clears stale report notices.

---

## 7. Security Considerations (Consolidated)

| Risk                                                  | Mitigation                                                                                                                                                                                  | Verification                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Cross-site scripting via identifiers or file contents | React text rendering only; no `dangerouslySetInnerHTML`; ESLint rule against it                                                                                                             | Lint rule; test with script-tag fixtures                                     |
| CSV formula injection in exports and clipboard        | Guard on cells starting with `=`, `+`, `-`, `@`                                                                                                                                             | Unit tests on exporter and clipboard formatter                               |
| Malicious large file (memory exhaustion)              | 1 MB limit; 1,001-row read cap; 200-char cell cap                                                                                                                                           | Limit tests                                                                  |
| Binary or non-text file processed as text             | Text check (NUL bytes and replacement ratio)                                                                                                                                                | Binary tests                                                                 |
| Data leakage through URLs or titles                   | No identifiers in URL or `document.title`                                                                                                                                                   | Test asserts `location.href` and `document.title` unchanged after validation |
| Data leakage through logs                             | `no-console` lint rule in feature code; error codes only                                                                                                                                    | Lint; code review checklist                                                  |
| Data persistence                                      | No storage calls                                                                                                                                                                            | Privacy test                                                                 |
| Network exfiltration                                  | No fetch or beacons in feature code                                                                                                                                                         | Privacy test                                                                 |
| Dependency vulnerabilities                            | `npm audit` in Phase 5; record results; upgrade where non-breaking                                                                                                                          | Release checklist                                                            |
| Supply-chain drift                                    | Pin exact versions for new dependencies (PapaParse); commit lock file                                                                                                                       | Lock file diff review                                                        |
| Clickjacking or framing                               | If hosting supports headers, set `X-Frame-Options: DENY` or CSP `frame-ancestors 'none'` via `vercel.json`. If not supported in the chosen hosting configuration, document as a limitation. | Phase 0 verifies Vercel config; document result                              |
| Content-Security-Policy                               | If a CSP meta tag exists in the repository, all new features must work under it, including print. PapaParse must not require `unsafe-eval`.                                                 | Manual load under CSP; automated test if feasible                            |
| Misleading trust signals                              | Prohibited words in copy; structural disclaimer everywhere                                                                                                                                  | Content tests                                                                |

### 7.1 Input size and algorithmic safety

- Validation regexes must be linear-time. Review every regex used in new code; avoid nested quantifiers. Add a test that runs each regex against a 10,000-character string and asserts completion within 50 ms.
- Levenshtein is computed only for state-code suggestions, on strings of length 2 to 3, so cost is trivial. Cap input length to 3 characters before computing.

---

## 8. Dependencies

| Dependency                               | Feature         | Decision                                                                                        | Required verification                                             |
| ---------------------------------------- | --------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| PapaParse (exact pinned version)         | F5              | Adopt                                                                                           | Licence check (MIT); bundle size; no `eval` usage; test under CSP |
| `@types/papaparse` if needed             | F5              | Adopt if the package version lacks bundled types                                                | Type check                                                        |
| `@axe-core/react` or `axe-core` in tests | All             | Dev dependency only, for automated accessibility tests                                          | Installs cleanly offline after lock                               |
| Playwright                               | Release testing | Optional. Adopt only if the release checklist requires browser tests and a decision is recorded | Decision record in Phase 0                                        |

No charting library. No state library. No router. No UI kit.

---

## 9. Testing Strategy

### 9.1 Golden corpus (regression backbone)

- Create `src/tests/golden/corpus.ts` containing at least 300 identifiers: valid CIN examples (synthetic), invalid length, invalid characters, invalid state codes, invalid years, invalid classification formats, unknown classifications, LLPIN candidates, unknown types, whitespace variants, lowercase variants, duplicates, blank lines, and the assignment example.
- Before Phase 1 begins, capture the current output of `validateBulk` for the corpus as JSON in `src/tests/golden/baseline.json`. Commit it.
- A golden test runs in CI, compares current output to `baseline.json`, and fails on any difference. Intentional changes require updating the baseline in a dedicated commit with a Decision Log entry.
- The golden test is the primary proof of "preserve existing validation behavior".

### 9.2 Test levels

| Level         | Tooling                                                           | Scope                                                                 |
| ------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------- |
| Unit          | Vitest                                                            | Logic functions, parsers, mappers, formatters, content integrity      |
| Component     | Vitest, React Testing Library, user-event                         | Each new component in isolation                                       |
| Integration   | Vitest, RTL                                                       | Flows across features: typed, CSV, analytics, report, guidance, clear |
| Privacy       | Vitest with network and storage spies                             | Section F7.6                                                          |
| Golden        | Vitest                                                            | Section 9.1                                                           |
| Accessibility | axe in Vitest, plus manual keyboard and screen reader spot checks | Each feature                                                          |
| Print         | Manual, recorded                                                  | Section F4.10                                                         |
| Performance   | Vitest with timing assertions (generous thresholds)               | Sections 3.6, F1, F5                                                  |
| Release smoke | Manual on production build                                        | Section 10.3                                                          |

### 9.3 Coverage targets

- `src/utils` and `src/features/**/logic`: at least 90 percent line coverage.
- Components: at least 80 percent line coverage.
- Coverage must not decrease from the Phase 0 baseline.

### 9.4 Test data

- Synthetic identifiers only, marked clearly in fixtures as synthetic. Do not use real company identifiers as test data, even if found online.
- The assignment example is permitted because it is the assignment's own example.

---

## 10. Release and Regression Requirements

### 10.1 Pre-release gates (all must pass)

```
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run test:coverage
npm run build
npm audit --omit=dev   (record result; no unfixed high or critical in runtime dependencies without a recorded decision)
```

### 10.2 Regression checklist (run before every release)

1. Golden test passes with no unexplained diff.
2. Typed input: paste 50 mixed identifiers, validate, check summary counts against the golden expectation.
3. Results table: search, status and entity filters, sorting, row expansion, copy identifier, copy results.
4. CSV export from typed input and from CSV import; open in a spreadsheet; check encoding and columns.
5. CSV import: BOM file, semicolon file, 1,001-row file, binary file, header-only file.
6. Analytics: totals equal table counts.
7. Segment explainer: all six segments visible for a CIN; keyboard selection.
8. Guidance: each error code shows guidance in row expansion.
9. Report: generate, print preview in Chrome, copy as text.
10. Privacy panel renders; clear all data resets everything.
11. Responsive check at 375, 768, and 1280 px.
12. Keyboard-only traversal of the full page.
13. Production build served with `npm run preview`.
14. After deployment: open the production URL, repeat items 2, 5, 9, 10, and confirm.
15. Record results in `docs/release-notes/<version>.md` with the actual outcomes.

### 10.3 Versioning and release process

- Semantic versioning: this upgrade is a minor version bump (new features, no breaking validation changes). Record the version in `package.json`.
- A `CHANGELOG.md` entry lists each feature ID and each golden baseline change, if any.
- Release on a branch, deploy a Vercel preview, run the regression checklist against the preview, then merge to `main`.
- Rollback: promote the previous production deployment in the Vercel dashboard. Record the deployment IDs in the release note.
- Do not claim production deployment is successful until the production URL is opened and the smoke test result is recorded with the date and time.

### 10.4 Post-release monitoring

- No server-side monitoring is available or required, because the application has no backend. Monitoring is limited to:
  - Vercel build status.
  - Manual smoke test after each release.
  - Reports from users via the GitHub issues page, if enabled.
- If Vercel analytics is enabled, record it in the privacy panel copy and release note (see F7.2).

### 10.5 Regression rules

- Any change to `src/utils/cinValidator.ts`, `llpinValidator.ts`, `identifierParser.ts`, `bulkValidator.ts`, `csvExporter.ts`, or the constant tables requires: golden test run, reason in the Decision Log, and reviewer sign-off in the pull request.
- A change to any error message string changes golden output. Message changes must be listed in the changelog.

---

## 11. Phased Implementation Sequence

Each phase ends with: passing gates, updated documentation, a Decision Log entry, and a short report to the user listing files changed and test results copied verbatim. Do not start a phase until the previous phase's gates pass.

### Phase 0: Audit and baseline (blocking)

1. Clone or inspect the repository at its current default branch. Record the commit hash.
2. Produce `docs/upgrade-baseline.md` per Section 0.2.
3. Run the existing gates. Record results.
4. Create the golden corpus and capture `baseline.json` (Section 9.1). Commit.
5. Verify the Vercel project settings: build command, output directory, analytics status. Record.
6. Verify the claims needed for F7 (no analytics, no storage calls) by code search for `localStorage`, `sessionStorage`, `indexedDB`, `fetch`, `XMLHttpRequest`, `sendBeacon`, `navigator.sendBeacon`, and any third-party script tags in `index.html`. Record results.
7. Confirm whether the repository's `CLAUDE.md` matches the master specification. Record differences.
8. Decide and record: PapaParse adoption, Playwright adoption (default: no), and CSP presence.

Exit gate: `docs/upgrade-baseline.md` complete; golden baseline committed; no unresolved blocker.

### Phase 1: Shared foundations and privacy guardrails

1. Add `StructuralDisclaimer`, `FeatureErrorBoundary`, format helpers, and the `no-console` lint rule for feature paths.
2. Add the privacy test harness (F7.6) and run it against the existing app. It should pass before any feature is added. If it fails on existing code, record the finding before proceeding.
3. Add the Privacy panel (F7) and "Clear all data" (initial version clears only existing state).

Exit gate: golden test unchanged; privacy test passing; accessibility check on new components.

### Phase 2: Error guidance (F3)

1. Implement the guidance content and the exhaustiveness type.
2. Implement deterministic suggestions and Levenshtein.
3. Wire guidance into row expansion.

Exit gate: guidance tests pass; golden unchanged; no auto-applied suggestions.

### Phase 3: Segment explainer (F2)

1. Extract internal helpers and implement `evaluateCinSegments`. Confirm the golden test still passes after extraction, before writing the component.
2. Implement the explainer component and the row-level "Explain" action.
3. Run the consistency test over the corpus.

Exit gate: consistency test passes; golden unchanged.

### Phase 4: Analytics (F1)

1. Implement `computeAnalytics` and tests.
2. Implement `DistributionChart`, `KpiTile`, and `AnalyticsDashboard`.
3. Integration test for dashboard-table equality.

Exit gate: AC-A1 through AC-A6 verified.

### Phase 5: CSV import (F5)

1. Add PapaParse (exact version). Record bundle size.
2. Implement decoding, delimiter detection, header detection, limits, and messages.
3. Implement `useCsvImport` with import tokens (for F7.4 stale-result handling).
4. Implement `CsvUploadPanel`, `ColumnSelector`, `CsvPreviewTable`.
5. Integrate with `validateBulk` and map line numbers to file rows.
6. Run the F5.12 matrix and the performance test.

Exit gate: AC-C1 through AC-C5 verified; privacy test extended to CSV flows and passing.

### Phase 6: Reports and print (F4)

1. Implement `buildReportModel` and plain-text export.
2. Implement `ReportView` and the print stylesheet.
3. Implement stale-report detection and the file-name opt-in.
4. Manual print tests recorded.

Exit gate: AC-R1 through AC-R6; manual print results recorded in `docs/testing-strategy.md`.

### Phase 7: Education (F6)

1. Write content files with source IDs. Verify each source is in `docs/sources.md`.
2. Implement the guide components and TOC.
3. Run content integrity tests and axe.

Exit gate: AC-E1 through AC-E4.

### Phase 8: Hardening and release

1. Complete the Section 10.1 gates.
2. Run the Section 10.2 regression checklist on a Vercel preview.
3. Update privacy copy with verified Vercel status from Phase 0.
4. Write `CHANGELOG.md` and the release note.
5. Merge, deploy, and run the production smoke test. Report the actual outcome only.

Exit gate: all acceptance criteria in this document marked verified with evidence.

---

## 12. Edge Case Register (Cross-Feature)

| ID  | Scenario                                                             | Affected features     | Expected outcome                                                                                              |
| --- | -------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------- |
| X1  | User validates typed input, then uploads a CSV, then validates again | F5, F1, F4            | Report source updates to CSV; analytics reflect CSV only; typed input retained in textarea but not in report. |
| X2  | User generates report, then edits input                              | F4                    | Stale notice shown; report not auto-updated.                                                                  |
| X3  | User clears data while CSV parse is in progress                      | F5, F7                | Parse result ignored; empty state shown.                                                                      |
| X4  | Guidance panel open for row, then row removed by new validation      | F3                    | Panel closes; expansion state reset.                                                                          |
| X5  | Segment explainer shows CIN, then user clears data                   | F2, F7                | Explainer returns to empty state.                                                                             |
| X6  | Print while analytics panel collapsed                                | F4                    | Report print shows analytics tables regardless of on-screen collapse state.                                   |
| X7  | Output CSV for file with duplicates                                  | F5, existing exporter | Duplicates appear with duplicate status; existing exporter rules apply.                                       |
| X8  | JavaScript disabled                                                  | All                   | Page shows a noscript message. The app cannot validate; this is acceptable and must be stated.                |
| X9  | Very slow device, 1,000 rows                                         | F1, F4, F5            | UI shows progress; no freeze beyond budget; no crash.                                                         |
| X10 | Clipboard permission denied                                          | Existing copy, F4     | Message shown; no state change.                                                                               |

---

## 13. Risks and Mitigations

| Risk                                                         | Likelihood              | Impact | Mitigation                                                            |
| ------------------------------------------------------------ | ----------------------- | ------ | --------------------------------------------------------------------- |
| Repository differs from assumptions in Section 0             | High (not yet verified) | High   | Phase 0 gate; reconcile before design work.                           |
| Refactoring validators changes output                        | Medium                  | High   | Golden corpus; refactor only in Phase 3 after extraction is verified. |
| Official rules incomplete, leading to overconfident guidance | Medium                  | High   | Reference-list scope labels; unverified tags; source IDs.             |
| Analytics or guidance mistaken as MCA verification           | Medium                  | High   | Disclaimer component mandatory; content tests.                        |
| Print output inconsistent across browsers                    | Medium                  | Medium | Print CSS minimal; manual test matrix; tables not charts in print.    |
| CSV parser defects                                           | Low with PapaParse      | High   | Test matrix; parser pinned.                                           |
| Bundle size grows beyond budget                              | Medium                  | Medium | Measure per phase; no chart library.                                  |
| Privacy copy inaccurate (for example, analytics enabled)     | Medium                  | High   | Phase 0 verification; privacy copy tied to verified statements list.  |
| Scope creep into MCA lookup                                  | Medium                  | High   | Out-of-scope list enforced in review.                                 |
| Heuristic suggestions misread as facts                       | Medium                  | Medium | "Suggestion" label; no auto-apply; heuristic note.                    |

---

## 14. Open Questions for the Product Owner

These must be answered before the relevant phase. The implementing agent should record each answer in the Decision Log and proceed with the stated default if no answer is provided within the phase.

1. Is the repository's `CLAUDE.md` the authoritative master file, and does it match the master specification? (Default: repository copy governs implementation details.)
2. Is Vercel Analytics or Speed Insights enabled on the production project? (Default: assume enabled until verified, and write privacy copy accordingly.)
3. Is PapaParse acceptable, or should a custom parser be used? (Default: PapaParse, per F5.9.)
4. Should the report include file names by default? (Default: no; opt-in per F4.5.)
5. Is Playwright acceptable for release tests? (Default: no; manual print tests only.)
6. Is a license selected? (Default: no license is added; the README states this. Do not guess a license.)
7. Are there any existing users or stakeholders whose expectations should shape guidance wording? (Default: none assumed.)

---

## 15. Glossary of Terms Used in This Specification

- **CIN**: Corporate Identification Number. The 21-character identifier structure described in the master specification, Section 3.2.
- **LLPIN**: Limited Liability Partnership Identification Number. Its verified structure must be taken only from `docs/sources.md`.
- **Structural validation**: checking an identifier's format, segments, and the app's reference lists. It does not confirm registration.
- **Reference list**: the app's tables of state codes and classification codes. These may be incomplete.
- **Golden corpus**: a fixed set of inputs whose validator output is recorded and compared on every test run.
- **Import token**: an identifier attached to each CSV import so that results from a cancelled or superseded import are ignored.
- **Stale report**: a report generated from input that has since changed.

---

## 16. Final Acceptance for the Upgrade

The upgrade is complete only when:

1. Phase 0 documentation exists and reconciles with the repository.
2. All acceptance criteria AC-A1 to AC-A6, AC-S1 to AC-S5, AC-G1 to AC-G5, AC-R1 to AC-R6, AC-C1 to AC-C5, AC-E1 to AC-E4, and AC-P1 to AC-P4 are verified with recorded evidence.
3. The golden corpus output is unchanged, or every change is recorded in the Decision Log and changelog with reviewer sign-off.
4. The privacy test passes for every flow in F7.6.
5. All gates in Section 10.1 pass with recorded output.
6. The regression checklist in Section 10.2 is complete on the preview and the production deployment.
7. The production URL has been opened and the smoke test result is recorded with the date and time.
8. Every unverified item in Section 0.3 is either documented as unverified in the UI copy or resolved with a source.

---

_End of specification._
