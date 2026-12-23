import { describe, expect, it } from "vitest";

import { centeredScrollX } from "./tabScroll";

describe("centeredScrollX", () => {
  it("고른 탭을 보이는 폭 가운데에 둔다", () => {
    expect(centeredScrollX({ x: 400, width: 100 }, 300, 1000)).toBe(300);
  });

  it("앞쪽 탭은 처음 자리에서 멈춘다", () => {
    expect(centeredScrollX({ x: 0, width: 80 }, 300, 1000)).toBe(0);
  });

  it("뒤쪽 탭은 끝을 넘지 않는다", () => {
    expect(centeredScrollX({ x: 920, width: 80 }, 300, 1000)).toBe(700);
  });

  it("넘치지 않는 줄은 스크롤하지 않는다", () => {
    expect(centeredScrollX({ x: 200, width: 80 }, 600, 400)).toBe(0);
  });
});
