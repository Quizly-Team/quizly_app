import { useEffect, useEffectEvent, useState } from "react";
import type { Animated } from "react-native";

import { useReduceMotion } from "../../lib/useReduceMotion";

// visible 이 꺼져도 나가는 움직임이 끝날 때까지 그린다. move 는 켤 때 1, 끌 때 0 으로 가는 움직임을 만든다
// 동작 줄이기면 움직이지 않고 바로 붙이고 뗀다. 그동안 쓰는 쪽은 움직이는 style 대신 끝 모양을 그린다. 값 여러 개를 setValue 하면 한 프레임 섞여 보여서다 (#53, #55)
export function usePresence(
  visible: boolean,
  move: (show: boolean) => Animated.CompositeAnimation,
) {
  const [mounted, setMounted] = useState(visible);
  const reduceMotion = useReduceMotion();
  if (visible && !mounted) setMounted(true);
  if (!visible && mounted && reduceMotion) setMounted(false);
  const handleMove = useEffectEvent(move);
  useEffect(() => {
    if (!mounted || reduceMotion) return;
    // 도중에 visible 이 바뀌면 멈춘 자리에서 반대로 간다
    const animation = handleMove(visible);
    animation.start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
    return () => animation.stop();
  }, [visible, mounted, reduceMotion]);
  return { mounted, reduceMotion };
}
