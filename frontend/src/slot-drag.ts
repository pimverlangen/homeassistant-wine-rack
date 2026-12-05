export const HOLD_MS = 500;
export const MOUSE_DRAG_PX = 5;
export const TOUCH_SLOP_PX = 10;

export type SlotDragResult =
  | { kind: "tap"; slot: string }
  | { kind: "move"; fromSlot: string; toSlot: string }
  | { kind: "none" };

interface Press {
  slot: string;
  occupied: boolean;
  pointerType: string;
  x: number;
  y: number;
  phase: "pressed" | "lifted" | "movedAway";
}

export class SlotDrag {
  private pressed?: Press;
  private holdTimer?: ReturnType<typeof setTimeout>;

  constructor(private readonly onLift: (slot: string) => void) {}

  press(slot: string, occupied: boolean, pointerType: string, x: number, y: number): void {
    this.cancel();
    const press: Press = { slot, occupied, pointerType, x, y, phase: "pressed" };
    this.pressed = press;
    if (occupied && pointerType !== "mouse") {
      this.holdTimer = setTimeout(() => this.lift(press), HOLD_MS);
    }
  }

  move(x: number, y: number): void {
    const press = this.pressed;
    if (!press || press.phase !== "pressed") {
      return;
    }
    const distance = Math.hypot(x - press.x, y - press.y);
    if (press.pointerType === "mouse") {
      this.moveMouse(press, distance);
    } else {
      this.moveTouch(press, distance);
    }
  }

  release(overSlot: string | undefined): SlotDragResult {
    const press = this.pressed;
    this.cancel();
    if (!press || press.phase === "movedAway") {
      return { kind: "none" };
    }
    if (press.phase === "pressed") {
      return { kind: "tap", slot: press.slot };
    }
    if (overSlot === undefined || overSlot === press.slot) {
      return { kind: "none" };
    }
    return { kind: "move", fromSlot: press.slot, toSlot: overSlot };
  }

  cancel(): void {
    clearTimeout(this.holdTimer);
    this.pressed = undefined;
  }

  private moveMouse(press: Press, distance: number): void {
    if (distance < MOUSE_DRAG_PX) {
      return;
    }
    if (press.occupied) {
      this.lift(press);
    } else {
      press.phase = "movedAway";
    }
  }

  private moveTouch(press: Press, distance: number): void {
    if (distance > TOUCH_SLOP_PX) {
      clearTimeout(this.holdTimer);
      press.phase = "movedAway";
    }
  }

  private lift(press: Press): void {
    press.phase = "lifted";
    this.onLift(press.slot);
  }
}
