export type IdentifierType = 'CIN' | 'LLPIN' | 'UNKNOWN';

export type VerificationLevel = 'STRUCTURAL_ONLY';

export interface NormalizedIdentifier {
  original: string;
  normalized: string;
}
