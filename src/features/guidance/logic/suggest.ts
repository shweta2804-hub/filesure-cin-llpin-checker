import type { ValidationErrorCode } from '../../../types/validation';
import { STATE_CODES } from '../../../constants/stateCodes';

export interface DeterministicSuggestion {
  readonly trigger: string;
  readonly label: string;
  readonly suggestion: string;
  readonly kind: 'whitespace' | 'case' | 'internal-whitespace' | 'length' | 'state-heuristic';
}

/**
 * Levenshtein distance between two strings. Used only for short state-code
 * suggestions (lengths 2-3), so cost is trivial.
 */
export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

interface SuggestionContext {
  readonly original: string;
  readonly normalized: string;
  readonly errorCodes: readonly ValidationErrorCode[];
  readonly lineNumber?: number;
}

export function deterministicSuggestions(
  context: SuggestionContext
): readonly DeterministicSuggestion[] {
  const { original, normalized, errorCodes, lineNumber } = context;
  const suggestions: DeterministicSuggestion[] = [];

  // Leading or trailing whitespace (informational only; already normalized).
  if (original !== original.trim()) {
    suggestions.push({
      trigger: 'leading-or-trailing-whitespace',
      label: 'Suggestion',
      suggestion: 'Remove leading or trailing whitespace.',
      kind: 'whitespace',
    });
  }

  // Internal whitespace.
  if (/\s/.test(original)) {
    suggestions.push({
      trigger: 'internal-whitespace',
      label: 'Suggestion',
      suggestion: 'Remove spaces inside the identifier.',
      kind: 'internal-whitespace',
    });
  }

  // Lowercase letters — informational only; validator already accepts lowercase.
  if (original !== original.toUpperCase() && /[a-z]/.test(original)) {
    suggestions.push({
      trigger: 'lowercase-letters',
      label: 'Suggestion',
      suggestion: 'Use uppercase letters.',
      kind: 'case',
    });
  }

  // Length one short or one long of 21 for CIN-like input starting with L or U.
  const first = normalized.charAt(0);
  if ((first === 'L' || first === 'U') && (normalized.length === 20 || normalized.length === 22)) {
    suggestions.push({
      trigger: 'cin-length-near-21',
      label: 'Suggestion',
      suggestion: `The identifier has ${normalized.length} characters; a CIN has 21. Check for a missing or extra character.`,
      kind: 'length',
    });
  }

  // State code heuristic: state code not in list and within edit distance 1 of a listed code.
  if (
    normalized.length === 21 &&
    /^[A-Z0-9]{21}$/.test(normalized) &&
    (errorCodes.includes('INVALID_STATE_CODE') || errorCodes.includes('UNKNOWN_STATE_CODE'))
  ) {
    const stateCode = normalized.slice(6, 8);
    const nearby = STATE_CODES.filter((code) => levenshtein(stateCode, code) === 1)
      .sort((a, b) => a.localeCompare(b))
      .slice(0, 3);
    for (const code of nearby) {
      suggestions.push({
        trigger: `state-heuristic-${code}`,
        label: 'Suggestion',
        suggestion: `Did you mean ${code}?`,
        kind: 'state-heuristic',
      });
    }
  }

  // Duplicate guidance is data-driven; line number supplied by caller.
  if (errorCodes.includes('DUPLICATE') && lineNumber !== undefined) {
    suggestions.push({
      trigger: 'duplicate-line',
      label: 'Suggestion',
      suggestion: `This identifier appears earlier in the list at line ${lineNumber}. Only the first occurrence counts in summary charts.`,
      kind: 'whitespace',
    });
  }

  return suggestions;
}
