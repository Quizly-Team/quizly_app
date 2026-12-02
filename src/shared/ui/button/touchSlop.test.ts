import { describe, expect, it } from "vitest";

import { LAYOUT } from "../../constants/theme";
import { touchSlop } from "./touchSlop";

// 기대값을 터치 최소값에 대해 적는다. #7 에서 토큰이 바뀌어도 이 테스트는 그대로 맞다
const MIN = LAYOUT["touch-min"];

describe("touchSlop", () => {
  it("터치 최소값보다 작으면 모자란 만큼을 양쪽에 반씩 나눈다", () => {
    expect(touchSlop(MIN - 8)).toBe(4);
    expect(touchSlop(MIN - 24)).toBe(12);
  });

  it("터치 최소값과 같거나 크면 넓히지 않는다", () => {
    expect(touchSlop(MIN)).toBe(0);
    expect(touchSlop(MIN + 16)).toBe(0);
  });
});
