import { describe, expect, it } from "vitest";

import { LEFT_COLUMNS, RIGHT_COLUMNS, ROWS, SLOT_IDS, slotId } from "./layout";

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

  it("lists the slot ids in grid reading order, A1 to J1, then A2 on to J10", () => {
    expect(SLOT_IDS).toHaveLength(100);
    expect(SLOT_IDS.slice(0, 11)).toEqual(["A1", "B1", "C1", "D1", "E1", "F1", "G1", "H1", "I1", "J1", "A2"]);
    expect(SLOT_IDS.at(-1)).toBe("J10");
  });
});
