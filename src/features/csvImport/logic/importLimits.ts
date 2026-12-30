export const CSV_MAX_BYTES = 1048576;
export const CSV_MAX_DATA_ROWS = 1000;
export const CSV_MAX_CELL_CHARS = 200;
export const CSV_PREVIEW_ROWS = 20;

export function isFileTooLarge(size: number): boolean {
  return size > CSV_MAX_BYTES;
}
