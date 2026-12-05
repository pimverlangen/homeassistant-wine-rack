import type { HomeAssistant } from "custom-card-helpers";
import { LitElement, css, html, nothing } from "lit";
import { property, query, state } from "lit/decorators.js";

import type { Bottle, WineType } from "./api";
import { LEFT_COLUMNS, RIGHT_COLUMNS, ROWS, slotId } from "./layout";
import { photoThumb } from "./photo-urls";
import { SlotDrag } from "./slot-drag";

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
  @state() private liftedSlot?: string;
  @state() private overSlot?: string;
  @query(".floating") private floating?: HTMLElement;

  private readonly drag = new SlotDrag((slot) => this.liftBottle(slot));
  private activePointerId?: number;
  private pointerX = 0;
  private pointerY = 0;

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.cancelDrag();
  }

  private get targetSlot(): string | undefined {
    if (this.liftedSlot === undefined || this.overSlot === this.liftedSlot) {
      return undefined;
    }
    return this.overSlot;
  }

  private selectSlot(slot: string): void {
    this.dispatchEvent(new CustomEvent("slot-selected", { detail: { slot }, bubbles: true, composed: true }));
  }

  private announceMove(fromSlot: string, toSlot: string): void {
    this.dispatchEvent(
      new CustomEvent("bottle-moved", { detail: { fromSlot, toSlot }, bubbles: true, composed: true }),
    );
  }

  private liftBottle(slot: string): void {
    this.liftedSlot = slot;
    this.overSlot = slot;
    navigator.vibrate?.(30);
    window.addEventListener("keydown", this.cancelOnEscape);
  }

  private pressSlot(event: PointerEvent, slot: string): void {
    if (this.activePointerId !== undefined) {
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.activePointerId = event.pointerId;
    this.trackPointer(event);
    this.drag.press(slot, slot in this.bottles, event.pointerType, event.clientX, event.clientY);
  }

  private movePointer(event: PointerEvent): void {
    if (event.pointerId !== this.activePointerId) {
      return;
    }
    this.drag.move(event.clientX, event.clientY);
    if (this.liftedSlot) {
      this.trackPointer(event);
      this.overSlot = this.slotAt(event.clientX, event.clientY);
    }
  }

  private releasePointer(event: PointerEvent): void {
    if (event.pointerId !== this.activePointerId) {
      return;
    }
    const result = this.drag.release(this.slotAt(event.clientX, event.clientY));
    this.endDrag();
    if (result.kind === "tap") {
      this.selectSlot(result.slot);
    }
    if (result.kind === "move") {
      this.announceMove(result.fromSlot, result.toSlot);
    }
  }

  private cancelPointer(event: PointerEvent): void {
    if (event.pointerId === this.activePointerId) {
      this.cancelDrag();
    }
  }

  private cancelDrag = (): void => {
    this.drag.cancel();
    this.endDrag();
  };

  private cancelOnEscape = (event: KeyboardEvent): void => {
    if (event.key === "Escape") {
      this.cancelDrag();
    }
  };

  private endDrag(): void {
    this.activePointerId = undefined;
    this.liftedSlot = undefined;
    this.overSlot = undefined;
    window.removeEventListener("keydown", this.cancelOnEscape);
  }

  private trackPointer(event: PointerEvent): void {
    this.pointerX = event.clientX;
    this.pointerY = event.clientY;
    this.floating?.style.setProperty("left", `${this.pointerX}px`);
    this.floating?.style.setProperty("top", `${this.pointerY}px`);
  }

  private slotAt(x: number, y: number): string | undefined {
    const element = this.shadowRoot!.elementFromPoint(x, y);
    return element?.closest<HTMLElement>("[data-slot]")?.dataset.slot;
  }

  private preventScrollWhileLifted = {
    handleEvent: (event: TouchEvent) => {
      if (this.liftedSlot) {
        event.preventDefault();
      }
    },
    passive: false,
  };

  private preventContextMenuOnBottle(event: Event, bottle: Bottle | undefined): void {
    if (bottle) {
      event.preventDefault();
    }
  }

  private selectByKeyboard(event: MouseEvent, slot: string): void {
    // Pointer taps are selected in releasePointer, so the click a browser fires after a drag never opens the dialog.
    if (event.detail === 0) {
      this.selectSlot(slot);
    }
  }

  protected render() {
    return html`
      <div class="grid" @touchmove=${this.preventScrollWhileLifted}>
        ${ROW_NUMBERS.map(
          (row) => html`
            ${[...LEFT_COLUMNS].map((column) => this.renderSlot(slotId(column, row)))}
            <span class="block-gap"></span>
            ${[...RIGHT_COLUMNS].map((column) => this.renderSlot(slotId(column, row)))}
          `,
        )}
      </div>
      ${this.liftedSlot ? this.renderLifted(this.liftedSlot) : nothing}
    `;
  }

  private renderSlot(slot: string) {
    const bottle = this.bottles[slot];
    const lifted = slot === this.liftedSlot;
    const target = slot === this.targetSlot;
    return html`
      <button
        class="slot ${bottle ? "occupied" : "empty"} ${lifted ? "lifted" : ""} ${target ? "target" : ""}"
        data-slot=${slot}
        aria-label=${bottle ? `${slot}: ${bottle.name}` : `${slot}: empty`}
        @pointerdown=${(event: PointerEvent) => this.pressSlot(event, slot)}
        @pointermove=${this.movePointer}
        @pointerup=${this.releasePointer}
        @pointercancel=${this.cancelPointer}
        @contextmenu=${(event: Event) => this.preventContextMenuOnBottle(event, bottle)}
        @dragstart=${(event: DragEvent) => event.preventDefault()}
        @click=${(event: MouseEvent) => this.selectByKeyboard(event, slot)}
      >
        ${bottle ? this.renderBottle(bottle) : nothing}
      </button>
    `;
  }

  private renderLifted(slot: string) {
    const bottle = this.bottles[slot];
    return html`
      <div class="floating" style="left: ${this.pointerX}px; top: ${this.pointerY}px">
        <span class="thumb">${bottle ? this.renderBottle(bottle) : nothing}</span>
        ${this.targetSlot ? html`<span>→ ${this.targetSlot}</span>` : nothing}
      </div>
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
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }
    .slot.lifted {
      opacity: 0.4;
    }
    .slot.target {
      outline: 2px solid var(--primary-color);
      outline-offset: 1px;
    }
    .floating {
      position: fixed;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 8px 4px 4px;
      transform: translate(-50%, calc(-100% - 24px));
      pointer-events: none;
      color: var(--primary-text-color);
      font-weight: 500;
      background: var(--card-background-color);
      border-radius: 8px;
      box-shadow: 0 2px 8px rgb(0 0 0 / 40%);
    }
    .thumb {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      overflow: hidden;
      border-radius: 6px;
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
