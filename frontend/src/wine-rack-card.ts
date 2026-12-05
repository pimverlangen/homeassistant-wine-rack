import type { HomeAssistant } from "custom-card-helpers";
import { LitElement, css, html, nothing } from "lit";
import { state } from "lit/decorators.js";

import { moveBottle, type Bottle, type RackState, type WineRackError } from "./api";
import { bottleTitle } from "./bottle-details";
import { WineRackBottleForm } from "./bottle-form";
import { WineRackHistory, WineRackHistoryDialog } from "./history-view";
import { WineRackPreviousPicker } from "./previous-picker";
import { WineRackGrid } from "./rack-grid";
import { WineRackList } from "./rack-list";
import { RackSubscription } from "./rack-subscription";
import { BOTTLE_CHANGED_MESSAGE, SLOT_TAKEN_MESSAGE, WineRackSlotDialog } from "./slot-dialog";

const CARD_VERSION = new URL(import.meta.url).searchParams.get("v") ?? "unknown";

console.info(
  `%c  WINE-RACK-CARD \n%c  Version ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray",
);

type Tab = "rack" | "list" | "history";

const NOTICE_MS = 5000;

interface Notice {
  text: string;
  tone: "info" | "error";
  undo?: () => void;
}

function moveErrorMessage(error: WineRackError): string {
  if (error.code === "slot_taken") {
    return SLOT_TAKEN_MESSAGE;
  }
  if (error.code === "bottle_changed") {
    return BOTTLE_CHANGED_MESSAGE;
  }
  return error.message;
}

export class WineRackCard extends LitElement {
  @state() private rackState?: RackState;
  @state() private tab: Tab = "rack";
  @state() private notLoaded = false;
  @state() private dialogSlot?: string;
  @state() private dialogBottle: Bottle | null = null;
  @state() private notice?: Notice;

  private noticeTimer?: ReturnType<typeof setTimeout>;
  private currentHass?: HomeAssistant;
  private readonly subscription = new RackSubscription(
    (state) => {
      this.rackState = state;
      this.notLoaded = false;
    },
    () => {
      this.notLoaded = true;
    },
  );

  set hass(hass: HomeAssistant) {
    this.currentHass = hass;
    if (this.isConnected) {
      this.subscription.start(hass);
    }
  }

  get hass(): HomeAssistant {
    return this.currentHass!;
  }

  static getStubConfig(): Record<string, never> {
    return {};
  }

  setConfig(): void {}

  getCardSize(): number {
    return 12;
  }

  getGridOptions(): { columns: string; rows: string } {
    return { columns: "full", rows: "auto" };
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.currentHass) {
      this.subscription.start(this.currentHass);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.subscription.stop();
    clearTimeout(this.noticeTimer);
  }

  protected render() {
    return html`
      <div class="card">
        <div class="tabs" role="tablist">
          ${this.renderTab("rack", "Rack")} ${this.renderTab("list", "List")} ${this.renderTab("history", "History")}
        </div>
        ${this.renderBody()}
      </div>
    `;
  }

  private renderTab(tab: Tab, label: string) {
    return html`
      <button role="tab" aria-selected=${this.tab === tab} @click=${() => (this.tab = tab)}>
        ${label}
      </button>
    `;
  }

  private renderBody() {
    if (this.notLoaded) {
      return html`<p class="message">The wine rack is not set up yet.</p>`;
    }
    if (!this.rackState) {
      return html`<p class="message">Loading…</p>`;
    }
    if (this.tab === "history") {
      return html`<wine-rack-history .hass=${this.hass} .history=${this.rackState.history}></wine-rack-history>`;
    }
    return html`
      ${this.tab === "list" ? this.renderList(this.rackState) : this.renderRack(this.rackState)}
      ${this.notice ? this.renderNotice(this.notice) : ""}
      ${this.renderSlotDialog(this.rackState)}
    `;
  }

  private renderRack(rackState: RackState) {
    return html`
      <wine-rack-grid
        .hass=${this.hass}
        .bottles=${rackState.bottles}
        @slot-selected=${this.onSlotSelected}
        @bottle-moved=${(event: CustomEvent<{ fromSlot: string; toSlot: string }>) =>
          this.moveSlot(event.detail.fromSlot, event.detail.toSlot)}
      ></wine-rack-grid>
    `;
  }

  private renderList(rackState: RackState) {
    return html`
      <wine-rack-list
        .hass=${this.hass}
        .bottles=${rackState.bottles}
        @slot-selected=${this.onSlotSelected}
      ></wine-rack-list>
    `;
  }

  private renderNotice(notice: Notice) {
    return html`
      <p class="notice ${notice.tone}" role="status">
        ${notice.text}
        ${notice.undo ? html`<button class="undo" @click=${this.undo}>Undo</button>` : nothing}
      </p>
    `;
  }

  private renderSlotDialog(rackState: RackState) {
    if (!this.dialogSlot) {
      return "";
    }
    return html`
      <wine-rack-slot-dialog
        .hass=${this.hass}
        .slot=${this.dialogSlot}
        .bottle=${this.dialogBottle}
        .rackState=${rackState}
        @dialog-closed=${(event: CustomEvent<{ message: string }>) => this.closeSlot(event.detail.message)}
      ></wine-rack-slot-dialog>
    `;
  }

  private onSlotSelected(event: CustomEvent<{ slot: string }>): void {
    this.openSlot(event.detail.slot);
  }

  private openSlot(slot: string): void {
    this.dialogSlot = slot;
    this.dialogBottle = this.rackState?.bottles[slot] ?? null;
  }

  private closeSlot(message: string): void {
    this.dialogSlot = undefined;
    if (message) {
      this.showNotice({ text: message, tone: "error" });
    } else {
      this.clearNotice();
    }
  }

  private async moveSlot(fromSlot: string, toSlot: string): Promise<void> {
    const bottle = this.rackState?.bottles[fromSlot];
    if (!bottle) {
      return;
    }
    const target = this.rackState?.bottles[toSlot] ?? null;
    try {
      await moveBottle(this.hass, fromSlot, toSlot, bottle.id, target?.id ?? null);
    } catch (err) {
      this.showNotice({ text: moveErrorMessage(err as WineRackError), tone: "error" });
      return;
    }
    const text = target ? `Swapped ${fromSlot} and ${toSlot}` : `Moved ${bottleTitle(bottle)} to ${toSlot}`;
    this.showNotice({ text, tone: "info", undo: () => this.moveSlot(toSlot, fromSlot) });
  }

  private undo(): void {
    const undoMove = this.notice?.undo;
    this.clearNotice();
    undoMove?.();
  }

  private showNotice(notice: Notice): void {
    clearTimeout(this.noticeTimer);
    this.notice = notice;
    this.noticeTimer = setTimeout(() => (this.notice = undefined), NOTICE_MS);
  }

  private clearNotice(): void {
    clearTimeout(this.noticeTimer);
    this.notice = undefined;
  }

  static styles = css`
    .card {
      padding: 8px;
      background: var(--ha-card-background, var(--card-background-color));
      border-radius: var(--ha-card-border-radius, 12px);
      box-shadow: var(--ha-card-box-shadow, none);
      color: var(--primary-text-color);
    }
    .tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 8px;
    }
    [role="tab"] {
      flex: 1;
      min-height: 44px;
      border: none;
      border-bottom: 2px solid transparent;
      background: none;
      color: var(--secondary-text-color);
      font: inherit;
      cursor: pointer;
    }
    [role="tab"][aria-selected="true"] {
      border-bottom-color: var(--primary-color);
      color: var(--primary-text-color);
    }
    .message {
      color: var(--secondary-text-color);
      text-align: center;
    }
    .notice {
      position: sticky;
      bottom: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin: 8px 0 0;
      padding: 4px 0;
      text-align: center;
      background: var(--ha-card-background, var(--card-background-color));
    }
    .notice.info {
      color: var(--primary-text-color);
    }
    .notice.error {
      color: var(--error-color);
    }
    .undo {
      min-height: 44px;
      padding: 0 12px;
      border: none;
      background: none;
      color: var(--primary-color);
      font: inherit;
      font-weight: 500;
      cursor: pointer;
    }
  `;
}

// Home Assistant's frontend swaps in a scoped custom element registry while it boots, and
// this module can run first; elements defined in the replaced registry stay unknown to Lovelace.
customElements.whenDefined("home-assistant").then(() => {
  customElements.define("wine-rack-grid", WineRackGrid);
  customElements.define("wine-rack-list", WineRackList);
  customElements.define("wine-rack-bottle-form", WineRackBottleForm);
  customElements.define("wine-rack-previous-picker", WineRackPreviousPicker);
  customElements.define("wine-rack-slot-dialog", WineRackSlotDialog);
  customElements.define("wine-rack-history", WineRackHistory);
  customElements.define("wine-rack-history-dialog", WineRackHistoryDialog);
  customElements.define("wine-rack-card", WineRackCard);
});

const customCards = ((window as unknown as { customCards?: unknown[] }).customCards ??= []);
customCards.push({
  type: "wine-rack-card",
  name: "Wine rack",
  description: "The wine rack as a grid, with label photos and a history of removed bottles.",
});
