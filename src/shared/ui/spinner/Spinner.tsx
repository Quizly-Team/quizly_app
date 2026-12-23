import { useEffect, useState } from "react";
import { Animated, Easing } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { OPACITY, SPACING } from "../../constants/theme";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { ring } from "./ring";

export type SpinnerSize = "small" | "medium" | "large";
export type SpinnerColor = "primary" | "assistive" | "inverse";

export interface SpinnerProps {
  // 글자가 없어 스크린 리더가 읽을 이름을 받는다. 무엇을 기다리는지 적는다 (예: 문제 만드는 중)
  accessibilityLabel: string;
  size?: SpinnerSize;
  color?: SpinnerColor;
}

// 피그마 Small 16, Medium 24, Large 40 과 선 굵기 2, 3, 4. 굵기 토큰이 없다 (Divider 선 1 과 같은 판단)
const SIZES = {
  small: ring(SPACING["16"], 2),
  medium: ring(SPACING["24"], 3),
  large: ring(SPACING["40"], 4),
};

// 고리 색 #1111111a 는 같은 hex 의 fill.disable 도 두 모드 값이 같고, 선이라 line.normal 이다 (Divider 와 같은 선택).
// Inverse 는 초록 면 위라 모드와 상관없이 흰색이고 고리는 흰색 30% 다
const useTones = themed((c) => ({
  primary: { arc: c.primary.normal, track: c.line.normal, trackOpacity: OPACITY["100"] },
  assistive: { arc: c.gray.alternative, track: c.line.normal, trackOpacity: OPACITY["100"] },
  inverse: { arc: c.static.white, track: c.static.white, trackOpacity: OPACITY["30"] },
}));

// Material CircularProgressIndicator 기본 (MDC CircularIndeterminateAdvanceAnimatorDelegate) 의 고정 회전 1520도 / 5400ms 를 한 바퀴로 맞췄다. 약 1279ms, 등속
const TURN = { duration: (5400 * 360) / 1520, easing: Easing.linear };

// 한 바퀴가 0 에서 1. 동작 줄이기에서는 피그마 모양 (0) 그대로 멈춘다
function useSpin() {
  const [spin] = useState(() => {
    const turn = new Animated.Value(0);
    const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
    return { turn, style: { transform: [{ rotate }] } };
  });
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    if (reduceMotion) {
      // MDC 도 시스템 애니메이션이 꺼지면 돌지 않는 그림으로 바꾼다 (IndeterminateDrawable 의 staticDummyDrawable).
      // native 로 움직인 값이라 setValue 대신 0ms native timing 으로 옮긴다 (Switch 와 같다)
      Animated.timing(spin.turn, { toValue: 0, duration: 0, useNativeDriver: true }).start();
      return;
    }
    const loop = Animated.loop(
      Animated.timing(spin.turn, { toValue: 1, ...TURN, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, spin]);
  return spin.style;
}

// ActivityIndicator 는 OS 마다 모양이 달라 피그마의 고리와 호를 그릴 수 없어 직접 그린다
export function Spinner({ accessibilityLabel, size = "small", color = "primary" }: SpinnerProps) {
  const tone = useTones()[color];
  const g = SIZES[size];
  const spin = useSpin();
  return (
    <Animated.View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      style={spin}
    >
      <Svg width={g.size} height={g.size}>
        <Circle
          cx={g.c}
          cy={g.c}
          r={g.r}
          fill="none"
          stroke={tone.track}
          strokeOpacity={tone.trackOpacity}
          strokeWidth={g.stroke}
        />
        <Path
          d={g.arc}
          fill="none"
          stroke={tone.arc}
          strokeWidth={g.stroke}
          strokeLinecap="round"
        />
      </Svg>
    </Animated.View>
  );
}
