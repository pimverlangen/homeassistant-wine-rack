import { describe, expect, it } from "vitest";

import type { HistoryEntry } from "./api";
import { searchHistory } from "./history-view";

function removed(fields: Partial<HistoryEntry>): HistoryEntry {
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
    slot: "A1",
    removed_at: "2026-02-01",
    rating: null,
    tasting_note: null,
    ...fields,
  };
}

const HISTORY: HistoryEntry[] = [
  removed({ id: "newest", name: "Rioja Reserva", producer: "La Rioja Alta", removed_at: "2026-11-01" }),
  removed({ id: "middle", name: "Chablis", producer: "William Fèvre", removed_at: "2026-09-01" }),
  removed({ id: "oldest", name: "Rioja Crianza", producer: "Muga", removed_at: "2026-03-01" }),
];

describe("searchHistory", () => {
  it("returns every entry, in the order given, for an empty search", () => {
    expect(searchHistory(HISTORY, "").map((entry) => entry.id)).toEqual(["newest", "middle", "oldest"]);
  });

  it("matches the name ignoring case and keeps the order", () => {
    expect(searchHistory(HISTORY, "RIOJA").map((entry) => entry.id)).toEqual(["newest", "oldest"]);
  });

  it("matches the producer ignoring case", () => {
    expect(searchHistory(HISTORY, "fèvre").map((entry) => entry.id)).toEqual(["middle"]);
    expect(searchHistory(HISTORY, "muga").map((entry) => entry.id)).toEqual(["oldest"]);
  });

  it("returns nothing when no name or producer matches", () => {
    expect(searchHistory(HISTORY, "barolo")).toEqual([]);
  });
});
