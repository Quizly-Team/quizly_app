// 끌어 내린 시트를 놓았을 때 닫을지 정한다. react-native 를 import 하지 않아 vitest 가 돈다.
// Compose Material3 BottomSheetDefaults 의 PositionalThreshold 56.dp, VelocityThreshold 125.dp (초당) 와
// foundation AnchoredDraggable 의 computeTarget 을 그대로 옮겼다 (docs/ai/plan/21.md)
export const SHEET_DRAG = { positionalThreshold: 56, velocityThreshold: 125 } as const;

// dy 는 펼친 자리에서 아래로 끈 거리, vy 는 놓는 순간 속도 (dp/초, 아래가 +), height 는 시트 높이다
export function shouldCloseSheet(dy: number, vy: number, height: number): boolean {
  // 멈춰서 놓으면 가까운 쪽
  if (vy === 0) return dy > height / 2;
  // 빠르게 놓으면 움직이던 쪽
  if (Math.abs(vy) >= SHEET_DRAG.velocityThreshold) return vy > 0;
  // 느리게 놓으면 떠난 자리에서 56 을 넘었는지. 내리던 중이면 펼친 자리, 올리던 중이면 닫힌 자리가 기준이다
  return vy > 0
    ? dy >= SHEET_DRAG.positionalThreshold
    : height - dy < SHEET_DRAG.positionalThreshold;
}

// 끌기가 시트 몫인지 정한다. dy 는 이번 움직임 (아래가 +), canGrow 는 시트가 더 펼 자리가 있는지다.
// 목록 밖 (손잡이, 머리, 버튼) 에서 시작했으면 늘 시트다. 목록 위에서는 맨 위에서 내릴 때와 더 펼 수 있을 때 올릴 때만 시트이고 나머지는 스크롤이다.
// Material BottomSheetBehavior 의 onNestedPreScroll, onNestedScroll 과 iOS sheet 의 규칙이다
export function sheetTakesDrag(drag: {
  inScroll: boolean;
  atTop: boolean;
  canGrow: boolean;
  dy: number;
}): boolean {
  if (!drag.inScroll) return true;
  return drag.dy > 0 ? drag.atTop : drag.canGrow;
}
