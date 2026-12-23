// 시트가 멈추는 높이와 놓았을 때 갈 자리. react-native 를 import 하지 않아 vitest 가 돈다
import { SPACING } from "../../constants/theme";
import { SHEET_DRAG } from "../bottom-sheet/sheetDrag";

export type SheetStop = "collapsed" | "half" | "full";
export type SheetStops = Record<SheetStop, number>;

// 피그마: 펼침은 화면의 50%
const HALF_RATIO = 0.5;

// 피그마 높이 규칙. 접힘은 잰 높이, 펼침은 화면의 50%, 최대는 화면 − (위 Safe Area + 24). 높이가 낮은 가로 화면은 펼치면 바로 최대라 half 가 full 과 같다
export function sheetStops(
  stage: { width: number; height: number },
  collapsed: number,
  topInset: number,
): SheetStops {
  const full = Math.max(collapsed, stage.height - topInset - SPACING["24"]);
  const half =
    stage.width > stage.height
      ? full
      : Math.min(full, Math.max(collapsed, stage.height * HALF_RATIO));
  return { collapsed, half, full };
}

// 끌다 놓은 높이와 속도 (dp/초, 위가 +) 로 갈 자리를 고른다. from 은 끌기 전에 서 있던 자리다.
// Compose foundation AnchoredDraggableState.computeTarget 과 BottomSheetDefaults 의 문턱 (56dp, 125dp/초) 을 자리가 셋인 시트에 옮겼다
export function releaseStop(
  stops: SheetStops,
  from: SheetStop,
  height: number,
  velocity: number,
): SheetStop {
  // 가로 화면은 half 가 full 과 같아 자리가 둘이다
  const order: SheetStop[] =
    stops.half < stops.full ? ["collapsed", "half", "full"] : ["collapsed", "full"];
  const above = order.find((s) => stops[s] >= height) ?? "full";
  const below = order.findLast((s) => stops[s] <= height) ?? "collapsed";
  if (height === stops[from]) return from;
  // 빠르게 놓으면 움직이던 쪽의 가장 가까운 자리
  if (Math.abs(velocity) >= SHEET_DRAG.velocityThreshold) return velocity > 0 ? above : below;
  // 느리게 놓으면 떠난 자리에서 56 을 넘었을 때만 옮긴다
  if (Math.abs(height - stops[from]) <= SHEET_DRAG.positionalThreshold) return from;
  return height > stops[from] ? above : below;
}
