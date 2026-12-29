export type StateSource = 'OFFICIAL' | 'SECONDARY';

export interface StateInfo {
  code: string;
  name: string;
  isUnionTerritory: boolean;
  source: StateSource;
}

export interface StateCodesMap {
  byCode: Map<string, StateInfo>;
  getStateInfo: (code: string) => StateInfo | null;
}

/**
 * Indian state and union territory codes used in CIN positions 7-8.
 *
 * Source classification: SECONDARY (CS Pratik K Shah learning center).
 * No official two-letter MCA code table was located; cross-checked against the
 * official MCA ROC offices page which confirms the same states/UTs are served.
 * Missing/unknown codes resolve to UNKNOWN_STATE_CODE per the conservative
 * validation policy.
 */
const STATE_ENTRIES: StateInfo[] = [
  { code: 'AN', name: 'Andaman and Nicobar Islands', isUnionTerritory: true, source: 'SECONDARY' },
  { code: 'AP', name: 'Andhra Pradesh', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'AR', name: 'Arunachal Pradesh', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'AS', name: 'Assam', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'BR', name: 'Bihar', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'CH', name: 'Chandigarh', isUnionTerritory: true, source: 'SECONDARY' },
  { code: 'CG', name: 'Chhattisgarh', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'DD', name: 'Daman and Diu', isUnionTerritory: true, source: 'SECONDARY' },
  { code: 'DL', name: 'Delhi', isUnionTerritory: true, source: 'SECONDARY' },
  { code: 'DN', name: 'Dadra and Nagar Haveli', isUnionTerritory: true, source: 'SECONDARY' },
  { code: 'GA', name: 'Goa', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'GJ', name: 'Gujarat', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'HP', name: 'Himachal Pradesh', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'HR', name: 'Haryana', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'JH', name: 'Jharkhand', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'JK', name: 'Jammu and Kashmir', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'KA', name: 'Karnataka', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'KL', name: 'Kerala', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'LD', name: 'Lakshadweep', isUnionTerritory: true, source: 'SECONDARY' },
  { code: 'MH', name: 'Maharashtra', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'ML', name: 'Meghalaya', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'MN', name: 'Manipur', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'MP', name: 'Madhya Pradesh', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'MZ', name: 'Mizoram', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'NL', name: 'Nagaland', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'OR', name: 'Odisha', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'PB', name: 'Punjab', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'PY', name: 'Puducherry', isUnionTerritory: true, source: 'SECONDARY' },
  { code: 'RJ', name: 'Rajasthan', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'SK', name: 'Sikkim', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'TN', name: 'Tamil Nadu', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'TG', name: 'Telangana', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'TR', name: 'Tripura', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'UP', name: 'Uttar Pradesh', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'UT', name: 'Uttarakhand', isUnionTerritory: false, source: 'SECONDARY' },
  { code: 'WB', name: 'West Bengal', isUnionTerritory: false, source: 'SECONDARY' },
];

const byCode = new Map<string, StateInfo>(STATE_ENTRIES.map((s) => [s.code, s]));

export function getStateInfo(code: string): StateInfo | null {
  return byCode.get(code) ?? null;
}

export const stateCodes: StateCodesMap = {
  byCode,
  getStateInfo,
};

export const STATE_CODES: string[] = STATE_ENTRIES.map((s) => s.code);
