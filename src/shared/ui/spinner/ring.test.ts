import { describe, expect, it } from "vitest";

import { ring } from "./ring";

// 피그마 Arc 노드의 자리와 크기 (x, y, 폭). Small 126:655, Medium 126:658, Large 126:661
describe("ring", () => {
  it.each([
    [16, 2, 8, 1, 7],
    [24, 3, 12, 1.5, 10.5],
    [40, 4, 20, 2, 18],
  ])("크기 %i 굵기 %i 의 호는 피그마 Arc 상자와 같다", (size, stroke, x, y, w) => {
    expect(ring(size, stroke).arc).toBe(`M ${x} ${y} A ${w} ${w} 0 0 1 ${x + w} ${y + w}`);
  });
});
