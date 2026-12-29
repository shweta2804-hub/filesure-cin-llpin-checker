export interface LineNormalization {
  original: string;
  trimmed: string;
  normalized: string;
  hasInternalWhitespace: boolean;
  isBlank: boolean;
}

/**
 * Normalize a single input line.
 *
 * - Trims leading/trailing whitespace.
 * - Uppercases for validation (original preserved via `original`).
 * - Detects internal whitespace (any whitespace within the trimmed string).
 * - Detects blank lines (trimmed length === 0).
 *
 * Does NOT insert LLPIN hyphens or change character classes; that is handled
 * by the identifier parser / validators after type detection.
 */
export function normalizeLine(line: string): LineNormalization {
  const trimmed = line.trim();
  const normalized = trimmed.toUpperCase();
  const hasInternalWhitespace = /\s/.test(trimmed);
  const isBlank = trimmed.length === 0;
  return { original: line, trimmed, normalized, hasInternalWhitespace, isBlank };
}

/**
 * Normalize an LLPIN candidate to its canonical form with hyphen.
 *
 * Accepts both AAA-1234 (already canonical) and AAA1234 (no hyphen).
 * Returns the input unchanged if it already has a hyphen or doesn't match
 * the 7-char no-hyphen pattern.
 */
export function normalizeLlpin(normalized: string): string {
  if (/^[A-Z]{3}\d{4}$/.test(normalized)) {
    return `${normalized.slice(0, 3)}-${normalized.slice(3)}`;
  }
  return normalized;
}
