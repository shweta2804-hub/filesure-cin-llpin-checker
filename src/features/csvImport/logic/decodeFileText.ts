export interface DecodedFile {
  text: string;
  hadBom: boolean;
  hasReplacementCharacters: boolean;
  hasNullBytes: boolean;
}

export function decodeFileText(raw: string): DecodedFile {
  const hadBom = raw.charCodeAt(0) === 0xfeff;
  const text = hadBom ? raw.slice(1) : raw;
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const replacementCount = (normalized.match(/\ufffd/g) ?? []).length;
  const hasReplacementCharacters =
    normalized.length > 0 && replacementCount / normalized.length > 0.01;
  const hasNullBytes = normalized.includes('\u0000');

  return {
    text: normalized,
    hadBom,
    hasReplacementCharacters,
    hasNullBytes,
  };
}
