import { LAYOUT } from "../constants/theme";

// 보이는 크기가 터치 최소값보다 작으면 모자란 만큼을 양쪽에 반씩 hitSlop 으로 넓힌다 (피그마 Button, Checkbox 의 Touch Area)
export function touchSlop(size: number): number {
  return Math.max(0, (LAYOUT["touch-min"] - size) / 2);
}
