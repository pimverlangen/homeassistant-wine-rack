import { describe, expect, it } from "vitest";

import type { HomeAssistant } from "custom-card-helpers";

import { uploadPhoto } from "./api";

function hassAnswering(response: Response): HomeAssistant {
  return { fetchWithAuth: async () => response } as unknown as HomeAssistant;
}

const photo = new File(["jpeg"], "label.jpg", { type: "image/jpeg" });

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
