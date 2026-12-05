import type { HomeAssistant } from "custom-card-helpers";
import { css, html, nothing } from "lit";

import { WINE_TYPE_LABELS, type Bottle } from "./api";
import { photoThumb } from "./photo-urls";

const MAX_RATING = 5;

export function formatDate(hass: HomeAssistant, isoDate: string, withYear = true): string {
  return new Intl.DateTimeFormat(hass.language, {
    day: "numeric",
    month: "short",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(new Date(isoDate));
}

export function bottleTitle(bottle: Pick<Bottle, "name" | "vintage">): string {
  return bottle.vintage ? `${bottle.name} ${bottle.vintage}` : bottle.name;
}

export function stars(rating: number) {
  const text = "★".repeat(rating) + "☆".repeat(MAX_RATING - rating);
  return html`<span aria-label="${rating} of ${MAX_RATING}">${text}</span>`;
}

function ratingInput(rating: number | null, onPick: (rating: number | null) => void) {
  return html`
    <div class="rating" role="group" aria-label="Rating">
      ${Array.from({ length: MAX_RATING }, (_, index) => index + 1).map(
        (value) => html`
          <button
            type="button"
            aria-label="${value} of ${MAX_RATING}"
            aria-pressed=${rating === value}
            @click=${() => onPick(rating === value ? null : value)}
          >
            ${rating !== null && value <= rating ? "★" : "☆"}
          </button>
        `,
      )}
    </div>
  `;
}

export function tastingFields(
  rating: number | null,
  tastingNote: string,
  onRating: (rating: number | null) => void,
  onTastingNote: (tastingNote: string) => void,
) {
  return html`
    <div class="tasting">
      <span>Rating</span>
      ${ratingInput(rating, onRating)}
    </div>
    <label class="tasting">
      Tasting note
      <textarea
        .value=${tastingNote}
        @input=${(event: InputEvent) => onTastingNote((event.target as HTMLTextAreaElement).value)}
      ></textarea>
    </label>
  `;
}

export function bottleMeta(bottle: Bottle): string {
  return [bottle.producer, bottle.type && WINE_TYPE_LABELS[bottle.type], bottle.region].filter(Boolean).join(" · ");
}

export function bottleDetails(hass: HomeAssistant, bottle: Bottle) {
  const meta = bottleMeta(bottle);
  return html`
    ${bottle.photo_id ? photoThumb(hass, bottle.photo_id, "Label photo") : nothing}
    <h3>${bottleTitle(bottle)}</h3>
    ${meta ? html`<p>${meta}</p>` : nothing}
    <p>Added ${formatDate(hass, bottle.added_at)}</p>
    ${bottle.notes ? html`<p>Notes: ${bottle.notes}</p>` : nothing}
  `;
}

export const detailsStyles = css`
  .details h3 {
    margin: 12px 0 4px;
  }
  .details p {
    margin: 4px 0;
  }
  .details img {
    display: block;
    width: 128px;
    height: 128px;
    margin: 12px 0;
    object-fit: cover;
    border-radius: 8px;
    background: var(--secondary-background-color);
  }
`;

export const tastingStyles = css`
  .tasting {
    display: grid;
    gap: 4px;
    margin-top: 12px;
    color: var(--secondary-text-color);
  }
  .tasting textarea {
    min-height: 72px;
    padding: 8px 12px;
  }
  .rating {
    display: flex;
  }
  .rating button {
    min-width: 44px;
    font-size: 24px;
    color: var(--primary-color);
  }
`;
