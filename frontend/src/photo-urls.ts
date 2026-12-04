import type { HomeAssistant } from "custom-card-helpers";
import { html, nothing } from "lit";
import { until } from "lit/directives/until.js";

const SIGNED_URL_SECONDS = 3600;
const SIGN_AGAIN_BEFORE_EXPIRY_MS = 5 * 60 * 1000;

interface SignedPhoto {
  url: Promise<string>;
  src: Promise<string | typeof nothing>;
  expiresAt: number;
}

const signedUrls = new Map<string, SignedPhoto>();

function getSignedPhoto(hass: HomeAssistant, photoId: string, variant: "full" | "thumb"): SignedPhoto {
  const suffix = variant === "thumb" ? "_thumb" : "";
  const path = `/media/local/wine_rack/${photoId}${suffix}.jpg`;
  const cached = signedUrls.get(path);
  if (cached && Date.now() < cached.expiresAt - SIGN_AGAIN_BEFORE_EXPIRY_MS) {
    return cached;
  }
  const url = hass
    .callWS<{ path: string }>({ type: "auth/sign_path", path, expires: SIGNED_URL_SECONDS })
    .then((signed) => signed.path);
  const src = url.catch((): typeof nothing => {
    signedUrls.delete(path);
    return nothing;
  });
  const signed = { url, src, expiresAt: Date.now() + SIGNED_URL_SECONDS * 1000 };
  signedUrls.set(path, signed);
  return signed;
}

export function getPhotoUrl(hass: HomeAssistant, photoId: string, variant: "full" | "thumb"): Promise<string> {
  return getSignedPhoto(hass, photoId, variant).url;
}

export function getPhotoSrc(
  hass: HomeAssistant,
  photoId: string,
  variant: "full" | "thumb",
): Promise<string | typeof nothing> {
  return getSignedPhoto(hass, photoId, variant).src;
}

export function photoThumb(hass: HomeAssistant, photoId: string, alt = "") {
  return html`<img src=${until(getPhotoSrc(hass, photoId, "thumb"), nothing)} alt=${alt} />`;
}
