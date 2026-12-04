import type { HomeAssistant } from "custom-card-helpers";
import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import type { Bottle, LabelFields, RackState } from "./api";
import { bottleTitle } from "./bottle-details";
import { photoThumb } from "./photo-urls";
import { buttonStyles, fieldStyles } from "./styles";

const SHOWN_MATCHES = 30;

export type PreviousBottle = LabelFields & Pick<Bottle, "photo_id">;

export function matchesSearch(bottle: Bottle, query: string): boolean {
  const search = query.trim().toLowerCase();
  return (
    bottle.name.toLowerCase().includes(search) ||
    (bottle.producer?.toLowerCase().includes(search) ?? false)
  );
}

export function filterPrevious(state: RackState, query: string): PreviousBottle[] {
  const dated = [
    ...Object.values(state.bottles).map((bottle) => ({ bottle, date: bottle.added_at })),
    ...state.history.map((entry) => ({ bottle: entry, date: entry.removed_at })),
  ].sort((first, second) => second.date.localeCompare(first.date));

  const seen = new Set<string>();
  const previous: PreviousBottle[] = [];
  for (const { bottle } of dated) {
    const key = [bottle.name.toLowerCase(), bottle.producer?.toLowerCase(), bottle.vintage].join("|");
    if (seen.has(key) || !matchesSearch(bottle, query)) {
      continue;
    }
    seen.add(key);
    const { name, producer, vintage, type, region, photo_id } = bottle;
    previous.push({ name, producer, vintage, type, region, photo_id });
  }
  return previous;
}

export class WineRackPreviousPicker extends LitElement {
  hass!: HomeAssistant;

  @property({ attribute: false }) rackState!: RackState;
  @state() private query = "";

  private select(wine: PreviousBottle): void {
    this.dispatchEvent(new CustomEvent("previous-selected", { detail: wine, bubbles: true, composed: true }));
  }

  protected render() {
    const wines = filterPrevious(this.rackState, this.query).slice(0, SHOWN_MATCHES);
    return html`
      <input
        type="search"
        placeholder="Search name or producer"
        .value=${this.query}
        @input=${(event: InputEvent) => (this.query = (event.target as HTMLInputElement).value)}
      />
      ${wines.length === 0 ? html`<p class="empty">No bottles found.</p>` : nothing}
      <ul>
        ${wines.map(
          (wine) => html`
            <li>
              <button @click=${() => this.select(wine)}>
                ${wine.photo_id ? photoThumb(this.hass, wine.photo_id) : html`<span class="thumb"></span>`}
                <span>${bottleTitle(wine)}</span>
                <span class="producer">${wine.producer ?? ""}</span>
              </button>
            </li>
          `,
        )}
      </ul>
    `;
  }

  static styles = [
    fieldStyles,
    buttonStyles,
    css`
      ul {
        list-style: none;
        margin: 8px 0 0;
        padding: 0;
        max-height: 50vh;
        overflow-y: auto;
      }
      button {
        display: grid;
        grid-template-columns: 40px 1fr;
        column-gap: 12px;
        align-items: center;
        width: 100%;
        min-height: 56px;
        padding: 6px 4px;
        text-align: left;
        border-bottom: 1px solid var(--divider-color);
      }
      img,
      .thumb {
        grid-row: span 2;
        width: 40px;
        height: 40px;
        object-fit: cover;
        border-radius: 6px;
        background: var(--secondary-background-color);
      }
      .producer,
      .empty {
        color: var(--secondary-text-color);
      }
    `,
  ];
}
