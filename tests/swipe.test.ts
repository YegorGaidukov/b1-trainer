import { describe, expect, it } from "vitest";
import { direction, goesBack, speedOf } from "../src/lib/swipe";

describe("swiping back", () => {
  it("waits until the direction is clear", () => { expect(direction(6, 3)).toBe("wait"); expect(direction(14, 12)).toBe("wait"); });
  it("takes a clear movement to the right", () => expect(direction(16, 4)).toBe("back"));
  it("takes a clear movement to the left as going on", () => { expect(direction(-16, 4)).toBe("next"); expect(direction(-14, 12)).toBe("wait"); });
  it("leaves scrolling alone", () => { expect(direction(4, 14)).toBe("other"); expect(direction(12, -13)).toBe("other"); expect(direction(-12, 13)).toBe("other"); });
  it("goes back after a flick or past the middle", () => { expect(goesBack(60, 390, 0.8)).toBe(true); expect(goesBack(220, 390, 0)).toBe(true); });
  it("stays after a short slow drag or a flick back", () => { expect(goesBack(120, 390, 0.1)).toBe(false); expect(goesBack(300, 390, -0.6)).toBe(false); });
  it("measures only the end of the movement", () => {
    expect(speedOf([{ x: 0, t: 0 }, { x: 200, t: 100 }, { x: 200, t: 400 }, { x: 201, t: 450 }], 460)).toBeLessThan(0.1);
    expect(speedOf([{ x: 0, t: 0 }, { x: 50, t: 50 }], 60)).toBe(1);
    expect(speedOf([], 0)).toBe(0);
  });
});
