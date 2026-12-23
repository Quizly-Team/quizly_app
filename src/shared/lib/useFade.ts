import { useEffect, useState } from "react";
import { Animated, type EasingFunction } from "react-native";

import { useReduceMotion } from "./useReduceMotion";

export interface FadeMotion {
  in: number;
  out: number;
  easing: EasingFunction;
}

// 보이는 정도 (0 숨김, 1 보임). 처음 렌더는 그 값에서 시작해 움직이지 않는다.
// native driver 값이라 동작 줄이기에서도 바꿔 끼우지 않고 0ms 로 옮긴다 (Switch 와 같다, docs/ai/plan/55.md Step 0)
export function useFade(isOn: boolean, motion: FadeMotion): Animated.Value {
  const target = isOn ? 1 : 0;
  const [opacity] = useState(() => new Animated.Value(target));
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: target,
      duration: reduceMotion ? 0 : motion[target ? "in" : "out"],
      easing: motion.easing,
      useNativeDriver: true,
    }).start();
  }, [target, reduceMotion, opacity, motion]);
  return opacity;
}
