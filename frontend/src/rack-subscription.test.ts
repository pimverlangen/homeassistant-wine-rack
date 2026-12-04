import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { HomeAssistant } from "custom-card-helpers";

import type { RackState } from "./api";
import { RackSubscription } from "./rack-subscription";

const RACK: RackState = { bottles: {}, history: [] };

function fakeConnection() {
  const listeners = new Map<string, () => void>();
  const unsubscribe = vi.fn(async () => {});
  const replies: Array<() => Promise<() => Promise<void>>> = [];
  const subscribeMessage = vi.fn(
    (callback: (state: RackState) => void, _message: unknown, _options: unknown) => {
      const reply = replies.shift();
      if (reply) {
        return reply();
      }
      callback(RACK);
      return Promise.resolve(unsubscribe);
    },
  );
  const connection = {
    subscribeMessage,
    addEventListener: (event: string, listener: () => void) => listeners.set(event, listener),
    removeEventListener: (event: string) => listeners.delete(event),
  };
  return {
    hass: { connection } as unknown as HomeAssistant,
    subscribeMessage,
    unsubscribe,
    listeners,
    replyError: (code: string) => replies.push(() => Promise.reject({ code, message: "" })),
    replyLater: () => {
      let resolve: (unsubscribe: () => Promise<void>) => void = () => {};
      replies.push(() => new Promise((done) => (resolve = done)));
      return () => resolve(unsubscribe);
    },
  };
}

describe("RackSubscription", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("subscribes once however often hass changes", async () => {
    const fake = fakeConnection();
    const onState = vi.fn();
    const subscription = new RackSubscription(onState, vi.fn());

    subscription.start(fake.hass);
    subscription.start(fake.hass);
    await vi.runAllTimersAsync();
    subscription.start(fake.hass);

    expect(fake.subscribeMessage).toHaveBeenCalledTimes(1);
    expect(fake.subscribeMessage.mock.calls[0][2]).toEqual({ resubscribe: false });
    expect(onState).toHaveBeenCalledWith(RACK);
  });

  it("retries every 5 seconds while the rack is not set up", async () => {
    const fake = fakeConnection();
    const onNotLoaded = vi.fn();
    const subscription = new RackSubscription(vi.fn(), onNotLoaded);
    fake.replyError("not_loaded");

    subscription.start(fake.hass);
    await vi.advanceTimersByTimeAsync(0);
    subscription.start(fake.hass);
    await vi.advanceTimersByTimeAsync(4999);

    expect(onNotLoaded).toHaveBeenCalledTimes(1);
    expect(fake.subscribeMessage).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);

    expect(fake.subscribeMessage).toHaveBeenCalledTimes(2);
  });

  it("retries while Home Assistant has not registered the commands yet", async () => {
    const fake = fakeConnection();
    const subscription = new RackSubscription(vi.fn(), vi.fn());
    fake.replyError("unknown_command");

    subscription.start(fake.hass);
    await vi.advanceTimersByTimeAsync(5000);

    expect(fake.subscribeMessage).toHaveBeenCalledTimes(2);
  });

  it("unsubscribes a subscription that completes after stop", async () => {
    const fake = fakeConnection();
    const subscription = new RackSubscription(vi.fn(), vi.fn());
    const answer = fake.replyLater();

    subscription.start(fake.hass);
    subscription.stop();
    answer();
    await vi.runAllTimersAsync();

    expect(fake.unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("does not retry after stop", async () => {
    const fake = fakeConnection();
    const subscription = new RackSubscription(vi.fn(), vi.fn());
    fake.replyError("not_loaded");

    subscription.start(fake.hass);
    await vi.advanceTimersByTimeAsync(0);
    subscription.stop();
    await vi.advanceTimersByTimeAsync(10000);

    expect(fake.subscribeMessage).toHaveBeenCalledTimes(1);
  });

  it("subscribes again after the connection reconnects", async () => {
    const fake = fakeConnection();
    const subscription = new RackSubscription(vi.fn(), vi.fn());
    subscription.start(fake.hass);
    await vi.runAllTimersAsync();

    fake.listeners.get("ready")?.();
    await vi.runAllTimersAsync();

    expect(fake.subscribeMessage).toHaveBeenCalledTimes(2);
    expect(fake.unsubscribe).not.toHaveBeenCalled();
  });

  it("unsubscribes and stops listening for reconnects on stop", async () => {
    const fake = fakeConnection();
    const subscription = new RackSubscription(vi.fn(), vi.fn());
    subscription.start(fake.hass);
    await vi.runAllTimersAsync();

    subscription.stop();

    expect(fake.unsubscribe).toHaveBeenCalledTimes(1);
    expect(fake.listeners.has("ready")).toBe(false);
  });
});
