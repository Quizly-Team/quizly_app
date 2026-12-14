import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing } from "react-native";

import { useReduceMotion } from "./useReduceMotion";

// Android MaterialCheckBox 의 값 그대로다 (docs/ai/plan/36.md Step 0-1). 켤 때 칸과 표시가 0.6 배에서 커지고 끌 때 0.6 배로 준다. 면은 두 쪽 다 50ms 에 나타나고 사라진다
export const CHECK_MOTION = {
  from: 0.6,
  on: { duration: 350, easing: Easing.bezier(0.1, 0.7, 0.1, 1) },
  off: { duration: 150, easing: Easing.bezier(0.3, 0, 0.8, 0.2) },
  fade: { duration: 50, easing: Easing.linear },
};

// 켜짐으로 가는 두 값. grow 는 크기와 체크가 그려진 정도, fade 는 면이 보이는 정도다. 처음 렌더는 끝 값에서 움직이지 않는다
export function useCheckMotion(isOn: boolean) {
  const target = isOn ? 1 : 0;
  const [grow] = useState(() => new Animated.Value(target));
  const [fade] = useState(() => new Animated.Value(target));
  const last = useRef(target);
  const reduceMotion = useReduceMotion();
  // 동작 줄이기면 끝 값으로 만든 새 값을 준다. 있는 값을 setValue 로 바꾸면 그 값을 쓰는 뷰마다 따로 커밋되어 Android 가 사이 모양을 한 프레임 그린다. 새 값은 렌더에 실려 한 커밋에 간다 (docs/ai/plan/46.md Step 8)
  const still = useMemo(
    () => ({ grow: new Animated.Value(target), fade: new Animated.Value(target) }),
    [target],
  );
  useEffect(() => {
    if (reduceMotion) {
      // 보이는 것은 still 이다. 동작 줄이기가 꺼질 때 이어 쓰도록 맞춰 둔다. 움직이는 도중에 켜져 멈춘 값도 last 와 상관없이 여기서 끝 값이 된다 (docs/ai/plan/55.md Step 0-4)
      last.current = target;
      grow.setValue(target);
      fade.setValue(target);
      return;
    }
    if (last.current === target) return;
    last.current = target;
    // 체크의 선은 native driver 가 받지 않아 두 값 모두 JS 로 돈다
    Animated.parallel([
      Animated.timing(grow, {
        toValue: target,
        ...CHECK_MOTION[target ? "on" : "off"],
        useNativeDriver: false,
      }),
      Animated.timing(fade, { toValue: target, ...CHECK_MOTION.fade, useNativeDriver: false }),
    ]).start();
  }, [target, reduceMotion, grow, fade]);
  return reduceMotion ? still : { grow, fade };
}
