import { describe, expect, it } from "vitest";

import { SHEET_DRAG, shouldCloseSheet } from "./sheetDrag";

const HEIGHT = 400;
const SLOW = SHEET_DRAG.velocityThreshold - 1;

describe("shouldCloseSheet", () => {
  it("멈춰서 놓으면 반을 넘겨야 닫힌다", () => {
    expect(shouldCloseSheet(HEIGHT / 2, 0, HEIGHT)).toBe(false);
    expect(shouldCloseSheet(HEIGHT / 2 + 1, 0, HEIGHT)).toBe(true);
  });

  it("빠르게 아래로 놓으면 조금만 끌어도 닫힌다", () => {
    expect(shouldCloseSheet(4, SHEET_DRAG.velocityThreshold, HEIGHT)).toBe(true);
  });

  it("빠르게 위로 놓으면 많이 끌었어도 돌아간다", () => {
    expect(shouldCloseSheet(HEIGHT - 4, -SHEET_DRAG.velocityThreshold, HEIGHT)).toBe(false);
  });

  it("느리게 내리며 놓으면 56 부터 닫힌다", () => {
    expect(shouldCloseSheet(SHEET_DRAG.positionalThreshold - 1, SLOW, HEIGHT)).toBe(false);
    expect(shouldCloseSheet(SHEET_DRAG.positionalThreshold, SLOW, HEIGHT)).toBe(true);
  });

  it("느리게 올리며 놓으면 닫힌 자리에서 56 안쪽일 때만 닫힌다", () => {
    expect(shouldCloseSheet(HEIGHT - SHEET_DRAG.positionalThreshold, -SLOW, HEIGHT)).toBe(false);
    expect(shouldCloseSheet(HEIGHT - SHEET_DRAG.positionalThreshold + 1, -SLOW, HEIGHT)).toBe(true);
  });
});
