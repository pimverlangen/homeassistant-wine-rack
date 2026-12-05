import type { HomeAssistant } from "custom-card-helpers";
import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { WINE_TYPE_LABELS, type Bottle, type WineType } from "./api";
import { bottleMeta, bottleTitle, formatDate } from "./bottle-details";
import { SLOT_IDS } from "./layout";
import { photoThumb } from "./photo-urls";
import { matchesSearch } from "./previous-picker";
import { TYPE_COLORS } from "./rack-grid";
import { buttonStyles, fieldStyles, listStyles } from "./styles";

export type ListSort = "name" | "vintage" | "added" | "slot";
export type ListedBottle = Bottle & { slot: string };

const SORT_LABELS: Record<ListSort, string> = {
  name: "Sort by name",
  vintage: "Sort by vintage",
  added: "Sort by date added",
  slot: "Sort by slot",
};

function listedType(bottle: Bottle): WineType {
  return bottle.type ?? "other";
}

function compareSlots(first: ListedBottle, second: ListedBottle): number {
  return SLOT_IDS.indexOf(first.slot) - SLOT_IDS.indexOf(second.slot);
}

function compareNames(first: ListedBottle, second: ListedBottle): number {
  return first.name.localeCompare(second.name) || compareSlots(first, second);
}

function compareVintages(first: ListedBottle, second: ListedBottle): number {
  if (first.vintage === second.vintage) {
    return 0;
  }
  if (first.vintage === null) {
    return 1;
  }
  if (second.vintage === null) {
    return -1;
  }
  return first.vintage - second.vintage;
}

function compareNewestAdded(first: ListedBottle, second: ListedBottle): number {
  return second.added_at.localeCompare(first.added_at);
}

const SORT_ORDERS: Record<ListSort, (first: ListedBottle, second: ListedBottle) => number> = {
  name: compareNames,
  vintage: (first, second) => compareVintages(first, second) || compareNames(first, second),
  added: (first, second) => compareNewestAdded(first, second) || compareNames(first, second),
  slot: compareSlots,
};

export function listBottles(
  bottles: Record<string, Bottle>,
  query: string,
  type: WineType | null,
  sort: ListSort,
): ListedBottle[] {
  return Object.entries(bottles)
    .map(([slot, bottle]) => ({ ...bottle, slot }))
    .filter((bottle) => matchesSearch(bottle, query) && (type === null || listedType(bottle) === type))
    .sort(SORT_ORDERS[sort]);
}

export function countTypes(bottles: Record<string, Bottle>): [WineType, number][] {
  const counts: [WineType, number][] = [];
  for (const type of Object.keys(WINE_TYPE_LABELS) as WineType[]) {
    const count = Object.values(bottles).filter((bottle) => listedType(bottle) === type).length;
    if (count > 0) {
      counts.push([type, count]);
    }
  }
  return counts;
}

export class WineRackList extends LitElement {
  hass!: HomeAssistant;

  @property({ attribute: false }) bottles: Record<string, Bottle> = {};
  @state() private query = "";
  @state() private type: WineType | null = null;
  @state() private sort: ListSort = "name";

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has("bottles") && this.type !== null && !this.hasBottlesOfType(this.type)) {
      this.type = null;
    }
  }

  private hasBottlesOfType(type: WineType): boolean {
    return Object.values(this.bottles).some((bottle) => listedType(bottle) === type);
  }

  private selectSlot(slot: string): void {
    this.dispatchEvent(new CustomEvent("slot-selected", { detail: { slot }, bubbles: true, composed: true }));
  }

  private toggleType(type: WineType): void {
    this.type = this.type === type ? null : type;
  }

  protected render() {
    if (!Object.keys(this.bottles).length) {
      return html`<p class="message">The rack is empty.</p>`;
    }
    const matches = listBottles(this.bottles, this.query, this.type, this.sort);
    return html`
      <div class="controls">
        <input
          type="search"
          placeholder="Search name or producer"
          aria-label="Search the rack"
          .value=${this.query}
          @input=${(event: InputEvent) => (this.query = (event.target as HTMLInputElement).value)}
        />
        <select
          aria-label="Sort"
          @change=${(event: Event) => (this.sort = (event.target as HTMLSelectElement).value as ListSort)}
        >
          ${Object.entries(SORT_LABELS).map(
            ([sort, label]) => html`<option value=${sort} ?selected=${this.sort === sort}>${label}</option>`,
          )}
        </select>
      </div>
      <div class="chips" role="group" aria-label="Filter by type">
        ${countTypes(this.bottles).map(([type, count]) => this.renderChip(type, count))}
      </div>
      <ul>
        ${matches.map((bottle) => this.renderBottle(bottle))}
      </ul>
      ${matches.length ? nothing : html`<p class="message">No bottles match.</p>`}
    `;
  }

  private renderChip(type: WineType, count: number) {
    return html`
      <button class="chip" aria-pressed=${this.type === type} @click=${() => this.toggleType(type)}>
        <span class="dot" style="background: var(${TYPE_COLORS[type]})"></span>
        ${WINE_TYPE_LABELS[type]} ${count}
      </button>
    `;
  }

  private renderBottle(bottle: ListedBottle) {
    const meta = bottleMeta(bottle);
    return html`
      <li>
        <button @click=${() => this.selectSlot(bottle.slot)}>
          ${bottle.photo_id ? photoThumb(this.hass, bottle.photo_id) : html`<span class="thumb"></span>`}
          <span class="text">
            <span class="title">
              <span>${bottleTitle(bottle)}</span>
              <strong>${bottle.slot}</strong>
            </span>
            ${meta ? html`<span class="meta">${meta}</span>` : nothing}
            <span class="meta">added ${formatDate(this.hass, bottle.added_at, false)}</span>
          </span>
        </button>
      </li>
    `;
  }

  static styles = [
    fieldStyles,
    buttonStyles,
    listStyles,
    css`
      .controls {
        display: flex;
        gap: 8px;
      }
      .controls select {
        width: auto;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 8px;
      }
      .chip {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 0 12px;
        border: 1px solid var(--divider-color);
        border-radius: 22px;
      }
      .chip[aria-pressed="true"] {
        border-color: var(--primary-color);
        background: var(--secondary-background-color);
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
      }
      .meta {
        color: var(--secondary-text-color);
      }
    `,
  ];
}
