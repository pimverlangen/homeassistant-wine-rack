export const LEFT_COLUMNS = "ABCDE";
export const RIGHT_COLUMNS = "FGHIJ";
export const ROWS = 10;

export function slotId(column: string, row: number): string {
  return `${column}${row}`;
}

function slotIdsInReadingOrder(): string[] {
  const slots: string[] = [];
  for (let row = 1; row <= ROWS; row++) {
    for (const column of [...LEFT_COLUMNS, ...RIGHT_COLUMNS]) {
      slots.push(slotId(column, row));
    }
  }
  return slots;
}

export const SLOT_IDS: string[] = slotIdsInReadingOrder();
