import type { HomeAssistant } from "custom-card-helpers";
import { html, nothing } from "lit";
import { until } from "lit/directives/until.js";

const SIGNED_URL_SECONDS = 3600;
const SIGN_AGAIN_BEFORE_EXPIRY_MS = 5 * 60 * 1000;

const signedUrls = new Map<string, { url: Promise<string>; expiresAt: number }>();

export function getPhotoUrl(
  hass: HomeAssistant,
  photoId: string,
  variant: "full" | "thumb",
): Promise<string> {
  const suffix = variant === "thumb" ? "_thumb" : "";
  const path = `/media/local/wine_rack/${photoId}${suffix}.jpg`;
  const cached = signedUrls.get(path);
  if (cached && Date.now() < cached.expiresAt - SIGN_AGAIN_BEFORE_EXPIRY_MS) {
    return cached.url;
  }
  const url = hass
    .callWS<{ path: string }>({ type: "auth/sign_path", path, expires: SIGNED_URL_SECONDS })
    .then((signed) => signed.path);
  signedUrls.set(path, { url, expiresAt: Date.now() + SIGNED_URL_SECONDS * 1000 });
  url.catch(() => signedUrls.delete(path));
  return url;
}

export function photoThumb(hass: HomeAssistant, photoId: string, alt = "") {
  return html`<img src=${until(getPhotoUrl(hass, photoId, "thumb"), nothing)} alt=${alt} />`;
}
