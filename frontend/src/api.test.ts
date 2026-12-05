import { describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "custom-card-helpers";

import { moveBottle, uploadPhoto } from "./api";

function hassAnswering(response: Response): HomeAssistant {
  return { fetchWithAuth: async () => response } as unknown as HomeAssistant;
}

function fakeHass(): { hass: HomeAssistant; callWS: ReturnType<typeof vi.fn> } {
  const callWS = vi.fn(async () => null);
  return { hass: { callWS } as unknown as HomeAssistant, callWS };
}

const photo = new File(["jpeg"], "label.jpg", { type: "image/jpeg" });

describe("moveBottle", () => {
  it("sends both slots and the bottle ids the card saw", async () => {
    const { hass, callWS } = fakeHass();

    await moveBottle(hass, "C4", "F2", "rioja", null);

    expect(callWS).toHaveBeenCalledTimes(1);
    expect(callWS).toHaveBeenCalledWith({
      type: "wine_rack/move_bottle",
      from_slot: "C4",
      to_slot: "F2",
      bottle_id: "rioja",
      target_bottle_id: null,
    });
  });
});

describe("uploadPhoto", () => {
  it("returns the photo id", async () => {
    const hass = hassAnswering(Response.json({ photo_id: "abc" }));

    expect(await uploadPhoto(hass, photo)).toBe("abc");
  });

  it("rejects with the code the integration sends", async () => {
    const hass = hassAnswering(Response.json({ code: "invalid_image" }, { status: 400 }));

    await expect(uploadPhoto(hass, photo)).rejects.toMatchObject({ code: "invalid_image" });
  });

  it("rejects a proxy's too large page as too_large", async () => {
    const hass = hassAnswering(new Response("<html>413</html>", { status: 413 }));

    await expect(uploadPhoto(hass, photo)).rejects.toMatchObject({ code: "too_large" });
  });

  it("rejects any other error page as upload_failed", async () => {
    const hass = hassAnswering(new Response("401: Unauthorized", { status: 401 }));

    await expect(uploadPhoto(hass, photo)).rejects.toMatchObject({ code: "upload_failed" });
  });
});
