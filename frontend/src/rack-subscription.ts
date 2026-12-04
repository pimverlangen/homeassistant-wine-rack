import type { HomeAssistant } from "custom-card-helpers";

import { subscribeRack, type RackState, type WineRackError } from "./api";

const RETRY_MS = 5000;
const RACK_NOT_READY_CODES = ["not_loaded", "unknown_command"];

export class RackSubscription {
  private hass?: HomeAssistant;
  private running = false;
  private subscribing = false;
  private unsubscribe?: () => Promise<void>;
  private retryTimer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly onState: (state: RackState) => void,
    private readonly onNotLoaded: () => void,
  ) {}

  start(hass: HomeAssistant): void {
    this.hass = hass;
    if (this.running) {
      return;
    }
    this.running = true;
    hass.connection.addEventListener("ready", this.subscribeAfterReconnect);
    this.subscribe();
  }

  stop(): void {
    this.running = false;
    clearTimeout(this.retryTimer);
    this.hass?.connection.removeEventListener("ready", this.subscribeAfterReconnect);
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }

  private subscribeAfterReconnect = (): void => {
    this.unsubscribe = undefined;
    clearTimeout(this.retryTimer);
    this.subscribe();
  };

  private async subscribe(): Promise<void> {
    if (!this.running || !this.hass || this.subscribing || this.unsubscribe) {
      return;
    }
    this.subscribing = true;
    try {
      const unsubscribe = await subscribeRack(this.hass, this.onState);
      if (this.running) {
        this.unsubscribe = unsubscribe;
      } else {
        unsubscribe();
      }
    } catch (err) {
      if (!RACK_NOT_READY_CODES.includes((err as WineRackError).code)) {
        throw err;
      }
      if (this.running) {
        this.onNotLoaded();
        this.retryTimer = setTimeout(() => this.subscribe(), RETRY_MS);
      }
    } finally {
      this.subscribing = false;
    }
  }
}
