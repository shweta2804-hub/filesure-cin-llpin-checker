# Manual Verification Checklist

This checklist records items that still require human verification. Do not mark any item as passed unless it has actually been performed in a browser. Automated results (104 tests across 15 files, typecheck, lint, format, build) are recorded in `docs/final-release-report.md`.

## 1. Single CIN validation

- Open `npm run dev` (or the built `npm run preview`) in Chrome, Edge, and Firefox.
- Enter a valid CIN (for example `L17110MH1973PLC019786`) and click Validate.
- Confirm: status Valid, listing status, industry code, state code+name, incorporation year, classification code+label, registration number are all shown.
- Confirm: no `NaN`, no empty decoded fields, structural-only disclaimer present nearby.
- Repeat for an unlisted CIN (starts with `U`).

## 2. Single LLPIN validation

- Enter a valid LLPIN (for example `AAA-1234`) and click Validate.
- Confirm: status Valid, note states LLPIN does not encode state/year/entity type.
- Confirm: no invented decoded fields (no state, year, or classification).
- Test `AAA1234` (no hyphen) is accepted and normalized to `AAA-1234`.
- Test lowercase `aaa-1234` is accepted and normalized.

## 3. Bulk validation

- Paste multiple identifiers (mixed CIN, LLPIN, invalid, blank lines) one per line.
- Confirm: summary totals match the visible table counts.
- Confirm: line numbers are 1-based and continue across blank lines.
- Confirm: duplicates after the first occurrence show `Duplicate`.

## 4. Duplicate detection

- Paste the same valid CIN twice (and once more) and validate.
- Confirm: first occurrence is Valid; later occurrences are `Duplicate` referencing the first line number.
- Confirm: duplicate rows still appear in the table and CSV export.

## 5. Analytics dashboard

- Validate a batch and open the analytics section.
- Confirm: KPI tiles (entries, valid, invalid, CIN, LLPIN, unknown, duplicates, blank lines) match the results table.
- Confirm: distributions by type, listing status, state, decade, and classification render with counts and percentages.
- Confirm: no `NaN` or `Infinity` percentages, including with an empty report.
- Confirm: error frequency table lists codes, counts, and entries affected, sorted by count.

## 6. CIN segment explainer

- From the Single Validation tab, load the sample CIN `L17110MH1973PLC019786`.
- Confirm: six labelled segments render (Listing status, Industry code, State code, Incorporation year, Company classification, Registration number).
- Confirm: segment boundaries match positions 1, 2-6, 7-8, 9-12, 13-15, 16-21.
- Keyboard: Tab into a segment cell; arrow keys move selection between segments; Enter/Space selects a segment and shows its detail.
- Confirm: an invalid listing character shows that segment as Fail with the matching error code.
- Confirm: non-CIN input shows a neutral message, not segments.

## 7. Intelligent error guidance

- Expand a result row that has errors/warnings.
- Confirm: each error code shows a guidance panel with title, meaning, how to fix, and example.
- Confirm: guidance never uses "invalid" to describe a real company's status.
- Confirm: reference-list guidance includes the app-reference-list limitation sentence.
- Confirm: no suggestion is auto-applied to the input.

## 8. CSV / TXT / TSV import

- Upload a `.csv`, `.txt`, and `.tsv` file.
- Confirm: delimiter is detected (comma, semicolon, tab, pipe) and shown.
- Confirm: header detection preselects the identifier column for synonyms (CIN, LLPIN, Identifier, Company Identifier, LLP Identifier, Registration).
- Confirm: the first 20 data rows preview regardless of file size.
- Confirm: the preview has a leading `#` column showing file line numbers (header row = line 2 when "First row is a header" is on).
- Confirm: line numbers in validation results map to physical file rows (including blank rows).
- Confirm: a UTF-8 BOM file parses with the first header correct.
- Confirm: semicolon-delimited (Indian-locale Excel) files are detected.
- **Delimiter override (new):** switch the delimiter dropdown to a different delimiter; confirm the preview, selected column, and import summary re-parse correctly and file line numbers stay aligned.
- **Header toggle (new):** toggle "First row is a header" on/off; confirm the preview changes (header becomes data when toggled off, data removed when toggled on) and the import summary updates.
- **Import summary (new):** confirm the summary shows file name, size, delimiter, header flag, rows read, blank rows skipped, rows beyond limit, and source type; confirm the NUL/replacement-character warnings appear when applicable.
- Confirm: changing delimiter or header does not persist anything to browser storage and does not transmit data.

## 9. File-size and row limits

- Upload a file larger than 1 MB: confirm rejection with the exact message.
- Upload exactly 1 MB: accept; 1 MB + 1 byte: reject.
- Upload more than 1,000 data rows: confirm truncation message and that only the first 1,000 rows are validated.
- Paste more than 1,000 identifiers or exceed 200,000 characters: confirm limit error without crash.

## 10. Report generation

- Generate a report from typed input and from CSV import.
- Confirm: row count in the report equals the results table row count.
- Confirm: title, generated-at timestamp, source label, summary totals, distributions, and full results table are present.
- Confirm: structural-only disclaimer appears at top and in footer.
- Confirm: file name is absent unless "Include file name in report" is checked.
- Confirm: stale-report notice appears when input changes after generating.

## 11. Browser printing and Save as PDF

- Open the report and use the browser print dialog (Ctrl/Cmd+P or the Print report button).
- Test Chrome, Edge, and Firefox at A4 and US Letter.
- Confirm: pagination splits long reports across pages.
- Confirm: the structural-only disclaimer appears in the page footer on every printed page.
- Confirm: page numbers appear on every page.
- Confirm: table header row repeats on each printed page.
- Confirm: application controls (header, input, buttons, filters) are hidden in print output.
- Confirm: Save as PDF produces a readable file.

## 12. Copy-as-text

- Use "Copy report as text" and paste into a plain-text editor and a spreadsheet.
- Confirm: tab-separated header plus rows plus disclaimer.
- Confirm: cells beginning with `=`, `+`, `-`, or `@` are prefixed with `'` (formula-injection guard).
- Confirm: copied normalized identifier matches the table.

## 13. Privacy panel

- Open the Privacy panel from the footer.
- Confirm: every statement id from `privacyStatements.ts` is rendered.
- Confirm: none of the prohibited words appear ("secure", "encrypted", "GDPR compliant", "certified", "approved").
- Confirm: copy matches actual behavior — identifiers processed in browser, nothing saved to browser storage, no application network calls during validation/import.

## 14. Clear-all-data

- Validate data, then click Clear all data and Confirm clear.
- Confirm: input, results, CSV import state, report, filters, sort, and expansion are reset.
- Confirm: initial empty state is shown and the cleared alert appears.
- Test: clear while a CSV import/status message is showing; confirm stale results are ignored and empty state returns.
- Confirm: Cancel leaves data intact.

## 15. Keyboard navigation

- Tab through the whole page; confirm every interactive element is reachable with a visible focus ring.
- Confirm: segment explainer arrow keys, Enter, and Space work.
- Confirm: education-guide TOC links move focus to target headings.
- Confirm: focus returns to the trigger button after closing the report.
- Confirm: header mobile menu (if used) closes on Escape and link click.

## 16. Screen-reader accessibility

- With a screen reader (NVDA/JAWS/VoiceOver), confirm: aria-labels on segment cells, status badges, filter controls, and the identifier input.
- Confirm: chart data tables provide the same values as the charts.
- Confirm: status is conveyed by color + text + icon, never color alone.

## 17. Responsive layouts

- Test at 375 px, 768 px, and 1280 px widths (Chrome/Edge/Firefox devtools device toolbar).
- Confirm: desktop/tablet shows the full table with sticky header and horizontal scroll.
- Confirm: mobile (under 640 px) shows each result as a card with identifier, status, field list, and details toggle.
- Confirm: no errors are hidden on mobile.

## Browsers

- Chrome: verify items 1-17.
- Edge: verify items 1-17 (print to PDF especially).
- Firefox: verify items 1-17 (print preview especially).
