const HEADER_SYNONYMS = new Set([
  'cin',
  'llpin',
  'identifier',
  'company identifier',
  'llp identifier',
  'registration',
]);

const DELIMITERS = [',', ';', '\t', '|'] as const;

export function normalizeHeader(value: string): string {
  return value.trim().toLowerCase();
}

export function isHeaderRow(row: readonly string[]): boolean {
  return row.some((cell) => HEADER_SYNONYMS.has(normalizeHeader(cell)));
}

export function detectIdentifierColumn(row: readonly string[]): number {
  const index = row.findIndex((cell) => HEADER_SYNONYMS.has(normalizeHeader(cell)));
  return index >= 0 ? index : 0;
}

export function detectDelimiter(sampleText: string): string {
  const sample = sampleText.split('\n').slice(0, 20).join('\n');
  let bestDelimiter = ',';
  let bestScore = -1;
  let bestModeCount = -1;

  for (const delimiter of DELIMITERS) {
    const rows = sample
      .split('\n')
      .filter((line) => line.length > 0)
      .map((line) => line.split(delimiter));
    if (rows.length === 0) {
      continue;
    }
    const counts = new Map<number, number>();
    for (const row of rows) {
      counts.set(row.length, (counts.get(row.length) ?? 0) + 1);
    }
    const [mode, modeFrequency] = [...counts.entries()].sort(
      (a, b) => b[1] - a[1] || a[0] - b[0]
    )[0];
    const score = modeFrequency * Math.max(1, mode);
    if (score > bestScore || (score === bestScore && modeFrequency > bestModeCount)) {
      bestScore = score;
      bestModeCount = modeFrequency;
      bestDelimiter = delimiter;
    }
  }

  return bestDelimiter;
}
