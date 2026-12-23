import { useEffect, useRef, useState } from "react";
import { Animated, type EasingFunction } from "react-native";

import { useReduceMotion } from "./useReduceMotion";

// 켜면 1, 끄면 0 으로 native driver 가 옮기는 값. 처음 렌더는 그 값에서 시작해 움직이지 않는다 (Chromatic 이 중간을 찍지 않는다)
export function useProgress(
  isOn: boolean,
  motion: { duration: number; easing: EasingFunction },
): Animated.Value {
  const target = isOn ? 1 : 0;
  const [progress] = useState(() => new Animated.Value(target));
  const last = useRef(target);
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    if (last.current === target) return;
    last.current = target;
    // 새 timing 은 도는 timing 을 멈추고 지금 자리에서 잇는다
    if (reduceMotion) {
      // 동작 줄이기면 0ms 로 native 에 맡긴다. setValue 는 native 로 움직인 적 없는 값이면 그 값을 쓰는 뷰를 따로 커밋해 Android 가 사이 모양을 한 프레임 그린다. native 는 한 프레임에 바꾸고 값을 바꿔 끼우지 않아 움직이는 도중에 켰다 꺼도 중간 모양이 남지 않는다 (docs/ai/plan/55.md Step 0-2)
      Animated.timing(progress, { toValue: target, duration: 0, useNativeDriver: true }).start();
      return;
    }
    Animated.timing(progress, { toValue: target, ...motion, useNativeDriver: true }).start();
  }, [target, reduceMotion, progress, motion]);
  return progress;
}
