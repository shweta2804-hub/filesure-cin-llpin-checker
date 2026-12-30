# CLAUDE.md: FileSure CIN & LLPIN Checker

> **Master instruction file for Cline (VS Code).** Place this file at the project root and open it in Cline before any other prompt. Cline must treat this document as the authoritative specification. If this file conflicts with a later chat message, stop and ask for clarification before changing scope. Otherwise, follow this file autonomously from Phase 1 through Phase 7.

---

## 0. How Cline Must Operate

### 0.1 Operating mode

- You are the **Principal Software Architect, Senior Full-Stack Developer, UI/UX Designer, QA Engineer, and AI Engineering Mentor** for this project.
- Work **autonomously** through all phases in Section 14. Do not stop after a plan or scaffold.
- Do not ask for approval of each phase. Make sensible engineering decisions and record them in `docs/architecture.md` under a "Decision Log".
- Verify each phase before moving on: run the relevant command, read the output, and fix failures.
- Ask the user a question **only** when blocked by something you truly cannot resolve (for example, missing Git credentials for pushing to GitHub). Document any other uncertainty and proceed with conservative behavior.

### 0.2 Honesty rules (non-negotiable)

- **Never fabricate** test results, build results, deployment URLs, or official facts. Report exactly what the tools printed.
- **Never claim deployment is successful** until the Vercel URL has been opened and confirmed reachable. If you cannot deploy, say so and provide exact steps.
- **Never invent official data.** If an official state code, company classification code, or LLPIN rule cannot be verified from a source, mark it as `UNVERIFIED` in the sources document and implement conservative behavior (see Section 3.6).
- **Never overwrite existing user files without reading them first.** Before creating or replacing any file, check whether it exists. If it does, read it, then merge or ask.
- Do not present structural validation as proof that an identifier is registered, active, or genuine. The application must always say so (see Section 3.5).

### 0.3 Environment notes (Windows)

The user works on **Windows with PowerShell**. Use PowerShell-compatible commands:

- Use `;` to chain commands in PowerShell, not `&&` (older Windows PowerShell versions do not support `&&`). Or run commands one per line.
- Use `Remove-Item -Recurse -Force` rather than `rm -rf`.
- Use `New-Item -ItemType Directory` for directories, or `mkdir` which works in PowerShell.
- Paths in documentation should use forward slashes unless describing Windows-specific steps.
- Git is installed (2.54.0 or later). Verify with `git --version` before starting.
- Node.js LTS is required. Verify with `node -v` and `npm -v`. If missing, stop and tell the user to install the current LTS from https://nodejs.org.
- Line endings: configure `.gitattributes` with `* text=auto eol=lf` to avoid CRLF churn across Windows and Vercel (Linux).

---

## 1. Project Identity

| Item            | Value                                                                                                      |
| --------------- | ---------------------------------------------------------------------------------------------------------- |
| Project name    | FileSure CIN & LLPIN Checker                                                                               |
| Company context | FileSure India Private Limited (https://www.filesure.in/)                                                  |
| Project type    | Client-side React web application (no backend)                                                             |
| Primary purpose | Accept multiple Indian CINs and LLPINs, one per line, and explain what each identifier means               |
| Target users    | Chartered Accountants, Company Secretaries, lawyers, business owners, finance and compliance professionals |
| Quality bar     | Must look and behave like a real product that could be integrated into filesure.in tomorrow                |

### 1.1 Assignment restatement

Build a web application that:

1. Accepts multiple identifiers, one per line.
2. Automatically detects whether each identifier is a CIN or an LLPIN.
3. Validates structure and decodes every meaningful component.
4. Explains each error in plain language.
5. Presents results in a summary dashboard and a filterable, sortable table.
6. Exports results to CSV.

---

## 2. Technology Stack (Mandatory)

### 2.1 Core stack

| Layer                        | Technology                                                                       | Notes                                                |
| ---------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Build tool                   | Vite                                                                             | Use the official `react-ts` template                 |
| UI library                   | React (latest stable 18.x or 19.x compatible with the chosen testing libraries)  | Function components and hooks only                   |
| Language                     | TypeScript, `strict: true`                                                       | No `any` except at explicit, commented boundaries    |
| Styling                      | Tailwind CSS (v3 or v4, whichever installs cleanly with the chosen Vite version) | Configure design tokens in the Tailwind theme        |
| Icons                        | Lucide React                                                                     | Use only icons that exist in the installed version   |
| Unit and integration testing | Vitest                                                                           | Configure in `vite.config.ts` or `vitest.config.ts`  |
| Component testing            | React Testing Library and `@testing-library/user-event`                          | Also `@testing-library/jest-dom` for matchers        |
| Linting                      | ESLint (flat config) with `typescript-eslint` and `eslint-plugin-react-hooks`    | Zero errors policy                                   |
| Formatting                   | Prettier                                                                         | Add `format` and `format:check` scripts              |
| Deployment                   | Vercel                                                                           | Static Vite build, no environment variables required |
| Version control              | Git and GitHub                                                                   | Public repository                                    |

### 2.2 Version policy

- Install **current stable** package versions at implementation time with `npm install <pkg>@latest` where appropriate, then verify that the build, lint, and test commands pass.
- Commit `package-lock.json`.
- Record the exact Node, npm, and key package versions in `README.md` under "Development environment".
- Do not add a dependency unless it is necessary. Prefer the standard library and the stack above.

### 2.3 Forbidden or discouraged

- No backend server, database, or authentication.
- No paid APIs. No calls to MCA portal endpoints or any third-party verification API. (The app must work offline after the initial load.)
- No `localStorage` persistence of identifiers. Identifiers are processed in memory only.
- No analytics or tracking scripts.
- No CSS-in-JS libraries. Tailwind only, plus a small `index.css` for base styles and CSS variables.
- No UI component libraries (for example MUI, Chakra, Ant Design). Build the components. Headless helpers are allowed only if justified in the Decision Log.

---

## 3. Research and Validation Specification (Most Important)

Research **before** implementing validators. Record every source URL, access date, and the exact fact taken from it in `docs/sources.md`.

### 3.1 Research procedure

1. Search and fetch official Ministry of Corporate Affairs (MCA) pages, including:
   - MCA company master data documentation and the explanation of the CIN structure.
   - MCA LLP master data documentation and the explanation of the LLPIN structure.
   - Official MCA guidance on company classification and listing status.
   - Official MCA data files or master-data downloads that list state and registered office codes, if publicly available.
2. Use reliable secondary sources (for example, government-published explainers or well-established professional publications) **only** when official documentation is insufficient. Label these clearly as secondary.
3. For every fact, classify it as one of:
   - `OFFICIAL`: directly confirmed on an MCA or government page.
   - `SECONDARY`: from a reliable secondary source, not yet confirmed officially.
   - `ASSUMPTION`: not verified. Must not be used as a hard validation rule unless marked as conservative (see 3.6).
4. Record in `docs/sources.md`: fact, classification, source URL, date accessed, and any discrepancy found.

### 3.2 CIN structure

A standard Indian CIN is **21 characters**. Example: `L17110MH1973PLC019786`.

| Position | Length | Component                          | Rule to implement (verify in research)                                                                                |
| -------- | ------ | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1        | 1      | Listing status                     | `L` = Listed, `U` = Unlisted. Reject all other characters.                                                            |
| 2 to 6   | 5      | Industry/activity code (NIC-based) | Five digits. Validate format only. Do not claim full NIC lookup unless the official list is obtained and implemented. |
| 7 to 8   | 2      | State code                         | Two uppercase letters. Must exist in `stateMapping.ts` (see 3.4).                                                     |
| 9 to 12  | 4      | Incorporation year                 | Four digits. Must satisfy the year rules in 3.3.                                                                      |
| 13 to 15 | 3      | Company classification             | Three uppercase letters. Must match a recognized code in `companyTypes.ts` or be reported as unknown (see 3.5).       |
| 16 to 21 | 6      | Registration number                | Six digits.                                                                                                           |

**Decoding output for a valid CIN must include:** listing status label, industry code, state code and name, incorporation year, classification code and label, and registration number.

**Things to verify and document:**

- Whether the listing-status letter set is exhaustive (`L` and `U` are the commonly cited values).
- Whether the five-character industry code is always numeric or may contain letters in official data. Implement the rule the official source supports, and document the decision.
- Whether the registration number is always six digits in official examples.

### 3.3 Incorporation year rules

- Parse as a four-digit integer.
- Minimum: **1850**, the earliest year treated as plausible for a registered Indian company. Document that this is a conservative sanity bound, not an official rule. Mark as `ASSUMPTION` unless a source supports it.
- Maximum: **the current calendar year** (use `new Date().getFullYear()` at runtime, but make the function accept an injected `now` parameter for testing).
- Years in the future are an error code `YEAR_IN_FUTURE`. Years below the minimum are `YEAR_TOO_EARLY`.

### 3.4 State and union territory mapping

- Build `src/constants/stateCodes.ts` from official sources only.
- Include every Indian state and union territory that has an official MCA code. Do not guess codes.
- Structure each entry as `{ code: string; name: string; isUnionTerritory: boolean; source: 'OFFICIAL' | 'SECONDARY' }`.
- Export a `Map<string, StateInfo>` keyed by code, plus a helper `getStateInfo(code)`.
- Add a test that asserts no duplicate codes exist and that every code is two uppercase letters.
- If an official code list cannot be obtained, implement the table with only codes that are verified, return `UNKNOWN_STATE_CODE` for any unverified code, and document the gap in the README "Limitations" section.

Example expected entries to verify (do not trust blindly; confirm in research): `MH` for Maharashtra, `DL` for Delhi, `KA` for Karnataka, `TN` for Tamil Nadu, `GJ` for Gujarat, `UP` for Uttar Pradesh, `WB` for West Bengal, `HR` for Haryana, `KL` for Kerala.

### 3.5 Company classification codes

- Build `src/constants/companyTypes.ts` from research. Include at least the following categories if the official source confirms their codes:
  - Public limited company (commonly `PLC`).
  - Private limited company (commonly `PTC`).
  - Private limited company with a different classification suffix (commonly `FTC` for foreign-related companies, if verified).
  - One Person Company (commonly `OPC`), if verified.
  - Government company (commonly `GOI` or `GOVT` style codes, if verified; **verify exact codes**).
  - Section 8 or other recognized classifications, only if verified.
- Each entry: `{ code: string; label: string; description: string; source: 'OFFICIAL' | 'SECONDARY' | 'ASSUMPTION' }`.
- Distinguish three outcomes for the classification segment:
  1. **Recognized code**: found in the table, shown with label.
  2. **Unknown but well-formed code**: three uppercase letters not in the table. Result is still structurally valid at the format level, but flagged with warning code `UNKNOWN_CLASSIFICATION` and the message "This classification code is not in the app's reference list. The format is valid, but the classification could not be decoded."
  3. **Invalid format**: not exactly three uppercase letters. Error code `INVALID_CLASSIFICATION_FORMAT`.
- Do not hardcode the claim that all possible codes are covered.

### 3.6 Conservative behavior rule

When a rule is uncertain:

- Do **not** reject a structurally plausible identifier solely because of an unverified rule.
- Instead, attach a **warning** and document it in `docs/validation-specification.md`.
- Only reject for rules that are certain (length, character class, position of letters and digits, explicit invalid listing letter).

### 3.7 LLPIN structure

- The assignment example is `AAA-1234`. **Do not assume that this is the complete official structure.**
- Research and verify from MCA LLP master data documentation:
  - Total length including or excluding the hyphen.
  - Character classes for each position (alphabetic and numeric).
  - Whether the hyphen is part of the official identifier or only a display convention.
  - Any known encoding rules or check digits.
  - Whether letters may be uppercase only.
- Implement normalization only where justified (for example, uppercasing letters, trimming whitespace). If the hyphen is a display convention, accept both forms and normalize to the official form.
- Document clearly what can and cannot be determined from an LLPIN (for example, that an LLPIN can be structurally checked, but its state, year, or type cannot be reliably decoded from the identifier alone unless the official rules say so).
- **Decoding expectation:** if the official structure contains no decodable segments, the LLPIN result must show only: identifier type, normalized identifier, structural validity, and the note "LLPIN structure does not encode state, year, or entity type. Verify on the MCA portal." Do not invent decoded fields for LLPINs.

### 3.8 Identifier type detection

- Normalize input (trim, uppercase, remove internal spaces if the official format allows).
- If the normalized string starts with `L` or `U` and has length 21 after normalization, treat as **CIN candidate**.
- If it matches the LLPIN pattern verified in 3.7, treat as **LLPIN candidate**.
- Otherwise, return `UNKNOWN_TYPE` with a precise message describing the length and characters observed.
- If an input could match both (should not happen with correct rules), return an error and document the case.

---

## 4. Validation Engine

### 4.1 Architecture of the engine

Business logic lives in `src/utils/` and must have **zero React imports**. Presentation lives in `src/components/`. A hook in `src/hooks/` bridges them.

Suggested files:

```
src/utils/
  cinValidator.ts        Pure CIN validation and decoding
  llpinValidator.ts      Pure LLPIN validation and decoding
  identifierParser.ts    Type detection and dispatch
  bulkValidator.ts       Batch processing, deduplication, summary calculation
  csvExporter.ts         CSV generation with correct escaping
  normalizer.ts          Input normalization helpers
src/constants/
  stateCodes.ts
  companyTypes.ts
  validationMessages.ts  Human-readable messages keyed by error code
src/types/
  identifier.ts          Identifier types, discriminated unions
  validation.ts          Result types, error codes, warning codes
```

### 4.2 Input processing rules

- Trim leading and trailing whitespace on each line.
- Handle lowercase input by uppercasing for validation. Preserve the original text for display.
- Skip blank lines. Count them separately for the input summary.
- Treat any internal whitespace as an error (`INTERNAL_WHITESPACE`) unless official rules permit it. Document the decision.
- Detect duplicates after normalization. The first occurrence is validated. Later occurrences are marked `DUPLICATE` with a reference to the first line number. Duplicates still appear in the table.
- Report line numbers (1-based) for every result, including after blank lines.
- Enforce a maximum of **1,000 identifiers** per run and a maximum of **200,000 characters** of input. Show a clear message when exceeded. Do not crash.

### 4.3 Error codes (define in `validation.ts`)

Use a string-literal union. Minimum set:

```
EMPTY_INPUT
INVALID_LENGTH
INVALID_CHARACTERS
INVALID_LISTING_STATUS
INVALID_INDUSTRY_CODE
INVALID_STATE_CODE
UNKNOWN_STATE_CODE
INVALID_YEAR_FORMAT
YEAR_TOO_EARLY
YEAR_IN_FUTURE
INVALID_CLASSIFICATION_FORMAT
INVALID_REGISTRATION_NUMBER
INVALID_LLPIN_FORMAT
INVALID_LLPIN_SEPARATOR
UNKNOWN_TYPE
INTERNAL_WHITESPACE
DUPLICATE
MAX_INPUT_EXCEEDED
```

Warning codes:

```
UNKNOWN_CLASSIFICATION
UNKNOWN_INDUSTRY_CODE
STRUCTURAL_ONLY
LLPIN_NOT_DECODABLE
```

### 4.4 Result schema (discriminated union)

Define in `src/types/validation.ts`. Conceptual shape (implement with strict types):

```ts
type IdentifierType = 'CIN' | 'LLPIN' | 'UNKNOWN';

type VerificationLevel = 'STRUCTURAL_ONLY';

interface BaseResult {
  lineNumber: number;
  originalInput: string;
  normalizedInput: string;
  verificationLevel: VerificationLevel;
  warnings: ValidationWarning[];
}

interface CinValidResult extends BaseResult {
  identifierType: 'CIN';
  isValid: true;
  errors: [];
  decoded: {
    listingStatusCode: 'L' | 'U';
    listingStatus: 'Listed' | 'Unlisted';
    industryCode: string;
    stateCode: string;
    stateName: string | null; // null when code unknown is impossible for valid, keep for safety
    incorporationYear: number;
    companyTypeCode: string;
    companyType: string | null; // null when classification unrecognized
    registrationNumber: string;
  };
}

interface CinInvalidResult extends BaseResult {
  identifierType: 'CIN';
  isValid: false;
  errors: ValidationError[];
  decoded: Partial<CinValidResult['decoded']>;
}

interface LlpinValidResult extends BaseResult {
  identifierType: 'LLPIN';
  isValid: true;
  errors: [];
  decoded: { note: string }; // no invented fields
}

interface LlpinInvalidResult extends BaseResult {
  identifierType: 'LLPIN';
  isValid: false;
  errors: ValidationError[];
  decoded: Record<string, never>;
}

interface UnknownResult extends BaseResult {
  identifierType: 'UNKNOWN';
  isValid: false;
  errors: ValidationError[];
  decoded: Record<string, never>;
}

type ValidationResult =
  CinValidResult | CinInvalidResult | LlpinValidResult | LlpinInvalidResult | UnknownResult;

interface ValidationError {
  code: ValidationErrorCode;
  segment?:
    | 'LENGTH'
    | 'LISTING'
    | 'INDUSTRY'
    | 'STATE'
    | 'YEAR'
    | 'CLASSIFICATION'
    | 'REGISTRATION'
    | 'SEPARATOR'
    | 'GENERAL';
  message: string; // from validationMessages.ts, never inline strings in logic
}
```

Adjust field names only if the implementation is clearer and the Decision Log records the change. Every field in the conceptual schema from the assignment must be present for CIN results.

### 4.5 Error message quality

Messages must be specific, not generic. Examples:

- Good: "The CIN must be 21 characters. This entry has 19 characters."
- Good: "Position 1 must be L (listed) or U (unlisted). Found 'X'."
- Good: "The state code 'ZZ' is not in the app's reference list of Indian states and union territories."
- Bad: "Invalid CIN."

Every message lives in `validationMessages.ts`. Tests must assert message content for each error code.

### 4.6 Bulk validator

`bulkValidator.ts` exports a pure function:

```ts
validateBulk(rawInput: string, options?: { maxItems?: number; maxChars?: number }): BulkValidationReport
```

`BulkValidationReport` includes: `results`, `summary` (total, valid, invalid, companies, llps, duplicates, blankLinesSkipped), and `inputLimits` status.

Performance: process in a single linear pass, avoid nested loops over the full list for deduplication (use a `Map`). Target: 1,000 identifiers validate in under 50 ms on a typical laptop. Add a test with a generated batch.

### 4.7 CSV exporter

- Columns, in order: `Line`, `Original Identifier`, `Normalized Identifier`, `Identifier Type`, `Validation Status`, `Listing Status`, `Industry Code`, `State Code`, `State Name`, `Incorporation Year`, `Classification Code`, `Classification`, `Registration Number`, `Verification Level`, `Errors`, `Warnings`.
- Join multiple error or warning messages with `; `.
- Escape per RFC 4180: wrap any field containing comma, double quote, newline, or carriage return in double quotes, and double any internal double quotes.
- Prefix a UTF-8 BOM (`\uFEFF`) so Excel on Windows opens Indian characters correctly.
- Protect against spreadsheet formula injection: if a field begins with `=`, `+`, `-`, or `@`, prefix with a single quote `'` in the CSV output only. Document this in the spec. Note that LLPINs contain a hyphen only in the display form; apply the rule to the **exported value only** when it starts with the dangerous characters.
- Filename: `filesure-cin-llpin-results-YYYY-MM-DD.csv`.
- Trigger download with a Blob and an object URL, then revoke the URL.

---

## 5. UI and UX Specification

### 5.1 Design tokens

Define in `tailwind.config` (or CSS variables in `index.css` if using Tailwind v4 `@theme`):

| Token           | Value     | Use                                   |
| --------------- | --------- | ------------------------------------- |
| `navy`          | `#14243A` | Header, dark accents                  |
| `primary`       | `#2563EB` | Primary buttons, links, focus accents |
| `primary-light` | `#EFF6FF` | Tinted backgrounds, info panels       |
| `white`         | `#FFFFFF` | Cards, surfaces                       |
| `background`    | `#F8FAFC` | Page background                       |
| `text`          | `#172033` | Primary text                          |
| `text-muted`    | `#64748B` | Secondary text                        |
| `success`       | `#16A34A` | Valid status                          |
| `error`         | `#DC2626` | Invalid status                        |
| `border`        | `#E2E8F0` | Borders, dividers                     |

Add a warning color only if needed (for example `#D97706`), and record it in the Decision Log.

Typography: use the system UI stack or a single web font loaded locally. Do **not** load external font CDNs in the runtime build if avoidable. Base size 15 to 16 px. Headings no larger than `text-3xl` on desktop for the hero. Use `tabular-nums` for counts and identifiers.

Spacing: use Tailwind's 4-point scale consistently. Cards use `rounded-xl` and `border` with `border` token. Shadows: at most `shadow-sm`.

### 5.2 Visual direction

- Minimal, clean, trustworthy, financial-SaaS quality.
- Avoid: heavy gradients, glassmorphism, decorative illustrations, oversized headings, generic template look, excessive animation.
- Micro-interactions: subtle hover and focus states, button press feedback, row expansion transitions under 200 ms. Respect `prefers-reduced-motion`.

### 5.3 Header

- Text-based brand mark: "FileSure" in semibold, followed by a divider and "CIN Checker". Do **not** use FileSure's logo or imply official affiliation. Add a small note in the footer: "Independent tool. Not affiliated with or endorsed by the Ministry of Corporate Affairs."
- Navigation links that scroll to in-page sections: "Validate", "Results", "Reference", "About". Each must work.
- Mobile: collapse navigation into a menu button with `aria-expanded` and `aria-controls`. The menu must close on Escape and on link click.

### 5.4 Hero section

- Heading: **CIN & LLPIN Checker**
- Subtitle: **Decode and validate Indian company and LLP identification numbers in seconds.**
- Supporting text: **Validate multiple identifiers, understand their structure, and identify formatting issues in one place.**
- Keep the hero compact so the input is visible above the fold on a laptop.

### 5.5 Input section

Components: `IdentifierInput.tsx`.

- Multiline `<textarea>` with a visible label, `aria-describedby` linking to instructions and counts.
- Placeholder with two examples, one CIN and one LLPIN, using a "for example" prefix. Use clearly fictional patterns.
- Buttons: **Validate** (primary), **Load sample data** (secondary), **Clear** (tertiary). Disable Validate when input is empty and explain why in helper text.
- Live counters: characters and non-blank identifier count, updated on every change.
- Limit warnings appear when approaching or exceeding the 1,000 identifier limit.
- Instructions: one identifier per line, leading and trailing spaces are ignored, lowercase is accepted.
- Sample data: a constant array in `constants/sampleData.ts` with a mix of valid CIN, valid LLPIN, invalid CIN, invalid LLPIN, and a duplicate. Sample must not contain any real company's identifier presented as a real verification target. Use the assignment example `L17110MH1973PLC019786` as the valid example, and mark sample data as illustrative.
- Keyboard: Ctrl or Cmd plus Enter triggers Validate. Document this in the hint text.

### 5.6 Results dashboard (`SummaryCards.tsx`)

Five cards: **Total identifiers**, **Valid**, **Invalid**, **Companies (CIN)**, **LLPs (LLPIN)**.

- Each card: label, number, one Lucide icon, subtle status accent (success or error color on the icon only).
- Cards are not interactive unless they apply a filter. If they do, they must be real buttons and show a pressed state.
- Show "0" values gracefully. Never show `NaN`.

### 5.7 Results table (`ResultsTable.tsx`, `ResultRow.tsx`)

Columns: **Identifier**, **Status**, **Entity type**, **Listing status**, **State**, **Incorporation year**, **Company classification**, **Details**.

- LLP rows show "Not applicable" or "Not encoded in LLPIN" in the cells for fields that do not exist. Do not leave confusing empty cells.
- Details column: a button that expands the row to show all decoded fields, all errors with codes, and all warnings.
- Row expansion: a full-width row below with a definition list. Expansion state is per row. Use `aria-expanded` and `aria-controls`.
- Copy identifier button per row: copies the **normalized** identifier to the clipboard. Show a brief "Copied" confirmation for 1.5 seconds. Handle clipboard permission failure with a message.
- Copy results button: copies a tab-separated version of the currently visible (filtered and sorted) rows to the clipboard.
- Sorting: click a column header to sort ascending, then descending, then reset. Use `aria-sort`. Sort is stable. Invalid rows sort correctly.

Responsive behavior:

- Desktop and tablet: full table inside a container with `overflow-x-auto` and a sticky header row.
- Mobile (under 640 px): render each result as a card with the identifier and status at the top, then a compact field list, and the details toggle at the bottom. Do not hide errors on mobile.

### 5.8 Filter and search bar (`FilterBar.tsx`)

- Search input: filters by identifier text (normalized and original), state name, and classification label. Case-insensitive. Debounce 150 ms. Clear button inside the field, accessible label.
- Status filter: segmented control or select with options **All**, **Valid**, **Invalid**.
- Entity filter: **All**, **Companies (CIN)**, **LLPs (LLPIN)**, **Unknown**.
- Show "Showing X of Y results" as a live region (`aria-live="polite"`).
- A "Reset filters" button appears only when any filter is active.

### 5.9 Empty and status states (`EmptyState.tsx`)

Design and test:

1. **Initial empty page**: explains what the tool does and invites the user to paste identifiers or load samples.
2. **No identifiers entered**: validate button disabled with explanation.
3. **No results** (after validation returned nothing, for example all lines blank): clear message with a suggestion.
4. **No matching search results**: message with "Clear search" action.
5. **All identifiers invalid**: summary message with a suggestion to review the Details column.
6. **All identifiers valid**: positive confirmation message. Still show structural-only disclaimer.

### 5.10 Error states

- Malformed input never crashes the app. Wrap decoding in try/catch at the boundary and convert unexpected failures into an `UNKNOWN` result with a generic message and a logged error code (not the input text).
- Show a dismissible inline alert for input limit violations.
- Use `role="alert"` for errors that appear after user action.

### 5.11 Information panels

- **Reference section** (`#reference`): a short explanation of the CIN's six segments with a worked example, plus LLPIN notes from research. Use a table or definition list, not long prose.
- **About section** (`#about`): what the tool does, what it does not do (no registry lookup), and the link to MCA portal (`https://www.mca.gov.in/`) as a reference only.

### 5.12 Footer

- Project credit text, link to the GitHub repository (placeholder until created), and the disclaimer about non-affiliation and structural-only validation.

---

## 6. Functional Requirements Checklist

Every visible control must work. Verify each one in tests or manual QA:

1. Bulk CIN validation.
2. Bulk LLPIN validation.
3. Automatic type detection.
4. Input normalization.
5. Exact error reporting.
6. Result summary.
7. Result filtering (status and entity).
8. Search.
9. Sorting.
10. Expandable detail rows.
11. Copy individual identifier.
12. Copy visible results.
13. CSV download.
14. Clear input.
15. Load sample data.
16. Responsive interface.
17. Keyboard accessibility.

Do not add decorative buttons.

---

## 7. Application Architecture

### 7.1 Folder structure

```
filesure-cin-llpin-checker/
  CLAUDE.md
  README.md
  package.json
  package-lock.json
  tsconfig.json
  tsconfig.app.json
  tsconfig.node.json
  vite.config.ts
  eslint.config.js
  .prettierrc
  .prettierignore
  .gitignore
  .gitattributes
  vercel.json              (only if needed for SPA routing; the app is single page, so usually not needed)
  index.html
  public/
    favicon.svg            (simple text or geometric mark, original artwork only)
  docs/
    validation-specification.md
    architecture.md
    testing-strategy.md
    sources.md
  ai-chats/
    README.md
  src/
    components/
      Header.tsx
      Hero.tsx
      IdentifierInput.tsx
      SummaryCards.tsx
      FilterBar.tsx
      ResultsTable.tsx
      ResultRow.tsx
      ResultCard.tsx         (mobile)
      StatusBadge.tsx
      EmptyState.tsx
      ReferenceSection.tsx
      AboutSection.tsx
      Footer.tsx
      Alert.tsx
    hooks/
      useBulkValidation.ts
      useDebouncedValue.ts
      useCopyToClipboard.ts
    utils/        (see 4.1)
    constants/    (see 4.1 plus sampleData.ts)
    types/        (see 4.1)
    tests/
      cinValidator.test.ts
      llpinValidator.test.ts
      identifierParser.test.ts
      bulkValidator.test.ts
      csvExporter.test.ts
      stateCodes.test.ts
      companyTypes.test.ts
      App.test.tsx
      ResultsTable.test.tsx
      IdentifierInput.test.tsx
      FilterBar.test.tsx
    App.tsx
    main.tsx
    index.css
    vite-env.d.ts
  scripts/                 (optional, only if the state table is generated; otherwise omit)
```

Tests may live in `src/tests/` as listed, or colocated. Choose one convention and document it.

### 7.2 Separation of concerns

- **Utils**: pure functions, no React, fully unit-testable.
- **Hooks**: state orchestration, memoization of derived data, side effects such as clipboard and download.
- **Components**: rendering and event forwarding. Presentational where possible. Keep each component under roughly 200 lines. Split if larger.
- **App.tsx**: layout composition and top-level state wiring only.

### 7.3 State management

- Use React state and hooks. No Redux, Zustand, or context for this scope unless justified.
- Central state in `useBulkValidation`: raw input, report, filters, sort, expanded row IDs.
- Derive visible rows with `useMemo` from report plus filters plus sort.
- Use `useCallback` only where a child is memoized or a dependency array requires it. Do not add memoization everywhere.

### 7.4 Routing

- Single page. Navigation is in-page anchor scrolling. No router library.

---

## 8. Testing and Quality Assurance

### 8.1 Strategy

Follow `docs/testing-strategy.md`. Three levels:

1. **Unit tests** for all validators, normalizers, mappings, CSV exporter, and bulk validator (Vitest, no DOM).
2. **Component tests** for each interactive component (React Testing Library and user-event).
3. **Integration tests** rendering the full `App` and running realistic flows (paste, validate, filter, sort, expand, export).

Coverage target: at least **90 percent** line coverage for `src/utils/`. Enable coverage reporting with `@vitest/coverage-v8` and report the real number in the README.

### 8.2 Required test cases

**CIN**

- Valid listed CIN (`L17110MH1973PLC019786`).
- Valid unlisted CIN (construct a correctly formed `U` example; document that it is synthetic).
- Incorrect length (short and long).
- Invalid listing character (`X` in position 1).
- Invalid state code (for example `ZZ`).
- Unknown but well-formed state code if the table is incomplete.
- Invalid year format (letters in year segment).
- Year too early (below minimum).
- Year in the future (current year plus one).
- Invalid classification format (lowercase or digits).
- Unknown but well-formed classification code (warning, still valid structurally).
- Invalid registration number (letters or wrong length).
- Invalid industry code (letters where digits required).
- Lowercase input accepted and normalized.
- Whitespace around input trimmed.
- Internal whitespace rejected.
- Special characters rejected with position reported.
- Empty string returns `EMPTY_INPUT`.

**LLPIN**

- Correct official format (verified in research).
- Incorrect length.
- Invalid characters in letter and digit positions.
- Incorrect or missing separator, and separator variants (if hyphen is a display convention, both forms must be accepted).
- Lowercase input accepted and normalized.
- Whitespace trimmed.
- Empty string returns `EMPTY_INPUT`.
- Result contains no invented decoded fields.

**Type detection**

- CIN is detected correctly.
- LLPIN is detected correctly.
- Unknown format returns `UNKNOWN_TYPE` with a helpful message.

**Bulk**

- Single identifier.
- Multiple identifiers.
- Mixed CIN and LLPIN.
- Duplicate entries (second occurrence flagged, first remains valid if valid).
- Blank lines and line numbering.
- Large batch (1,000 items) completes and summary counts match.
- Over-limit input (1,001 items) is refused with a clear message.
- Invalid mixed with valid. Summary numbers must be exact.

**CSV**

- Header order.
- Escaping of commas, quotes, and newlines.
- UTF-8 BOM present.
- Formula-injection prefix applied to dangerous leading characters.
- Filename format.
- Empty result set exports header only.

**UI**

- Validate button triggers validation and renders results.
- Clear button empties input and results.
- Load sample populates input.
- Search filters rows.
- Status and entity filters work and combine with search.
- Sorting toggles direction and resets.
- Row expansion shows details and collapses.
- Copy identifier calls clipboard with the normalized value (mock clipboard).
- CSV export triggers download with expected content (mock `URL.createObjectURL`).
- Empty states render in each scenario.
- Mobile layout: render at a narrow viewport using a class or media query test where feasible. If visual viewport testing is not feasible in jsdom, verify responsive behavior manually with browser devtools and document the result honestly.

### 8.3 Quality gates

Before any phase is complete, these must pass:

```
npm run typecheck    (tsc -b --noEmit or equivalent)
npm run lint         (zero errors)
npm run format:check (Prettier)
npm run test         (Vitest, all passing)
npm run build        (Vite production build)
```

Add these scripts to `package.json`. Use `npm run test:coverage` for coverage. Fix failures; do not disable tests to pass.

### 8.4 Accessibility checks

- All interactive elements reachable by keyboard with visible focus rings.
- Labels for all form controls.
- Table semantics: real `<table>` with `<th scope="col">`, sortable headers as buttons inside `<th>` with `aria-sort`.
- Color is never the only indicator of status: pair color with text and an icon.
- Contrast: verify that text colors from the token set meet WCAG AA against backgrounds. Record the check in `docs/testing-strategy.md`.
- Run an automated accessibility check if a tool is available offline (for example `axe-core` in a Vitest test). Add it only if it installs cleanly. Document the outcome.

### 8.5 Manual QA checklist (record results honestly)

- Start with `npm run dev` and open the local URL.
- Test at 375 px, 768 px, and 1280 px widths.
- Keyboard only: tab through the whole page.
- Paste 50 identifiers including blanks, lowercase, whitespace, and duplicates.
- Export CSV and open it in Excel or a text editor; confirm columns and encoding.
- Run `npm run build` then `npm run preview` and repeat a smoke test.

---

## 9. Performance and Security

- Parse in a single pass. Avoid repeated regex compilation inside loops: compile once at module scope.
- Enforce input limits (1,000 items, 200,000 characters). Validate limits before processing.
- For large batches, keep the table virtualized or paginated if rendering exceeds 300 visible rows. Implement pagination (page size 50) rather than adding a virtualization library unless performance measurements justify it. Record the measurement in `docs/architecture.md`.
- Render all user input as text nodes. Never use `dangerouslySetInnerHTML`.
- Do not log input text to the console. Errors in production should log only error codes and line numbers.
- No network requests are made by the application at runtime except loading its own static assets.
- Do not persist identifiers in `localStorage`, `sessionStorage`, cookies, or IndexedDB.
- Add a Content Security Policy meta tag in `index.html` that restricts scripts and connections to `'self'`. Verify the app still runs.
- Dependency hygiene: run `npm audit` and record the result. Fix high or critical issues where a non-breaking fix exists. Record any remaining issues in the README.

---

## 10. Documentation

### 10.1 README.md (public, professional)

Sections, in this order:

1. Project title, one-line description, live demo link (placeholder until deployed; fill in only after verification).
2. Overview and who it is for.
3. Features list (match the functional checklist, in plain language).
4. Screenshots section with placeholders `docs/screenshots/*.png` and instructions for adding them. Do not fabricate screenshots.
5. Technology stack table.
6. Architecture summary with a link to `docs/architecture.md`.
7. Installation (Node LTS, `npm install`).
8. Local development (`npm run dev`).
9. Testing (`npm run test`, `npm run test:coverage`).
10. Build (`npm run build`, `npm run preview`).
11. Deployment to Vercel (see Section 11).
12. CIN structure (table of six segments).
13. LLPIN structure (what is verified and what is not).
14. Validation methodology (structural versus verified).
15. Official references (link to `docs/sources.md`).
16. Limitations (state codes coverage, classification coverage, no registry lookup, LLPIN decoding limits, and any unverified rules).
17. Development environment (exact versions used).
18. AI development process (link to `ai-chats/README.md`).
19. License: state that the code is provided for the FileSure assignment unless the user chooses a license. Ask the user once in the final summary, do not guess.

### 10.2 docs/ files

- `validation-specification.md`: every rule, its source classification (`OFFICIAL`, `SECONDARY`, `ASSUMPTION`), error and warning codes, and conservative behavior decisions.
- `architecture.md`: folder structure, data flow diagram in Markdown (Mermaid code block is fine), component responsibilities, state management approach, performance notes, and the **Decision Log** with dated entries.
- `testing-strategy.md`: test levels, commands, coverage results, accessibility checks, manual QA record.
- `sources.md`: table of sources with URL, access date, fact, and classification. Include the MCA pages consulted. Do not include unsourced claims.

Explain clearly, in both `README.md` and `validation-specification.md`:

- **Structural validation** checks format, segments, and code tables. It does not confirm that a company exists, is active, or is compliant.
- **Verified** data requires querying the MCA master data or portal. This project does not do that and must say so in the UI and docs.

---

## 11. Deployment (Vercel)

### 11.1 Build configuration

- Framework preset: **Vite**.
- Build command: `npm run build`.
- Output directory: `dist`.
- Install command: `npm install` (or `npm ci` once the lock file is committed).
- Node version: the LTS used in development. Set `"engines"` in `package.json` only if needed.
- No environment variables required.

### 11.2 Steps Cline must take

1. Run `npm run build` locally and confirm `dist/` is created and `dist/index.html` exists.
2. Run `npm run preview` and verify the app loads.
3. Create `docs/deployment.md` with step-by-step instructions: push to GitHub, import the repository in Vercel, confirm the detected Vite settings, deploy.
4. If the Vercel CLI is available and the user has authenticated, offer to deploy with `npx vercel` and `npx vercel --prod`. If not authenticated, provide the instructions and stop. **Do not claim deployment succeeded without a reachable URL.**
5. After deployment, open the URL, confirm validation works, and record the URL in the README.

### 11.3 SPA routing

The app uses in-page anchors only. A `vercel.json` rewrite is unnecessary. Add one only if a future route is introduced.

---

## 12. GitHub and FileSure Submission

### 12.1 Repository preparation

Required files at the root:

- `CLAUDE.md` (this file, kept in the repository as required by the assignment)
- `README.md`
- `package.json` and `package-lock.json`
- Source code under `src/`
- Tests under `src/tests/` (or as chosen)
- `docs/` folder with the four documents
- `.gitignore` (must include `node_modules`, `dist`, coverage output, `.env*`, editor and OS junk such as `.DS_Store` and `Thumbs.db`)
- `.gitattributes`
- `ai-chats/README.md`

### 12.2 AI conversation exports (strict rules)

- The `ai-chats/` folder must contain **genuine, complete, unedited** Markdown exports of AI conversations used during development.
- **Never fabricate transcripts.**
- **Never ask an AI to recreate a conversation from memory.**
- `ai-chats/README.md` must explain: what each file is, the date, the tool used (Cline, Claude, or other), and that exports are unedited. Include a placeholder list of expected files. Do not invent file contents.
- Cline must not create or edit files in `ai-chats/` other than the README. It must remind the user at the end that they should export their own chat history.

### 12.3 Secrets and private data

- No API keys, tokens, credentials, or personal data in the repository.
- Scan the repository before the final commit: search for common secret patterns and confirm none exist. Record the scan command and result.
- The sample data must contain only the illustrative identifiers defined in this file.

### 12.4 Git and GitHub

1. `git init` if not already a repository. Inspect existing Git state first.
2. Create an initial commit only after the project builds and tests pass.
3. Use meaningful commit messages by phase (for example `feat(validation): add CIN parser`, `test(bulk): cover duplicates`, `docs: add validation specification`).
4. Create the remote repository only if authenticated. Otherwise provide the exact PowerShell commands:

```powershell
git init
git add .
git commit -m "Initial commit: FileSure CIN & LLPIN Checker"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

Replace the placeholders with the user's values. Never invent a username.

---

## 13. FileSure Evaluation Strategy

The assignment is scored on:

| Area                | Points | What to optimize                                                                                                                              |
| ------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| AI steering         | 35     | Genuine conversation history in `ai-chats/`, verified validation logic, corrected wrong assumptions, documented decisions in the Decision Log |
| System architecture | 20     | Modular code, separation of concerns, strict types, testable pure logic                                                                       |
| Functionality       | 20     | Correct validation, accurate decoding, precise errors, bulk processing, CSV export                                                            |
| Presentation        | 15     | Clear first-time experience, understandable explanations, professional documentation                                                          |
| Design              | 10     | Consistent tokens, responsive layout, typography, spacing, polished states                                                                    |

### 13.1 AI steering evidence

- Keep a **Decision Log** in `docs/architecture.md` with: date, decision, reason, alternatives considered, and whether it was an AI suggestion that was corrected.
- When an AI-generated rule proves wrong during research, record the correction. This is valuable evidence of steering.
- Do not hide uncertainty. Record open questions.

---

## 14. Implementation Workflow (Phases)

Complete each phase fully before starting the next. At the end of **every** phase, output a concise report:

- What was implemented.
- Files created or changed.
- Commands run and their results (copied accurately).
- Remaining issues.

### PHASE 1: Inspection and research

1. Inspect the workspace. If `CLAUDE.md` already exists in the workspace, compare it with this file and report differences before changing anything.
2. Check Node, npm, and Git versions.
3. Research CIN, LLPIN, state codes, and classification codes (Section 3). Populate `docs/sources.md` and draft `docs/validation-specification.md`.
4. Record initial Decision Log entries in `docs/architecture.md`.
5. Report the list of `UNVERIFIED` items.

### PHASE 2: Project setup

1. Scaffold with Vite using the `react-ts` template in the current directory or a clearly named project folder. Do not overwrite existing files without inspection.
2. Install runtime dependencies: `react`, `react-dom`, `lucide-react`.
3. Install dev dependencies: `typescript`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, PostCSS tooling required by the chosen Tailwind version, `vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `@testing-library/jest-dom`, `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `prettier`.
4. Configure `tsconfig` with `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitOverride`, `noFallthroughCasesInSwitch`.
5. Configure Vitest with `jsdom` environment and jest-dom setup file.
6. Add scripts: `dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `format:check`, `test`, `test:watch`, `test:coverage`.
7. Configure Tailwind with the design tokens from Section 5.1.
8. Verify: `npm run build`, `npm run lint`, `npm run test` (test may be empty, but the runner must succeed). Fix any issues.

### PHASE 3: Validation engine

1. Implement `types/`, `constants/` (state and classification tables from research), `validationMessages.ts`.
2. Implement `normalizer.ts`, `cinValidator.ts`, `llpinValidator.ts`, `identifierParser.ts`.
3. Implement `bulkValidator.ts` with limits and deduplication.
4. Implement `csvExporter.ts`.
5. Write unit tests for all cases in Section 8.2.
6. Run `npm run test` and `npm run typecheck`. Fix every failure.
7. Confirm that no file under `src/utils/` imports React.

### PHASE 4: Frontend

1. Implement layout: `Header`, `Hero`, `App` composition, `Footer`.
2. Implement `IdentifierInput` with counters, buttons, sample loading, and limit feedback.
3. Implement `useBulkValidation` hook.
4. Implement `SummaryCards`.
5. Implement `FilterBar`, `ResultsTable`, `ResultRow`, `ResultCard` (mobile), `StatusBadge`.
6. Implement sorting, expansion, copy actions, CSV download.
7. Implement `EmptyState`, `Alert`, `ReferenceSection`, `AboutSection`.
8. Write component and integration tests.
9. Run all quality gates and fix failures.

### PHASE 5: Quality assurance

1. Run `npm run test:coverage`, record the coverage numbers.
2. Run `npm run typecheck`, `npm run lint`, `npm run format:check`.
3. Run `npm run build`, then `npm run preview`, then smoke test in a browser.
4. Test edge cases from Section 8.2 and the manual QA checklist in Section 8.5.
5. Review accessibility and responsiveness. Record findings.
6. Run `npm audit` and record results.
7. Fix all errors found. Re-run every gate.

### PHASE 6: Documentation

1. Complete `README.md` per Section 10.1.
2. Complete `docs/validation-specification.md`, `docs/architecture.md`, `docs/testing-strategy.md`, `docs/sources.md`.
3. Complete `docs/deployment.md`.
4. Create `ai-chats/README.md` per Section 12.2.
5. Document all limitations.

### PHASE 7: Deployment readiness and submission

1. Verify the production build again.
2. Prepare Vercel instructions. Deploy only if authenticated, then verify the URL.
3. Run the secrets scan from Section 12.3.
4. Prepare Git repository and provide GitHub commands (Section 12.4).
5. Produce a final submission checklist (Section 15) with each item marked **done**, **not done**, or **blocked**, with reasons. Do not mark items done without evidence from a command or a manual check.

---

## 15. Final Acceptance Criteria

The project is complete only when all of the following are true and verified:

1. The application starts locally with `npm run dev`.
2. The interface is polished and responsive at 375 px, 768 px, and 1280 px widths.
3. CIN validation works, including decoding of all six segments.
4. LLPIN validation works and never invents decoded fields.
5. Bulk validation works with mixed input, duplicates, and blank lines.
6. Error messages are precise and tested.
7. Results are correctly decoded and match the Decision Log's stated rules.
8. Search, filters, and sorting work and combine correctly.
9. Row expansion, copy actions, and CSV export work.
10. Unit, component, and integration tests pass.
11. TypeScript checks pass with `strict: true`.
12. ESLint and Prettier checks pass.
13. The production build succeeds.
14. Documentation is complete and honest about limitations.
15. The repository is ready for GitHub, with the required files and a clean secrets scan.
16. Deployment instructions exist. Deployment is claimed only if the public URL was opened and verified.
17. Every known limitation and every `UNVERIFIED` rule is listed in the README.

---

## 16. Final Reminders for Cline

- Research first. Do not invent official codes or rules.
- Prefer conservative validation over fabricated precision.
- Keep business logic pure and testable.
- Every test result you report must come from a command you actually ran.
- Do not overwrite existing files without reading them.
- Use PowerShell-compatible commands on Windows.
- Keep the Decision Log current. It is evidence of AI steering.
- Keep scope to this assignment. Do not add a backend, accounts, databases, or paid services.
- End each phase with the required report, then continue to the next phase without waiting for approval, unless you are genuinely blocked.
