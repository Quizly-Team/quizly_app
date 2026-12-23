import { useEffect, useMemo, useState } from "react";
import { Animated, Easing, StyleSheet } from "react-native";

import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import type { OptionState } from "./optionState";

// 채점 결과 두 가지. 보기와 OX 칸의 결과 표시, 해설의 결과 줄과 번호가 같은 색과 말을 쓴다
export type QuizResult = "correct" | "wrong";

// 피그마 Choice Option, OX Option 의 상태별 색 표 하나. 면과 테두리는 두 세트가 같고, 번호는 Choice 만, 기호는 OX 만 쓴다.
// 같은 hex 의 토큰이 여럿이면 피그마 다크 예시 값까지 맞는 것을 골랐다 (docs/ai/plan/84.md)
export const useQuizTones = themed((c) => {
  const result = { correct: c.status.positive.normal, wrong: c.status.negative.normal };
  const plain = { surface: c.background.normal, border: c.line.normal, number: c.fill.alternative };
  const state: Record<
    OptionState,
    {
      surface: string;
      border: string;
      number: string;
      numberText: string;
      label: string;
      glyph: string;
    }
  > = {
    default: {
      ...plain,
      numberText: c.gray.alternative,
      label: c.gray.normal,
      glyph: c.gray.assistive,
    },
    selected: {
      surface: c.fill.alternative,
      border: c.line.strong,
      number: c.inverse.heavy,
      numberText: c.background.normal,
      label: c.gray.normal,
      glyph: c.gray.neutral,
    },
    correct: {
      ...plain,
      border: result.correct,
      number: result.correct,
      numberText: c.static.white,
      label: c.gray.normal,
      glyph: result.correct,
    },
    wrong: {
      ...plain,
      border: result.wrong,
      number: result.wrong,
      numberText: c.static.white,
      label: c.gray.normal,
      glyph: result.wrong,
    },
    dimmed: {
      ...plain,
      numberText: c.gray.assistive,
      label: c.gray.assistive,
      glyph: c.gray.disable,
    },
    disabled: {
      ...plain,
      numberText: c.gray.disable,
      label: c.gray.disable,
      glyph: c.gray.disable,
    },
  };
  return {
    result,
    state,
    resultText: StyleSheet.create({
      correct: { color: result.correct },
      wrong: { color: result.wrong },
    }),
    resultFill: StyleSheet.create({
      correct: { backgroundColor: result.correct },
      wrong: { backgroundColor: result.wrong },
    }),
    ...StyleSheet.create({
      // 누르는 동안의 면 (피그마 Pressed). 기본 보기는 번호 동그라미도 진해진다
      pressed: { backgroundColor: c.interaction.neutral.pressed },
      numberPressed: { backgroundColor: c.fill.border },
    }),
  };
});

// 피그마 stroke. 채점 결과만 2 다. 두께 토큰이 없다
export const BORDER_WIDTH: Record<OptionState, number> = {
  default: 1,
  selected: 1,
  correct: 2,
  wrong: 2,
  dimmed: 1,
  disabled: 1,
};

// Compose Material3 RadioButton 의 색 전환 tween(RadioAnimationDuration = 100). tween 의 기본 곡선은 FastOutSlowInEasing 이다
export const STATE_MOTION = { duration: 100, easing: Easing.bezier(0.4, 0, 0.2, 1) };

// 상태가 바뀌면 앞 상태의 색에서 새 상태의 색으로 옮겨 간다. 처음 렌더와 동작 줄이기는 움직이지 않는다
export function useStateMotion<S>(state: S) {
  const reduceMotion = useReduceMotion();
  const [pair, setPair] = useState({ from: state, to: state });
  // 지난 렌더의 상태를 기억해 두는 React 의 방식이다 (렌더 중 setState)
  if (pair.to !== state) setPair({ from: pair.to, to: state });
  const isStill = pair.from === pair.to || reduceMotion;
  // 옮겨 갈 때마다 새 값을 만든다. 있는 값을 setValue(0) 하면 색 범위와 따로 커밋되어 한 프레임 섞인다. 새 값은 바뀐 범위와 한 렌더에 실린다 (Radio 의 still 과 같은 까닭)
  const progress = useMemo(() => new Animated.Value(isStill ? 1 : 0), [pair, isStill]);
  useEffect(() => {
    if (pair.from === pair.to) return;
    // 다 옮겨 가면 앞 상태를 잊는다. OX 기호처럼 두 겹으로 그린 것이 한 겹으로 돌아온다. 그새 다시 바뀌었으면 그대로 둔다
    const settle = () => setPair((p) => (p === pair ? { from: p.to, to: p.to } : p));
    if (reduceMotion) {
      settle();
      return;
    }
    // 색은 native driver 가 받지 않는다
    Animated.timing(progress, { toValue: 1, ...STATE_MOTION, useNativeDriver: false }).start(
      ({ finished }) => {
        if (finished) settle();
      },
    );
  }, [pair, progress, reduceMotion]);
  return { from: pair.from, to: pair.to, progress };
}

// 두 색 사이를 progress 로 섞는다. 같으면 그 색 그대로다
export const mix = (progress: Animated.Value, from: string, to: string) =>
  from === to ? to : progress.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
