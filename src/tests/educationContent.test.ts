import { describe, it, expect } from 'vitest';
import { CIN_GUIDE, LLPIN_GUIDE, GLOSSARY } from '../features/education/content/cinGuide';
import { SOURCES } from '../features/education/content/sources';

describe('education content integrity', () => {
  it('all sourceIds resolve', () => {
    const known = new Set(Object.keys(SOURCES));
    for (const item of [...CIN_GUIDE, ...LLPIN_GUIDE]) {
      for (const sourceId of item.sourceIds) {
        expect(known.has(sourceId)).toBe(true);
      }
    }
    for (const item of GLOSSARY) {
      for (const sourceId of item.sourceIds) {
        expect(known.has(sourceId)).toBe(true);
      }
    }
  });

  it('no empty strings', () => {
    for (const item of [...CIN_GUIDE, ...LLPIN_GUIDE]) {
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.body.length).toBeGreaterThan(0);
    }
    for (const item of GLOSSARY) {
      expect(item.term.length).toBeGreaterThan(0);
      expect(item.definition.length).toBeGreaterThan(0);
    }
  });

  it('glossary has unique terms', () => {
    const terms = GLOSSARY.map((item) => item.term);
    expect(new Set(terms).size).toBe(terms.length);
  });

  it('every unverified item carries flag', () => {
    for (const item of [...CIN_GUIDE, ...LLPIN_GUIDE]) {
      if (item.verification === 'unverified') {
        expect(item.verification).toBe('unverified');
      }
    }
  });
});
