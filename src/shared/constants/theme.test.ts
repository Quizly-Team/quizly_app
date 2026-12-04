import type { TextStyle } from "react-native";
import { describe, expect, it } from "vitest";

import app from "../../../app.json";
import { COLOR_SCHEMES, LAYOUT, OPACITY, PLATFORM, RADIUS, SPACING, TYPOGRAPHY } from "./theme";

// 기대값은 전부 TOKENS_SHA 의 tokens.json 에서 센 값이다. theme.ts 를 보고 적지 않는다.

function countLeaves(node: unknown): number {
  if (typeof node !== "object" || node === null) return 1;
  return Object.values(node).reduce<number>((n, v) => n + countLeaves(v), 0);
}

function leafPaths(node: unknown, path = ""): [string, unknown][] {
  if (typeof node !== "object" || node === null) return [[path, node]];
  return Object.entries(node).flatMap(([k, v]) => leafPaths(v, path ? `${path}.${k}` : k));
}

describe("theme", () => {
  it("SPACING 이 토큰 스케일 12개와 같다", () => {
    expect(Object.values(SPACING)).toEqual([2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80]);
  });

  it("RADIUS 가 토큰 8개와 같다", () => {
    expect(RADIUS).toEqual({
      none: 0,
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
      "2xl": 32,
      full: 9999,
    });
  });

  it("OPACITY 는 퍼센트가 아니라 0..1 이다", () => {
    for (const v of Object.values(OPACITY)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
    expect(OPACITY["14"]).toBe(0.14);
    expect(OPACITY["100"]).toBe(1);
  });

  it("TYPOGRAPHY 리프가 RN TextStyle 로 들어간다", () => {
    const style: TextStyle = TYPOGRAPHY["text-1rg"].regular;
    expect(style).toEqual({
      fontFamily: "Pretendard",
      fontSize: 16,
      lineHeight: 24,
      letterSpacing: -0.06,
      fontWeight: "400",
    });
  });

  it("TYPOGRAPHY variant 리프가 42개다", () => {
    expect(Object.values(TYPOGRAPHY).flatMap((group) => Object.values(group))).toHaveLength(42);
  });

  it("TYPOGRAPHY 가 쓰는 글꼴 face 가 app.json 에 전부 번들돼 있다", () => {
    const used = new Set(
      Object.values(TYPOGRAPHY).flatMap((group) =>
        Object.values<TextStyle>(group).map((s) => `${s.fontFamily} ${s.fontWeight}`),
      ),
    );
    expect(used).toEqual(
      new Set(["Pretendard 400", "Pretendard 500", "Pretendard 600", "Pretendard 700"]),
    );

    const font = app.expo.plugins.find((p) => p[0] === "expo-font")?.[1];
    if (typeof font !== "object") throw new Error("app.json 에 expo-font 플러그인 설정이 없다");
    const android = font.android.fonts.flatMap((f) =>
      f.fontDefinitions.map((d) => ({ face: `${f.fontFamily} ${d.weight}`, path: d.path })),
    );
    expect(
      new Set(android.map((d) => d.face)),
      "assets/fonts, app.json 의 expo-font, .storybook/preview.tsx 를 같이 고친다",
    ).toEqual(used);
    expect([...font.ios.fonts].sort()).toEqual(android.map((d) => d.path).sort());
  });

  it("COLOR_SCHEMES.light 가 시맨틱 색 52개를 참조까지 풀어 담는다", () => {
    const light = COLOR_SCHEMES.light;
    expect(countLeaves(light)).toBe(52);
    expect(Object.keys(light)).toHaveLength(13);
    expect(light.primary.normal).toBe("#30a10e");
    expect(light.fill.assistive).toBe("#5555550f");
    expect(light.interaction.primary.pressed).toBe("#30a10e24");
    expect(light.status.positive.normal).toBe("#2473fc");
  });

  it("COLOR_SCHEMES.dark 가 light 와 같은 키 52개를 다크 세트 값으로 담는다", () => {
    const { light, dark } = COLOR_SCHEMES;
    const keys = (tree: unknown) => new Set(leafPaths(tree).map(([p]) => p));
    expect(keys(dark)).toEqual(keys(light));
    expect(dark.gray.normal).toBe("#f7f7f7");
    expect(dark.background.normal).toBe("#1a1a1a");
    expect(dark.inverse.normal).toBe("#ffffff");
    expect(dark.fill.alternative).toBe("#ffffff0f");
    expect(dark.shadow.key).toBe("#00000000");
  });

  // 다크 세트가 라이트와 같은 값을 둔 키다 (docs/ai/plan/24.md Step 0-1). 생성기가 다크 자리에 라이트를 내면 52개가 되어 깨진다
  it("light 와 dark 의 값이 같은 키는 9개다", () => {
    const dark = new Map(leafPaths(COLOR_SCHEMES.dark));
    const same = leafPaths(COLOR_SCHEMES.light)
      .filter(([p, v]) => dark.get(p) === v)
      .map(([p]) => p);
    expect(same).toEqual([
      "primary.normal",
      "primary.strong",
      "primary.heavy",
      "static.white",
      "static.black",
      "status.negative.normal",
      "status.negative.strong",
      "status.negative.heavy",
      "status.cautionary.normal",
    ]);
  });

  it("LAYOUT 이 토큰 4개와 같다", () => {
    expect(LAYOUT).toEqual({
      "content-max": 1200,
      "readable-max": 840,
      panel: 420,
      "touch-min": 40,
    });
  });

  // 누르는 범위는 LAYOUT 의 touch-min 이 아니라 이 값이다 (src/shared/layout/touchSlop.ts). 하한은 Apple HIG 44pt, Material 48dp
  it("PLATFORM 의 터치 최소값이 OS 하한 이상이다", () => {
    expect(PLATFORM.ios.touch.min).toBeGreaterThanOrEqual(44);
    expect(PLATFORM.android.touch.min).toBeGreaterThanOrEqual(48);
  });
});
