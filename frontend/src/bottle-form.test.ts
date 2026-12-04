import { describe, expect, it } from "vitest";

import { applySuggestion } from "./bottle-form";

const LABEL = { name: "Rioja Reserva", producer: "La Rioja Alta", vintage: 2018, type: "red" as const, region: null };

describe("applySuggestion", () => {
  it("keeps what the user typed and fills the other fields", () => {
    const values = applySuggestion({ name: "My Rioja" }, LABEL, new Set(["name"]));

    expect(values).toEqual({ name: "My Rioja", producer: "La Rioja Alta", vintage: 2018, type: "red" });
  });

  it("does not blank a field the label left empty", () => {
    const values = applySuggestion({ region: "Spain" }, LABEL, new Set());

    expect(values.region).toBe("Spain");
  });

  it("fills every read field when nothing was typed", () => {
    expect(applySuggestion({}, LABEL, new Set())).toEqual({
      name: "Rioja Reserva",
      producer: "La Rioja Alta",
      vintage: 2018,
      type: "red",
    });
  });
});
