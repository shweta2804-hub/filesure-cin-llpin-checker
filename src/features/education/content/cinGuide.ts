import type { SourceId } from './sources';

export interface EducationItem {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly sourceIds: readonly SourceId[];
  readonly verification: 'verified' | 'unverified';
}

export const CIN_GUIDE: readonly EducationItem[] = [
  {
    id: 'cin-what',
    title: 'What is a CIN?',
    body: 'A Corporate Identification Number is a 21-character identifier used for companies.',
    sourceIds: ['assignment'],
    verification: 'verified',
  },
  {
    id: 'cin-segments',
    title: 'Reading a CIN, segment by segment',
    body: 'A CIN contains listing status, industry code, state code, incorporation year, classification, and registration number.',
    sourceIds: ['assignment'],
    verification: 'verified',
  },
];

export const LLPIN_GUIDE: readonly EducationItem[] = [
  {
    id: 'llpin-what',
    title: 'What is an LLPIN?',
    body: 'An LLPIN is a 7-character identifier in AAA-1234 form. This tool checks its format only.',
    sourceIds: ['assignment'],
    verification: 'verified',
  },
  {
    id: 'llpin-unverified',
    title: 'Unverified LLPIN details',
    body: 'The app does not decode state, year, or entity type from an LLPIN.',
    sourceIds: ['assignment'],
    verification: 'unverified',
  },
];

export const GLOSSARY: readonly {
  readonly term: string;
  readonly definition: string;
  readonly sourceIds: readonly SourceId[];
}[] = [
  { term: 'CIN', definition: 'Corporate Identification Number.', sourceIds: ['assignment'] },
  {
    term: 'LLPIN',
    definition: 'Limited Liability Partnership Identification Number.',
    sourceIds: ['assignment'],
  },
  { term: 'MCA', definition: 'Ministry of Corporate Affairs.', sourceIds: ['mca'] },
  {
    term: 'structural validation',
    definition: 'Checking format and segments only.',
    sourceIds: ['assignment'],
  },
];
