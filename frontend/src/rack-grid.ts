import type { HomeAssistant } from "custom-card-helpers";
import { LitElement, css, html, nothing } from "lit";
import { property } from "lit/decorators.js";

import type { Bottle, WineType } from "./api";
import { LEFT_COLUMNS, RIGHT_COLUMNS, ROWS, slotId } from "./layout";
import { photoThumb } from "./photo-urls";

export const TYPE_COLORS: Record<WineType, string> = {
  red: "--red-color",
  white: "--amber-color",
  rose: "--pink-color",
  sparkling: "--yellow-color",
  dessert: "--orange-color",
  other: "--grey-color",
};

const ROW_NUMBERS = Array.from({ length: ROWS }, (_, index) => index + 1);

export class WineRackGrid extends LitElement {
  hass!: HomeAssistant;

  @property({ attribute: false }) bottles: Record<string, Bottle> = {};

  private selectSlot(slot: string): void {
    this.dispatchEvent(new CustomEvent("slot-selected", { detail: { slot }, bubbles: true, composed: true }));
  }

  protected render() {
    return html`
      <div class="grid">
        ${ROW_NUMBERS.map(
          (row) => html`
            ${[...LEFT_COLUMNS].map((column) => this.renderSlot(slotId(column, row)))}
            <span class="block-gap"></span>
            ${[...RIGHT_COLUMNS].map((column) => this.renderSlot(slotId(column, row)))}
          `,
        )}
      </div>
    `;
  }

  private renderSlot(slot: string) {
    const bottle = this.bottles[slot];
    return html`
      <button
        class="slot ${bottle ? "occupied" : "empty"}"
        aria-label=${bottle ? `${slot}: ${bottle.name}` : `${slot}: empty`}
        @click=${() => this.selectSlot(slot)}
      >
        ${bottle ? this.renderBottle(bottle) : nothing}
      </button>
    `;
  }

  private renderBottle(bottle: Bottle) {
    return html`
      <span class="dot" style="background: var(${TYPE_COLORS[bottle.type ?? "other"]})"></span>
      ${bottle.photo_id ? photoThumb(this.hass, bottle.photo_id) : nothing}
    `;
  }

  static styles = css`
    .grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr) 10px repeat(5, 1fr);
      gap: 3px;
    }
    .slot {
      position: relative;
      aspect-ratio: 1;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      border-radius: 6px;
      border: 1px solid var(--divider-color);
      background: none;
      cursor: pointer;
    }
    .slot.occupied {
      border-color: transparent;
      background: var(--secondary-background-color);
    }
    img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .dot {
      width: 50%;
      height: 50%;
      border-radius: 50%;
    }
  `;
}
