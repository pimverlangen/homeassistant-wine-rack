import { describe, expect, it } from "vitest";

import type { Bottle, HistoryEntry, RackState } from "./api";
import { filterPrevious } from "./previous-picker";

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

function removed(fields: Partial<HistoryEntry>): HistoryEntry {
  return {
    ...bottle(fields),
    slot: "A1",
    removed_at: "2026-02-01",
    rating: null,
    tasting_note: null,
    ...fields,
  };
}

const RACK: RackState = {
  bottles: {
    C4: bottle({ name: "Rioja Reserva", producer: "La Rioja Alta", vintage: 2018, added_at: "2026-11-01", photo_id: "new" }),
    D1: bottle({ name: "Chablis", producer: "William Fèvre", added_at: "2026-03-01" }),
  },
  history: [
    removed({ name: "Rioja Reserva", producer: "La Rioja Alta", vintage: 2018, removed_at: "2026-06-01", photo_id: "old" }),
    removed({ name: "Barolo", producer: "Giacomo Conterno", removed_at: "2026-09-01" }),
  ],
};

describe("filterPrevious", () => {
  it("lists each wine once, newest first, with the newest photo", () => {
    const previous = filterPrevious(RACK, "");

    expect(previous.map((wine) => wine.name)).toEqual(["Rioja Reserva", "Barolo", "Chablis"]);
    expect(previous[0].photo_id).toBe("new");
  });

  it("keeps different vintages of one wine apart", () => {
    const rack: RackState = {
      bottles: { A1: bottle({ name: "Rioja", vintage: 2018 }), A2: bottle({ name: "Rioja", vintage: 2019 }) },
      history: [],
    };

    expect(filterPrevious(rack, "")).toHaveLength(2);
  });

  it("matches name or producer, ignoring case", () => {
    expect(filterPrevious(RACK, "rioja alta").map((wine) => wine.name)).toEqual(["Rioja Reserva"]);
    expect(filterPrevious(RACK, "BAROLO").map((wine) => wine.name)).toEqual(["Barolo"]);
    expect(filterPrevious(RACK, "conterno").map((wine) => wine.name)).toEqual(["Barolo"]);
  });

  it("copies the details but not the notes", () => {
    const [wine] = filterPrevious(RACK, "chablis");

    expect(wine).toEqual({
      name: "Chablis",
      producer: "William Fèvre",
      vintage: null,
      type: "red",
      region: null,
      photo_id: null,
    });
  });
});
