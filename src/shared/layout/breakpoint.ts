export type Breakpoint = "phone" | "tablet";

// 피그마 공통 규칙 (883-36) 의 "폭이 넓을 때 (600 이상)". 기기 이름이 아니라 창 폭으로 고른다
export const TABLET_MIN_WIDTH = 600;

export function resolveBreakpoint(width: number): Breakpoint {
  return width >= TABLET_MIN_WIDTH ? "tablet" : "phone";
}
