import { LitElement, css, html } from "lit";

import type { HomeAssistant, RackState } from "./api";
import { WineRackGrid } from "./rack-grid";
import { RackSubscription } from "./rack-subscription";

type Tab = "rack" | "history";

export class WineRackCard extends LitElement {
  static properties = {
    rackState: { state: true },
    tab: { state: true },
    notLoaded: { state: true },
  };

  rackState?: RackState;
  tab: Tab = "rack";
  notLoaded = false;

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
  }

  protected render() {
    return html`
      <div class="card">
        <div class="tabs" role="tablist">
          ${this.renderTab("rack", "Rack")} ${this.renderTab("history", "History")}
        </div>
        ${this.tab === "rack" ? this.renderRack() : html`<p class="message">No removed bottles yet.</p>`}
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

  private renderRack() {
    if (this.notLoaded) {
      return html`<p class="message">The wine rack is not set up yet.</p>`;
    }
    if (!this.rackState) {
      return html`<p class="message">Loading…</p>`;
    }
    return html`<wine-rack-grid .hass=${this.hass} .bottles=${this.rackState.bottles}></wine-rack-grid>`;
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
  `;
}

// Home Assistant's frontend swaps in a scoped custom element registry while it boots, and
// this module can run first; elements defined in the replaced registry stay unknown to Lovelace.
customElements.whenDefined("home-assistant").then(() => {
  customElements.define("wine-rack-grid", WineRackGrid);
  customElements.define("wine-rack-card", WineRackCard);
});

const customCards = ((window as unknown as { customCards?: unknown[] }).customCards ??= []);
customCards.push({
  type: "wine-rack-card",
  name: "Wine rack",
  description: "The wine rack as a grid, with label photos and a history of removed bottles.",
});
