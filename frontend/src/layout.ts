export const LEFT_COLUMNS = "ABCDE";
export const RIGHT_COLUMNS = "FGHIJ";
export const ROWS = 10;

export function slotId(column: string, row: number): string {
  return `${column}${row}`;
}
