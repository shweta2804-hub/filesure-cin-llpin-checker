# Validation Specification

FileSure performs structural validation only. It does not verify whether a company or LLP exists, is active, or is compliant with MCA records.

## CIN

A CIN is 21 characters: L or U, five-digit industry code, two-letter state code, four-digit year, three-letter classification, and six-digit registration number.

## LLPIN

An LLPIN is seven characters in AAA-1234 form: three uppercase letters, one hyphen, and four digits. The structure does not encode state, year, or entity type.

## Error and warning codes

See `src/types/validation.ts` and `src/constants/validationMessages.ts`.

## Conservative behavior

Unknown but well-formed state or classification codes produce warnings and remain structurally valid. Official MCA verification is out of scope.
