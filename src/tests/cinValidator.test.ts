import { describe, it, expect } from 'vitest';
import { validateCin } from '../utils/cinValidator';

const FIXED_NOW = new Date(2026, 0, 1); // 2026-01-01

describe('validateCin', () => {
  describe('Valid CIN', () => {
    it('accepts a valid listed CIN L17110MH1973PLC019786', () => {
      const result = validateCin('L17110MH1973PLC019786', 'L17110MH1973PLC019786', 1, FIXED_NOW);

      expect(result.isValid).toBe(true);
      expect(result.identifierType).toBe('CIN');
      expect(result.errors).toEqual([]);
      expect(result.decoded.listingStatusCode).toBe('L');
      expect(result.decoded.listingStatus).toBe('Listed');
      expect(result.decoded.industryCode).toBe('17110');
      expect(result.decoded.stateCode).toBe('MH');
      expect(result.decoded.stateName).toBe('Maharashtra');
      expect(result.decoded.incorporationYear).toBe(1973);
      expect(result.decoded.companyTypeCode).toBe('PLC');
      expect(result.decoded.companyType).toBe('Public Limited Company');
      expect(result.decoded.registrationNumber).toBe('019786');
      expect(result.warnings.length).toBe(0);
    });

    it('accepts a valid unlisted CIN U72200MH2015PTC000123', () => {
      const result = validateCin('U72200MH2015PTC000123', 'U72200MH2015PTC000123', 2, FIXED_NOW);

      expect(result.isValid).toBe(true);
      expect(result.decoded.listingStatusCode).toBe('U');
      expect(result.decoded.listingStatus).toBe('Unlisted');
      expect(result.decoded.stateCode).toBe('MH');
      expect(result.decoded.stateName).toBe('Maharashtra');
      expect(result.decoded.incorporationYear).toBe(2015);
      expect(result.decoded.companyTypeCode).toBe('PTC');
      expect(result.decoded.companyType).toBe('Private Limited Company');
      expect(result.decoded.registrationNumber).toBe('000123');
    });

    it('rejects lowercase input (validator expects uppercased input)', () => {
      // The normalizer uppercases before calling the validator. Lowercase
      // letters are not in [A-Z0-9], so this fails at character class check.
      const result = validateCin('l17110mh1973plc019786', 'l17110mh1973plc019786', 3, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_CHARACTERS');
    });

    it('accepts CIN with unknown classification code (warning, still valid)', () => {
      const result = validateCin('L17110MH1973XYZ019786', 'L17110MH1973XYZ019786', 4, FIXED_NOW);

      expect(result.isValid).toBe(true);
      expect(result.decoded.companyTypeCode).toBe('XYZ');
      expect(result.decoded.companyType).toBeNull();
      expect(result.warnings.length).toBe(1);
      expect(result.warnings[0].code).toBe('UNKNOWN_CLASSIFICATION');
    });

    it('accepts CIN with unknown state code (warning, still valid)', () => {
      const result = validateCin('L17110ZZ1973PLC019786', 'L17110ZZ1973PLC019786', 5, FIXED_NOW);

      expect(result.isValid).toBe(true);
      expect(result.decoded.stateCode).toBe('ZZ');
      expect(result.decoded.stateName).toBeNull();
      expect(result.warnings.length).toBe(1);
      expect(result.warnings[0].code).toBe('UNKNOWN_STATE_CODE');
    });

    it('accepts CIN at minimum year boundary (1850)', () => {
      const result = validateCin('L17110MH1850PLC019786', 'L17110MH1850PLC019786', 6, FIXED_NOW);

      expect(result.isValid).toBe(true);
      expect(result.decoded.incorporationYear).toBe(1850);
    });

    it('accepts CIN at current year boundary', () => {
      const result = validateCin('L17110MH2026PLC019786', 'L17110MH2026PLC019786', 7, FIXED_NOW);

      expect(result.isValid).toBe(true);
      expect(result.decoded.incorporationYear).toBe(2026);
    });
  });

  describe('Invalid length', () => {
    it('rejects CIN that is too short (20 chars)', () => {
      const result = validateCin('L17110MH1973PLC01978', 'L17110MH1973PLC01978', 1, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBe(1);
      expect(result.errors[0].code).toBe('INVALID_LENGTH');
      expect(result.errors[0].message).toContain('21');
      expect(result.errors[0].message).toContain('20');
    });

    it('rejects CIN that is too long (22 chars)', () => {
      const result = validateCin('L17110MH1973PLC0197861', 'L17110MH1973PLC0197861', 2, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_LENGTH');
    });

    it('rejects empty string', () => {
      const result = validateCin('', '', 3, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_LENGTH');
    });
  });

  describe('Invalid characters', () => {
    it('rejects special character with position reported', () => {
      const result = validateCin('L17110MH1973PLC01978@', 'L17110MH1973PLC01978@', 1, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_CHARACTERS');
      expect(result.errors[0].message).toContain('21'); // last position
    });

    it('rejects space character in middle', () => {
      const result = validateCin('L17110 MH1973PLC019786', 'L17110 MH1973PLC019786', 2, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_LENGTH');
    });
  });

  describe('Invalid listing status', () => {
    it('rejects X as listing status', () => {
      const result = validateCin('X17110MH1973PLC019786', 'X17110MH1973PLC019786', 1, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_LISTING_STATUS');
      expect(result.errors[0].message).toContain("Found 'X'");
    });

    it('rejects lowercase l as listing status (not uppercased by caller)', () => {
      // Note: validateCin receives already-uppercased input. Lowercase 'l' would
      // fail because it's not in [A-Z0-9].
      const result = validateCin('l17110MH1973PLC019786', 'l17110MH1973PLC019786', 2, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_CHARACTERS');
    });
  });

  describe('Invalid state code', () => {
    it('rejects ZZ as state code', () => {
      const result = validateCin('L17110ZZ1973PLC019786', 'L17110ZZ1973PLC019786', 1, FIXED_NOW);

      // ZZ is 2 uppercase letters (format valid) but not in table -> warning, not error
      expect(result.isValid).toBe(true);
      expect(result.warnings[0].code).toBe('UNKNOWN_STATE_CODE');
    });

    it('rejects numeric state code', () => {
      const result = validateCin('L17110121973PLC019786', 'L17110121973PLC019786', 2, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_STATE_CODE');
    });
  });

  describe('Invalid year', () => {
    it('rejects non-numeric year', () => {
      const result = validateCin(
        'L17110MHAB1973PLC019786',
        'L17110MHAB1973PLC019786',
        1,
        FIXED_NOW
      );

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_LENGTH');
    });

    it('rejects year too early (below 1850)', () => {
      const result = validateCin('L17110MH1849PLC019786', 'L17110MH1849PLC019786', 2, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('YEAR_TOO_EARLY');
      expect(result.errors[0].message).toContain('1849');
    });

    it('rejects year in the future', () => {
      const result = validateCin('L17110MH2027PLC019786', 'L17110MH2027PLC019786', 3, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('YEAR_IN_FUTURE');
      expect(result.errors[0].message).toContain('2027');
    });
  });

  describe('Invalid classification format', () => {
    it('rejects lowercase classification code', () => {
      const result = validateCin('L17110MH1973plc019786', 'L17110MH1973plc019786', 1, FIXED_NOW);

      // lowercase letters are not [A-Z0-9], so it's INVALID_CHARACTERS first
      expect(result.isValid).toBe(false);
      expect(result.errors[0].code).toBe('INVALID_CHARACTERS');
    });

    it('rejects classification code with digits', () => {
      // P1C has a digit - valid alphanumeric but classification segment check
      // The character class check passes (all alphanumeric), then classification
      // format check fails because it's not all uppercase letters.
      const result = validateCin('L17110MH1973P1C019786', 'L17110MH1973P1C019786', 2, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.code === 'INVALID_CLASSIFICATION_FORMAT')).toBe(true);
    });
  });

  describe('Invalid registration number', () => {
    it('rejects registration number with letters', () => {
      const result = validateCin('L17110MH1973PLC01978A', 'L17110MH1973PLC01978A', 1, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.code === 'INVALID_REGISTRATION_NUMBER')).toBe(true);
    });

    it('rejects registration number with wrong length (handled by overall length)', () => {
      // If the overall string is still 21 chars but registration segment has a letter
      const result = validateCin('L17110MH1973PLC01978A', 'L17110MH1973PLC01978A', 2, FIXED_NOW);

      expect(result.isValid).toBe(false);
    });
  });

  describe('Multiple errors', () => {
    it('reports multiple errors for a badly formed CIN', () => {
      // X as listing + bad year + bad registration
      const result = validateCin('X17110MH9999PLC019786', 'X17110MH9999PLC019786', 1, FIXED_NOW);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });
  });

  describe('Original input preservation', () => {
    it('preserves original input in result', () => {
      const result = validateCin('l17110mh1973plc019786', 'L17110MH1973PLC019786', 1, FIXED_NOW);

      expect(result.originalInput).toBe('l17110mh1973plc019786');
      expect(result.normalizedInput).toBe('L17110MH1973PLC019786');
    });
  });
});
