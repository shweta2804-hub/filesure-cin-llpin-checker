import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseIdentifier } from '../utils/identifierParser';

const GOLDEN_DIR = resolve(process.cwd(), 'src/tests/golden');
const GOLDEN_PATH = resolve(GOLDEN_DIR, 'golden.json');
const BASELINE_PATH = resolve(GOLDEN_DIR, 'baseline.json');

function buildInputs(): string[] {
  const inputs: string[] = [];
  const states = ['MH', 'DL', 'KA', 'TN', 'GJ', 'UP', 'WB', 'RJ'];
  const classifications = ['PLC', 'PTC', 'OPC', 'NPL', 'GOI'];
  const listing = ['L', 'U'];
  // Valid CINs
  for (let i = 0; i < 120; i++) {
    const st = states[i % states.length];
    const cls = classifications[i % classifications.length];
    const reg = String(100000 + ((i * 1234) % 900000)).padStart(6, '0');
    const year = 1900 + (i % 125);
    inputs.push(
      `${listing[i % listing.length]}${String(10000 + ((i * 7) % 90000))}${st}${year}${cls}${reg}`
    );
  }
  // Valid LLPINs
  for (let i = 0; i < 60; i++) {
    const letters = String.fromCharCode(65 + (i % 26), 65 + ((i + 3) % 26), 65 + ((i + 7) % 26));
    const digits = String(1000 + ((i * 17) % 9000)).padStart(4, '0');
    inputs.push(`${letters}-${digits}`);
  }
  // Invalid CINs: wrong length
  for (let i = 0; i < 20; i++) {
    inputs.push('L17110MH1973PLC01978'); // 20 chars
    inputs.push('L17110MH1973PLC019786X'); // 22 chars
  }
  // Invalid CINs: bad characters
  for (let i = 0; i < 10; i++) {
    inputs.push('L17110MH1973PLC01978!');
    inputs.push('L17110MH1973PLC01978 ');
  }
  // Invalid listing status
  for (let i = 0; i < 10; i++) {
    inputs.push('X17110MH1973PLC019786');
  }
  // Invalid state code (digits)
  for (let i = 0; i < 10; i++) {
    inputs.push('L17110121973PLC019786');
  }
  // Unknown state code (warning)
  for (let i = 0; i < 10; i++) {
    inputs.push('L17110ZZ1973PLC019786');
  }
  // Invalid year format
  for (let i = 0; i < 10; i++) {
    inputs.push('L17110MH19ABPLC019786');
  }
  // Year too early
  for (let i = 0; i < 5; i++) {
    inputs.push('L17110MH1800PLC019786');
  }
  // Year in future
  for (let i = 0; i < 5; i++) {
    inputs.push('L17110MH2099PLC019786');
  }
  // Invalid classification format
  for (let i = 0; i < 10; i++) {
    inputs.push('L17110MH1973123019786');
  }
  // Unknown classification (warning)
  for (let i = 0; i < 10; i++) {
    inputs.push('L17110MH1973XYZ019786');
  }
  // Invalid registration number
  for (let i = 0; i < 10; i++) {
    inputs.push('L17110MH1973PLCABCDEF');
  }
  // Invalid LLPIN
  for (let i = 0; i < 10; i++) {
    inputs.push('AAA1234');
    inputs.push('AAA-123');
    inputs.push('123-4567');
    inputs.push('aaa-1234');
  }
  // Unknown type
  for (let i = 0; i < 10; i++) {
    inputs.push('HELLOWORLD');
  }
  // Internal whitespace
  for (let i = 0; i < 5; i++) {
    inputs.push('L17110 MH1973PLC019786');
  }
  // Empty and whitespace
  inputs.push('');
  inputs.push('   ');
  // Lowercase CIN
  for (let i = 0; i < 5; i++) {
    inputs.push('l17110mh1973plc019786');
  }
  // Duplicates
  inputs.push('L17110MH1973PLC019786');
  inputs.push('L17110MH1973PLC019786');
  // Edge: 10000-char string
  inputs.push('A'.repeat(10000));
  // LLPIN not decodable note
  inputs.push('AAA-1234');
  return inputs;
}

interface GoldenEntry {
  input: string;
  lineNumber: number;
  expected: unknown;
}

interface Baseline {
  total: number;
  valid: number;
  invalid: number;
  cin: number;
  llpin: number;
  unknown: number;
  duplicates: number;
  generatedAt: string;
}

function parseAll(inputs: string[]) {
  return inputs.map((input, index) =>
    parseIdentifier(input, input.trim().toUpperCase(), index + 1)
  );
}

describe('golden validation corpus', () => {
  it('matches the committed golden corpus output without modifying fixtures', () => {
    const inputs = buildInputs();
    expect(inputs.length).toBeGreaterThanOrEqual(300);

    const golden = JSON.parse(readFileSync(GOLDEN_PATH, 'utf8')) as GoldenEntry[];
    expect(golden.length).toBe(inputs.length);

    const actual = parseAll(inputs);
    for (const entry of golden) {
      const actualEntry = actual.find((a) => a.lineNumber === entry.lineNumber);
      expect(actualEntry).toBeDefined();
      if (actualEntry) {
        expect(actualEntry).toEqual(entry.expected);
      }
    }
  });

  it('baseline summary matches the current corpus', () => {
    const inputs = buildInputs();
    const results = parseAll(inputs);
    const baseline = JSON.parse(readFileSync(BASELINE_PATH, 'utf8')) as Baseline;

    expect(baseline.total).toBe(inputs.length);
    expect(baseline.valid).toBe(results.filter((r) => r.isValid).length);
    expect(baseline.invalid).toBe(results.filter((r) => !r.isValid).length);
    expect(baseline.cin).toBe(results.filter((r) => r.identifierType === 'CIN').length);
    expect(baseline.llpin).toBe(results.filter((r) => r.identifierType === 'LLPIN').length);
    expect(baseline.unknown).toBe(results.filter((r) => r.identifierType === 'UNKNOWN').length);
    // Duplicates are detected by the bulk validator, not by per-identifier parsing.
    expect(baseline.duplicates).toBe(0);
  });
});
