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
