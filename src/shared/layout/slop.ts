import { PLATFORM } from "../constants/theme";

// 누르는 범위 최소값만 OS 마다 다르다 (토큰 [DS] Platform 의 touch.min). Android 가 아니면 iOS 값이다 (웹 포함)
export function resolveTouchMin(os: string): number {
  return (os === "android" ? PLATFORM.android : PLATFORM.ios).touch.min;
}

// 보이는 크기가 터치 최소값보다 작으면 모자란 만큼을 양쪽에 반씩 hitSlop 으로 넓힌다 (피그마 Button, Checkbox 의 Touch Area)
export function resolveSlop(min: number, size: number): number {
  return Math.max(0, (min - size) / 2);
}
