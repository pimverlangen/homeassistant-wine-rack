import { describe, expect, it } from "vitest";

import { labelReadMessage } from "./slot-dialog";

describe("labelReadMessage", () => {
  it("says when no AI service is set up", () => {
    expect(labelReadMessage({ code: "no_ai_task", message: "No AI Task entity is set up" })).toBe(
      "No AI service is set up to read labels, fill it in yourself",
    );
  });

  it("says when reading took too long", () => {
    expect(labelReadMessage({ code: "timeout", message: "No answer within 30 seconds" })).toBe(
      "Reading the label took too long, fill it in yourself",
    );
  });

  it("gives the AI service's reason when it refused", () => {
    expect(labelReadMessage({ code: "failed", message: "402 RESOURCE_EXHAUSTED" })).toBe(
      "The AI service refused the request (402 RESOURCE_EXHAUSTED), fill it in yourself",
    );
  });

  it("cuts a long reason short", () => {
    const message = labelReadMessage({ code: "failed", message: "x".repeat(300) });

    expect(message).toBe(`The AI service refused the request (${"x".repeat(100)}…), fill it in yourself`);
  });

  it("leaves out an empty reason", () => {
    expect(labelReadMessage({ code: "failed", message: "" })).toBe(
      "The AI service refused the request, fill it in yourself",
    );
  });

  it("falls back to the general message for any other error", () => {
    expect(labelReadMessage({ code: "unknown_error", message: "Unknown error" })).toBe(
      "Couldn't read the label, fill it in yourself",
    );
  });
});
