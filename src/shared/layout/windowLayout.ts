import { SPACING } from "../constants/theme";
import { type Breakpoint, resolveBreakpoint } from "./breakpoint";

// shortcut: 640 은 토큰 layout/narrow-max 가 아직 없어 둔 값, 토큰이 들어오면 LAYOUT 으로 바꾼다 (#132)
const NARROW_MAX = 640;
// 피그마 공통 규칙 "가로이고 높이가 낮을 때 (500 미만)"
const LOW_HEIGHT = 500;

// 피그마 공통 규칙 (883-36) 의 폭 줄. 화면끼리 다르면 이 표가 맞다
const BY_WIDTH = {
  phone: {
    gutter: SPACING["20"],
    headerGap: SPACING["16"],
    contentMax: undefined,
    questionSize: "medium",
  },
  tablet: {
    gutter: SPACING["40"],
    headerGap: SPACING["24"],
    contentMax: NARROW_MAX,
    questionSize: "large",
  },
} as const;

export type WindowLayout = (typeof BY_WIDTH)[Breakpoint] & {
  breakpoint: Breakpoint;
  // 아래 시트 한 줄, 진행 숫자를 문제 글 앞에, 객관식 보기 두 줄 (피그마 공통 규칙)
  lowLandscape: boolean;
};

export function resolveWindowLayout(width: number, height: number): WindowLayout {
  const breakpoint = resolveBreakpoint(width);
  return {
    breakpoint,
    ...BY_WIDTH[breakpoint],
    lowLandscape: width > height && height < LOW_HEIGHT,
  };
}
