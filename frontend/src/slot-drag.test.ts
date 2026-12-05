import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HOLD_MS, MOUSE_DRAG_PX, SlotDrag, TOUCH_SLOP_PX } from "./slot-drag";

describe("SlotDrag", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("treats a mouse press and release without moving as a tap", () => {
    const onLift = vi.fn();
    const drag = new SlotDrag(onLift);

    drag.press("C4", true, "mouse", 100, 100);

    expect(drag.release("C4")).toEqual({ kind: "tap", slot: "C4" });
    expect(onLift).not.toHaveBeenCalled();
  });

  it("lifts a bottle as soon as the mouse moves 5 px and moves it where it is released", () => {
    const onLift = vi.fn();
    const drag = new SlotDrag(onLift);

    drag.press("C4", true, "mouse", 100, 100);
    drag.move(100 + MOUSE_DRAG_PX - 1, 100);
    expect(onLift).not.toHaveBeenCalled();
    drag.move(100 + MOUSE_DRAG_PX, 100);

    expect(onLift).toHaveBeenCalledTimes(1);
    expect(onLift).toHaveBeenCalledWith("C4");
    expect(drag.release("F2")).toEqual({ kind: "move", fromSlot: "C4", toSlot: "F2" });
  });

  it("lifts a bottle held by touch for 500 ms", () => {
    const onLift = vi.fn();
    const drag = new SlotDrag(onLift);

    drag.press("C4", true, "touch", 100, 100);
    vi.advanceTimersByTime(HOLD_MS - 1);
    expect(onLift).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);

    expect(onLift).toHaveBeenCalledTimes(1);
    expect(onLift).toHaveBeenCalledWith("C4");
    expect(drag.release("F2")).toEqual({ kind: "move", fromSlot: "C4", toSlot: "F2" });
  });

  it("treats a touch released before 500 ms as a tap", () => {
    const onLift = vi.fn();
    const drag = new SlotDrag(onLift);

    drag.press("C4", true, "touch", 100, 100);
    vi.advanceTimersByTime(HOLD_MS - 1);

    expect(drag.release("C4")).toEqual({ kind: "tap", slot: "C4" });
    vi.advanceTimersByTime(HOLD_MS);
    expect(onLift).not.toHaveBeenCalled();
  });

  it("treats a touch that moves more than 10 px before 500 ms as a scroll", () => {
    const onLift = vi.fn();
    const drag = new SlotDrag(onLift);

    drag.press("C4", true, "touch", 100, 100);
    drag.move(100, 100 + TOUCH_SLOP_PX);
    drag.move(100, 100 + TOUCH_SLOP_PX + 1);
    vi.advanceTimersByTime(HOLD_MS);

    expect(onLift).not.toHaveBeenCalled();
    expect(drag.release("C4")).toEqual({ kind: "none" });
  });

  it("gives nothing for a release over the same slot or over no slot", () => {
    const drag = new SlotDrag(vi.fn());

    drag.press("C4", true, "touch", 100, 100);
    vi.advanceTimersByTime(HOLD_MS);
    expect(drag.release("C4")).toEqual({ kind: "none" });

    drag.press("C4", true, "mouse", 100, 100);
    drag.move(120, 100);
    expect(drag.release(undefined)).toEqual({ kind: "none" });
  });

  it("gives nothing after cancel", () => {
    const onLift = vi.fn();
    const drag = new SlotDrag(onLift);

    drag.press("C4", true, "mouse", 100, 100);
    drag.move(120, 100);
    drag.cancel();
    expect(drag.release("F2")).toEqual({ kind: "none" });

    drag.press("C4", true, "touch", 100, 100);
    drag.cancel();
    vi.advanceTimersByTime(HOLD_MS);
    expect(onLift).toHaveBeenCalledTimes(1);
    expect(drag.release("F2")).toEqual({ kind: "none" });
  });

  it("never lifts an empty slot", () => {
    const onLift = vi.fn();
    const drag = new SlotDrag(onLift);

    drag.press("F2", false, "touch", 100, 100);
    vi.advanceTimersByTime(HOLD_MS);
    expect(drag.release("F2")).toEqual({ kind: "tap", slot: "F2" });

    drag.press("F2", false, "mouse", 100, 100);
    drag.move(120, 100);
    expect(drag.release("G2")).toEqual({ kind: "none" });
    expect(onLift).not.toHaveBeenCalled();
  });
});
