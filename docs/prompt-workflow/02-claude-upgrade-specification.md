> **Reconstructed workflow summary.** This document was written after the fact from the project's commit history and documentation. It is not an original AI chat transcript. Quoted prompts are reconstructions of intent unless marked as taken verbatim from a file in this repo.

## Purpose of this stage

Define a comprehensive upgrade specification for adding analytics (F1), CIN segment explainer (F2), error guidance (F3), printable reports (F4), CSV import (F5), and education (F6) to the FileSure application, while preserving existing validation behavior and privacy.

## Master prompt or instruction used

Reconstructed intent: The upgrade specification (`docs/upgrade-specification.md`, 104 KB) defines phases 0-8 covering audit/baseline, shared foundations, error guidance, segment explainer, analytics, CSV import, reports, education, and hardening. `docs/upgrade-baseline.md` records the pre-upgrade baseline: golden corpus of 386 synthetic identifiers (228 valid, 158 invalid), test count 104, and recorded build size. CLAUDE.md Section 14's Phase 1 requires populating `docs/sources.md` and `docs/validation-specification.md`.

## What was decided and why

- Upgrade scope: six features (F1-F6) with explicit functional requirements (FR-A through FR-G) and acceptance criteria (AC-A through AC-G).
- Baseline-first approach: capture golden corpus and baseline metrics before any changes to detect regressions.
- Privacy guardrails: client-only processing, no storage, no network. Every privacy claim must describe actual behavior.
- CSP meta tag required; no backend or database.
- PapaParse 5.7.2 pinned exact for CSV import (RFC 4180, delimiter detection, MIT licence).

## What went wrong or was corrected

- No record in repo of problems during specification drafting. The spec was committed as part of the implementation commit (4a87010). The baseline document notes "Golden corpus: 386 synthetic identifiers" and test count 104.

## Evidence

- `docs/upgrade-specification.md` (phases 0-8, functional requirements, acceptance criteria)
- `docs/upgrade-baseline.md` (baseline: 386 identifiers, 104 tests, build size)
- `docs/architecture.md` decision log (PapaParse 5.7.2, client-side only, structural-only disclaimer)
- Commit `4a87010` (2026-12-30): "feat: complete FileSure CIN and LLPIN analysis upgrade"
