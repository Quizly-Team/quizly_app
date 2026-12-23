import { describe, expect, it } from "vitest";

import { releaseStop, sheetStops } from "./sheetStops";

const PORTRAIT = { width: 400, height: 800 };
const LANDSCAPE = { width: 800, height: 400 };

describe("sheetStops", () => {
  it("세로는 접힘, 화면 반, 화면 − (위 Safe Area + 24)", () => {
    expect(sheetStops(PORTRAIT, 150, 40)).toEqual({ collapsed: 150, half: 400, full: 736 });
  });

  it("가로는 펼치면 바로 최대다", () => {
    expect(sheetStops(LANDSCAPE, 100, 0)).toEqual({ collapsed: 100, half: 376, full: 376 });
  });

  it("접힌 시트가 화면 반보다 크면 펼친 높이가 접힌 높이 밑으로 내려가지 않는다", () => {
    const stops = sheetStops(PORTRAIT, 500, 40);
    expect(stops.half).toBe(500);
    expect(stops.full).toBe(736);
  });
});

describe("releaseStop", () => {
  const stops = sheetStops(PORTRAIT, 150, 40);

  it("제자리에 놓으면 그대로", () => {
    expect(releaseStop(stops, "half", 400, 0)).toBe("half");
  });

  it("느리게 56 안쪽만 움직이면 떠난 자리로 돌아간다", () => {
    expect(releaseStop(stops, "collapsed", 200, 50)).toBe("collapsed");
    expect(releaseStop(stops, "half", 350, -50)).toBe("half");
  });

  it("느리게 56 을 넘으면 움직인 쪽 자리로 간다", () => {
    expect(releaseStop(stops, "collapsed", 220, 50)).toBe("half");
    expect(releaseStop(stops, "half", 330, -50)).toBe("collapsed");
    expect(releaseStop(stops, "half", 500, 50)).toBe("full");
  });

  it("빠르게 놓으면 움직이던 쪽의 가까운 자리로 간다", () => {
    expect(releaseStop(stops, "collapsed", 160, 200)).toBe("half");
    expect(releaseStop(stops, "full", 700, -200)).toBe("half");
    expect(releaseStop(stops, "half", 390, -200)).toBe("collapsed");
  });

  it("가로는 접힘과 최대 둘뿐이다", () => {
    const flat = sheetStops(LANDSCAPE, 100, 0);
    expect(releaseStop(flat, "collapsed", 200, 50)).toBe("full");
    expect(releaseStop(flat, "full", 300, -200)).toBe("collapsed");
  });
});
