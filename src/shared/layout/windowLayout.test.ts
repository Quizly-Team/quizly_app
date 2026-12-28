import { describe, expect, it } from "vitest";

import { resolveWindowLayout } from "./windowLayout";

// 피그마 온보딩 체험 (883-3596) 의 디스플레이 열과 Android 줄
const DISPLAYS = [
  { name: "휴대폰 세로", size: [375, 812], gutter: 20, contentMax: undefined, low: false },
  { name: "휴대폰 가로", size: [812, 375], gutter: 40, contentMax: 640, low: true },
  { name: "Duo 접은 세로", size: [466, 678], gutter: 20, contentMax: undefined, low: false },
  { name: "Duo 접은 가로", size: [678, 466], gutter: 40, contentMax: 640, low: true },
  { name: "Duo 펼친 세로", size: [669, 951], gutter: 40, contentMax: 640, low: false },
  { name: "Duo 펼친 가로", size: [951, 669], gutter: 40, contentMax: 640, low: false },
  { name: "태블릿 세로", size: [820, 1180], gutter: 40, contentMax: 640, low: false },
  { name: "태블릿 가로", size: [1180, 820], gutter: 40, contentMax: 640, low: false },
  { name: "Android", size: [360, 780], gutter: 20, contentMax: undefined, low: false },
] as const;

describe("resolveWindowLayout", () => {
  it.each(DISPLAYS)("$name", ({ size: [width, height], gutter, contentMax, low }) => {
    const layout = resolveWindowLayout(width, height);
    expect(layout.gutter).toBe(gutter);
    expect(layout.contentMax).toBe(contentMax);
    expect(layout.lowLandscape).toBe(low);
  });

  it("넓은 화면은 헤더 아래 24, 큰 문제 글", () => {
    expect(resolveWindowLayout(820, 1180)).toMatchObject({ headerGap: 24, questionSize: "large" });
  });

  it("좁은 화면은 헤더 아래 16, 보통 문제 글", () => {
    expect(resolveWindowLayout(375, 812)).toMatchObject({ headerGap: 16, questionSize: "medium" });
  });

  it("높이 500 은 낮지 않다", () => {
    expect(resolveWindowLayout(900, 500).lowLandscape).toBe(false);
  });
});
