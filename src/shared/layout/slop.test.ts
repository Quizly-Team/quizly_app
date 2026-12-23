import { describe, expect, it } from "vitest";

import { resolveSlop, resolveTouchMin } from "./slop";

// resolveTouchMin 의 기대값은 TOKENS_SHA 의 touch.min 이다. OS 하한은 theme.test.ts 가 본다
describe("resolveTouchMin", () => {
  it("Android 는 48, 그 밖 (iOS, Storybook 웹) 은 44 다", () => {
    expect(resolveTouchMin("android")).toBe(48);
    expect(resolveTouchMin("ios")).toBe(44);
    expect(resolveTouchMin("web")).toBe(44);
  });
});

describe("resolveSlop", () => {
  it("터치 최소값보다 작으면 모자란 만큼을 양쪽에 반씩 나눈다", () => {
    // Checkbox Small 칸 20 의 Android, Button Small 높이 32 의 iOS
    expect(resolveSlop(48, 20)).toBe(14);
    expect(resolveSlop(44, 32)).toBe(6);
  });

  it("터치 최소값과 같거나 크면 넓히지 않는다", () => {
    expect(resolveSlop(48, 48)).toBe(0);
    expect(resolveSlop(44, 52)).toBe(0);
  });
});
