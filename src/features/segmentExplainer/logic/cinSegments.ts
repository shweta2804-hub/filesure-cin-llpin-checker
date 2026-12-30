import type { ValidationErrorCode, ValidationWarningCode } from '../../../types/validation';
import { getStateInfo } from '../../../constants/stateCodes';
import { getCompanyTypeInfo } from '../../../constants/companyTypes';

export type SegmentKey =
  | 'listingStatus'
  | 'industryCode'
  | 'stateCode'
  | 'incorporationYear'
  | 'classificationCode'
  | 'registrationNumber';

export type SegmentStatus =
  | { readonly kind: 'pass'; readonly decoded: string }
  | {
      readonly kind: 'fail';
      readonly code: ValidationErrorCode;
      readonly message: string;
      readonly raw: string;
    }
  | {
      readonly kind: 'warning';
      readonly code: ValidationWarningCode;
      readonly message: string;
      readonly decoded: string | null;
      readonly raw: string;
    }
  | { readonly kind: 'not-evaluated'; readonly reason: string };

export interface CinSegment {
  readonly start: number;
  readonly end: number;
  readonly raw: string;
  readonly status: SegmentStatus;
}

export interface CinSegmentReport {
  readonly identifierLength: number;
  readonly segments: Readonly<Record<SegmentKey, CinSegment>>;
}

const CIN_LENGTH = 21;
const MIN_YEAR = 1850;
const ALPHANUMERIC = /^[A-Z0-9]+$/;
const UPPERCASE_LETTERS = /^[A-Z]+$/;
const DIGITS = /^\d+$/;

const SEGMENT_SPANS: Readonly<Record<SegmentKey, { start: number; end: number }>> = {
  listingStatus: { start: 0, end: 1 },
  industryCode: { start: 1, end: 6 },
  stateCode: { start: 6, end: 8 },
  incorporationYear: { start: 8, end: 12 },
  classificationCode: { start: 12, end: 15 },
  registrationNumber: { start: 15, end: 21 },
};

function getCurrentYear(now: Date): number {
  return now.getFullYear();
}

export function evaluateCinSegments(normalized: string, now: Date = new Date()): CinSegmentReport {
  const currentYear = getCurrentYear(now);
  const length = normalized.length;
  const notEvaluated = (reason: string): SegmentStatus => ({
    kind: 'not-evaluated',
    reason,
  });

  // When the identifier cannot be aligned to the 21-character CIN layout,
  // every segment is not-evaluated. Do not guess alignment.
  if (length !== CIN_LENGTH || !ALPHANUMERIC.test(normalized)) {
    const segments: Partial<Record<SegmentKey, CinSegment>> = {};
    for (const key of Object.keys(SEGMENT_SPANS) as SegmentKey[]) {
      const { start, end } = SEGMENT_SPANS[key];
      segments[key] = {
        start,
        end,
        raw: normalized.slice(start, Math.min(end, length)),
        status: notEvaluated('Identifier is not a 21-character alphanumeric CIN'),
      };
    }
    return {
      identifierLength: length,
      segments: segments as Readonly<Record<SegmentKey, CinSegment>>,
    };
  }

  const listingStatusCode = normalized[0];
  const industryCode = normalized.slice(1, 6);
  const stateCode = normalized.slice(6, 8);
  const yearStr = normalized.slice(8, 12);
  const classificationCode = normalized.slice(12, 15);
  const registrationNumber = normalized.slice(15, 21);

  const listingStatus: SegmentStatus =
    listingStatusCode === 'L' || listingStatusCode === 'U'
      ? { kind: 'pass', decoded: listingStatusCode === 'L' ? 'Listed' : 'Unlisted' }
      : {
          kind: 'fail',
          code: 'INVALID_LISTING_STATUS',
          message: `Position 1 must be L (listed) or U (unlisted). Found '${listingStatusCode}'.`,
          raw: listingStatusCode,
        };

  // With a 21-character alphanumeric input the industry slice is always five
  // alphanumeric characters, so INVALID_INDUSTRY_CODE is unreachable here.
  const industryCodeStatus: SegmentStatus = {
    kind: 'pass',
    decoded: industryCode,
  };

  const stateInfo = getStateInfo(stateCode);
  let stateCodeStatus: SegmentStatus;
  if (stateCode.length !== 2 || !UPPERCASE_LETTERS.test(stateCode)) {
    stateCodeStatus = {
      kind: 'fail',
      code: 'INVALID_STATE_CODE',
      message: `The state code '${stateCode}' is not a valid two-letter Indian state or union territory code.`,
      raw: stateCode,
    };
  } else if (!stateInfo) {
    stateCodeStatus = {
      kind: 'warning',
      code: 'UNKNOWN_STATE_CODE',
      message: `The state code '${stateCode}' is not in the app's reference list of Indian states and union territories. The format is valid, but the state could not be decoded.`,
      decoded: null,
      raw: stateCode,
    };
  } else {
    stateCodeStatus = { kind: 'pass', decoded: stateInfo.name };
  }

  let yearStatus: SegmentStatus;
  if (yearStr.length !== 4 || !DIGITS.test(yearStr)) {
    yearStatus = {
      kind: 'fail',
      code: 'INVALID_YEAR_FORMAT',
      message: 'The year of incorporation (positions 9-12) must be exactly 4 digits.',
      raw: yearStr,
    };
  } else {
    const year = parseInt(yearStr, 10);
    if (year < MIN_YEAR) {
      yearStatus = {
        kind: 'fail',
        code: 'YEAR_TOO_EARLY',
        message: `The incorporation year ${year} is before the earliest plausible year ${MIN_YEAR}.`,
        raw: yearStr,
      };
    } else if (year > currentYear) {
      yearStatus = {
        kind: 'fail',
        code: 'YEAR_IN_FUTURE',
        message: `The incorporation year ${year} is in the future (current year is ${currentYear}).`,
        raw: yearStr,
      };
    } else {
      yearStatus = { kind: 'pass', decoded: String(year) };
    }
  }

  const typeInfo = getCompanyTypeInfo(classificationCode);
  let classificationStatus: SegmentStatus;
  if (classificationCode.length !== 3 || !UPPERCASE_LETTERS.test(classificationCode)) {
    classificationStatus = {
      kind: 'fail',
      code: 'INVALID_CLASSIFICATION_FORMAT',
      message:
        'The company classification code (positions 13-15) must be exactly 3 uppercase letters (A-Z).',
      raw: classificationCode,
    };
  } else if (!typeInfo) {
    classificationStatus = {
      kind: 'warning',
      code: 'UNKNOWN_CLASSIFICATION',
      message: `The classification code '${classificationCode}' is not in the app's reference list. The format is valid, but the classification could not be decoded.`,
      decoded: null,
      raw: classificationCode,
    };
  } else {
    classificationStatus = { kind: 'pass', decoded: typeInfo.label };
  }

  let registrationStatus: SegmentStatus;
  if (registrationNumber.length !== 6 || !DIGITS.test(registrationNumber)) {
    registrationStatus = {
      kind: 'fail',
      code: 'INVALID_REGISTRATION_NUMBER',
      message: 'The registration number (positions 16-21) must be exactly 6 digits.',
      raw: registrationNumber,
    };
  } else {
    registrationStatus = { kind: 'pass', decoded: registrationNumber };
  }

  const segments: Record<SegmentKey, CinSegment> = {
    listingStatus: {
      start: 0,
      end: 1,
      raw: listingStatusCode,
      status: listingStatus,
    },
    industryCode: {
      start: 1,
      end: 6,
      raw: industryCode,
      status: industryCodeStatus,
    },
    stateCode: {
      start: 6,
      end: 8,
      raw: stateCode,
      status: stateCodeStatus,
    },
    incorporationYear: {
      start: 8,
      end: 12,
      raw: yearStr,
      status: yearStatus,
    },
    classificationCode: {
      start: 12,
      end: 15,
      raw: classificationCode,
      status: classificationStatus,
    },
    registrationNumber: {
      start: 15,
      end: 21,
      raw: registrationNumber,
      status: registrationStatus,
    },
  };

  return { identifierLength: length, segments };
}
