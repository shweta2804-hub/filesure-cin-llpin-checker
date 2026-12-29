export type CompanyTypeSource = 'OFFICIAL' | 'SECONDARY' | 'ASSUMPTION';

export interface CompanyTypeInfo {
  code: string;
  label: string;
  description: string;
  source: CompanyTypeSource;
}

/**
 * CIN company type / classification codes (positions 13-15).
 *
 * Source classification: SECONDARY. Multiple professional explainers agree on
 * these codes, but no official MCA classification-code table was located.
 * Unknown-but-well-formed codes (three uppercase letters not in this table)
 * are warned, not rejected, per the conservative validation policy.
 */
const COMPANY_TYPES: CompanyTypeInfo[] = [
  {
    code: 'PLC',
    label: 'Public Limited Company',
    description: 'Public company limited by shares; shares may be traded on a stock exchange.',
    source: 'SECONDARY',
  },
  {
    code: 'PTC',
    label: 'Private Limited Company',
    description: 'Private company limited by shares; most common for startups and SMEs.',
    source: 'SECONDARY',
  },
  {
    code: 'OPC',
    label: 'One Person Company',
    description: 'One Person Company under Section 2(62) of the Companies Act, 2013.',
    source: 'SECONDARY',
  },
  {
    code: 'NPL',
    label: 'Non-Profit Company (Section 8)',
    description: 'Section 8 company / not-for-profit company with charitable objects.',
    source: 'SECONDARY',
  },
  {
    code: 'GOI',
    label: 'Government of India Company',
    description: 'Central Government-owned company.',
    source: 'SECONDARY',
  },
  {
    code: 'SGC',
    label: 'State Government Company',
    description: 'State Government-owned company.',
    source: 'SECONDARY',
  },
  {
    code: 'FLC',
    label: 'Foreign Limited Company',
    description: 'Foreign company registered in India.',
    source: 'SECONDARY',
  },
  {
    code: 'ULC',
    label: 'Unlimited Company',
    description: 'Unlimited liability company (rare).',
    source: 'SECONDARY',
  },
];

const byCode = new Map<string, CompanyTypeInfo>(COMPANY_TYPES.map((t) => [t.code, t]));

export function getCompanyTypeInfo(code: string): CompanyTypeInfo | null {
  return byCode.get(code) ?? null;
}

export const companyTypes: CompanyTypeInfo[] = COMPANY_TYPES;

export const COMPANY_TYPE_CODES: string[] = COMPANY_TYPES.map((t) => t.code);
