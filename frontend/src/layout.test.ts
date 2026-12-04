import { describe, expect, it } from "vitest";

import { LEFT_COLUMNS, RIGHT_COLUMNS, ROWS, slotId } from "./layout";

describe("layout", () => {
  it("has 100 slots, A1 to J10", () => {
    const columns = [...LEFT_COLUMNS, ...RIGHT_COLUMNS];
    const slots = new Set<string>();
    for (let row = 1; row <= ROWS; row++) {
      for (const column of columns) {
        slots.add(slotId(column, row));
      }
    }

    expect(slots.size).toBe(100);
    expect(slots.has("A1")).toBe(true);
    expect(slots.has("J10")).toBe(true);
  });

  it("names a slot by column letter and row number", () => {
    expect(slotId("C", 4)).toBe("C4");
  });

  it("puts columns A to E in the left block", () => {
    expect(LEFT_COLUMNS).toBe("ABCDE");
    expect(RIGHT_COLUMNS).toBe("FGHIJ");
  });
});
