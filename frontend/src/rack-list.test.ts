import { describe, expect, it } from "vitest";

import type { Bottle } from "./api";
import { countTypes, listBottles } from "./rack-list";

function bottle(fields: Partial<Bottle>): Bottle {
  return {
    id: "id",
    name: "Rioja",
    producer: null,
    vintage: null,
    type: "red",
    region: null,
    notes: null,
    photo_id: null,
    added_at: "2026-01-01",
    ...fields,
  };
}

const BOTTLES: Record<string, Bottle> = {
  C1: bottle({ name: "Rioja Reserva", producer: "La Rioja Alta", vintage: 2016, added_at: "2026-11-01" }),
  B3: bottle({ name: "Barolo", producer: "Vietti", vintage: 2016, added_at: "2026-02-01" }),
  A2: bottle({ name: "Chablis", producer: "William Fèvre", vintage: 2021, type: "white", added_at: "2026-03-01" }),
  J10: bottle({ name: "House wine", type: null, added_at: "2026-06-01" }),
  F1: bottle({ name: "Barolo", producer: "Vietti", vintage: 2016, added_at: "2026-11-01" }),
};

function slots(listed: { slot: string }[]): string[] {
  return listed.map((entry) => entry.slot);
}

describe("listBottles", () => {
  it("sorts by name, then by slot for the same name", () => {
    expect(slots(listBottles(BOTTLES, "", null, "name"))).toEqual(["F1", "B3", "A2", "J10", "C1"]);
  });

  it("sorts by vintage, oldest first, with no vintage last, then by name and slot", () => {
    expect(slots(listBottles(BOTTLES, "", null, "vintage"))).toEqual(["F1", "B3", "C1", "A2", "J10"]);
  });

  it("sorts by date added, newest first, then by name", () => {
    expect(slots(listBottles(BOTTLES, "", null, "added"))).toEqual(["F1", "C1", "J10", "A2", "B3"]);
  });

  it("sorts by slot in grid reading order, so F1 comes before A2", () => {
    expect(slots(listBottles(BOTTLES, "", null, "slot"))).toEqual(["C1", "F1", "A2", "B3", "J10"]);
  });

  it("keeps the slot on each listed bottle", () => {
    expect(listBottles(BOTTLES, "", null, "slot")[0]).toEqual({ ...BOTTLES.C1, slot: "C1" });
  });

  it("matches the producer ignoring case", () => {
    expect(slots(listBottles(BOTTLES, "VIETTI", null, "slot"))).toEqual(["F1", "B3"]);
    expect(slots(listBottles(BOTTLES, "fèvre", null, "slot"))).toEqual(["A2"]);
  });

  it("filters to one type, counting a bottle without a type as Other", () => {
    expect(slots(listBottles(BOTTLES, "", "white", "slot"))).toEqual(["A2"]);
    expect(slots(listBottles(BOTTLES, "", "other", "slot"))).toEqual(["J10"]);
  });

  it("combines the search and the type filter", () => {
    expect(slots(listBottles(BOTTLES, "rioja", "red", "slot"))).toEqual(["C1"]);
    expect(listBottles(BOTTLES, "rioja", "white", "slot")).toEqual([]);
  });
});

describe("countTypes", () => {
  it("counts each type present, in the order of the type list, with no type as Other", () => {
    expect(countTypes(BOTTLES)).toEqual([
      ["red", 3],
      ["white", 1],
      ["other", 1],
    ]);
  });

  it("returns nothing for an empty rack", () => {
    expect(countTypes({})).toEqual([]);
  });
});
