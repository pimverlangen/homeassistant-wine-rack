import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "custom-card-helpers";
import { nothing } from "lit";

import { getPhotoSrc, getPhotoUrl } from "./photo-urls";

const MINUTE = 60 * 1000;

function failingHass(): { hass: HomeAssistant; callWS: ReturnType<typeof vi.fn> } {
  const callWS = vi.fn(async () => {
    throw new Error("signing refused");
  });
  return { hass: { callWS } as unknown as HomeAssistant, callWS };
}

function fakeHass(): { hass: HomeAssistant; callWS: ReturnType<typeof vi.fn> } {
  let signed = 0;
  const callWS = vi.fn(async (message: { path: string }) => {
    signed += 1;
    return { path: `${message.path}?authSig=${signed}` };
  });
  return { hass: { callWS } as unknown as HomeAssistant, callWS };
}

describe("getPhotoUrl", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-04T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("signs the photo path once for an hour", async () => {
    const { hass, callWS } = fakeHass();

    const url = await getPhotoUrl(hass, "aaaa", "thumb");

    expect(url).toBe("/media/local/wine_rack/aaaa_thumb.jpg?authSig=1");
    expect(callWS).toHaveBeenCalledWith({
      type: "auth/sign_path",
      path: "/media/local/wine_rack/aaaa_thumb.jpg",
      expires: 3600,
    });
  });

  it("reuses the signed url within the hour", async () => {
    const { hass, callWS } = fakeHass();
    const first = await getPhotoUrl(hass, "bbbb", "full");

    vi.advanceTimersByTime(54 * MINUTE);
    const second = await getPhotoUrl(hass, "bbbb", "full");

    expect(second).toBe(first);
    expect(callWS).toHaveBeenCalledTimes(1);
  });

  it("signs again within 5 minutes of expiry", async () => {
    const { hass, callWS } = fakeHass();
    const first = await getPhotoUrl(hass, "cccc", "full");

    vi.advanceTimersByTime(56 * MINUTE);
    const second = await getPhotoUrl(hass, "cccc", "full");

    expect(second).not.toBe(first);
    expect(callWS).toHaveBeenCalledTimes(2);
  });
});

describe("getPhotoSrc", () => {
  it("returns the same promise while the url is cached, so the img src stays put", () => {
    const { hass } = fakeHass();

    expect(getPhotoSrc(hass, "dddd", "thumb")).toBe(getPhotoSrc(hass, "dddd", "thumb"));
  });

  it("resolves to nothing when signing fails, and signs again on the next call", async () => {
    const { hass, callWS } = failingHass();

    await expect(getPhotoSrc(hass, "eeee", "thumb")).resolves.toBe(nothing);
    await expect(getPhotoSrc(hass, "eeee", "thumb")).resolves.toBe(nothing);

    expect(callWS).toHaveBeenCalledTimes(2);
  });
});
