import { Platform } from "react-native";

import { resolveSlop, resolveTouchMin } from "./slop";

export const TOUCH_MIN = resolveTouchMin(Platform.OS);

// slop.ts 와 이 파일 중 react-native 를 import 하는 쪽은 이 파일이다. OS 고르기와 계산은 slop.ts 에 두어 vitest 가 테스트한다
export function touchSlop(size: number): number {
  return resolveSlop(TOUCH_MIN, size);
}
