import { describe, expect, it } from "vitest";

import { countLabel, fieldState } from "./fieldState";

describe("countLabel", () => {
  it("피그마 기본값과 같은 모양이다", () => {
    expect(countLabel(0, 2000)).toBe("0/2,000");
  });

  it("세 자리마다 쉼표를 찍는다", () => {
    expect(countLabel(999, 1000)).toBe("999/1,000");
    expect(countLabel(12345, 2000)).toBe("12,345/2,000");
    expect(countLabel(1234567, 1000000)).toBe("1,234,567/1,000,000");
  });
});

describe("fieldState", () => {
  it("비활성이 가장 앞선다", () => {
    expect(fieldState({ disabled: true, error: true, focused: true })).toBe("disabled");
  });

  it("오류는 초점보다 앞선다", () => {
    expect(fieldState({ disabled: false, error: true, focused: true })).toBe("error");
  });

  it("초점이면 focus, 아니면 default 다", () => {
    expect(fieldState({ disabled: false, error: false, focused: true })).toBe("focus");
    expect(fieldState({ disabled: false, error: false, focused: false })).toBe("default");
  });
});
