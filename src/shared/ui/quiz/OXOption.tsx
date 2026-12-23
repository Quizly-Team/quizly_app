import { useMemo } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";

import { RADIUS, SPACING } from "../../constants/theme";
import { Icon } from "../icon/Icon";
import { isPressable, type OptionState } from "./optionState";
import { RESULT_SPOKEN, ResultMark } from "./ResultMark";
import { BORDER_WIDTH, mix, useQuizTones, useStateMotion } from "./quizTones";

export type OXOptionSize = "medium" | "small";

export interface OXOptionProps {
  // 피그마 Type. O 는 맞다, X 는 틀리다
  type: "O" | "X";
  // 피그마 State. 채점 전후 값은 optionState 가 정한다
  state: OptionState;
  onPress: () => void;
  // Medium 은 두 칸이 폭을 나눠 채우고 높이는 놓이는 줄을 따른다. Small 은 200 x 128 고정 (높이가 낮은 가로 화면)
  size?: OXOptionSize;
  // 끄면 정답, 내 답 표시를 숨긴다 (피그마 Show Result)
  showResult?: boolean;
}

const TYPES = {
  O: { icon: "circle", spoken: "O, 맞다" },
  X: { icon: "x", spoken: "X, 틀리다" },
} as const;

// 피그마 기호 64 와 48, 결과 표시는 칸 바닥에서 24 와 12. Medium 높이 200 은 피그마 기본값이고 놓이는 줄이 더 높으면 늘어난다
const SIZES = {
  medium: {
    glyph: 64,
    ...StyleSheet.create({
      box: {
        flex: 1,
        minHeight: SPACING["80"] * 2 + SPACING["40"],
        paddingVertical: SPACING["24"],
        paddingHorizontal: SPACING["16"],
      },
      result: { bottom: SPACING["24"] },
    }),
  },
  small: {
    glyph: 48,
    ...StyleSheet.create({
      box: {
        width: SPACING["80"] * 2 + SPACING["40"],
        height: SPACING["64"] * 2,
        padding: SPACING["16"],
      },
      result: { bottom: SPACING["12"] },
    }),
  },
} as const;

export function OXOption({
  type,
  state,
  onPress,
  size = "medium",
  showResult = true,
}: OXOptionProps) {
  const t = useQuizTones();
  const { from, to, progress } = useStateMotion(state);
  const sized = SIZES[size];
  const result = to === "correct" || to === "wrong" ? to : null;
  const moving = useMemo(() => {
    const a = t.state[from];
    const b = t.state[to];
    return {
      surface: { backgroundColor: mix(progress, a.surface, b.surface) },
      border: { borderColor: mix(progress, a.border, b.border), borderWidth: BORDER_WIDTH[to] },
      glyph: { opacity: progress },
    };
  }, [t, from, to, progress]);
  const glyph = (color: string) => (
    <Icon name={TYPES[type].icon} size={sized.glyph} weight="bold" color={color} />
  );
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={state === "selected"}
      accessibilityLabel={[TYPES[type].spoken, result && RESULT_SPOKEN[result]]
        .filter(Boolean)
        .join(", ")}
      disabled={!isPressable(state)}
      onPress={onPress}
      style={[styles.box, sized.box]}
    >
      {({ pressed }) => (
        <>
          <Animated.View style={[styles.layer, moving.surface, pressed && t.pressed]} />
          {/* 기호 색은 Icon 이 글자로 받아 섞지 못한다. 앞 색 위에 새 색을 겹쳐 나타나게 한다 */}
          <View>
            {glyph(t.state[from].glyph)}
            {from !== to && (
              <Animated.View style={[StyleSheet.absoluteFill, moving.glyph]}>
                {glyph(t.state[to].glyph)}
              </Animated.View>
            )}
          </View>
          {/* 기호는 채점 전후 모두 칸 정중앙이다. 결과 표시는 바닥에 따로 붙인다 */}
          {result && showResult && (
            <View style={[styles.result, sized.result]}>
              <ResultMark result={result} opacity={progress} />
            </View>
          )}
          <Animated.View style={[styles.layer, moving.border]} />
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center" },
  layer: { ...StyleSheet.absoluteFill, borderRadius: RADIUS.lg, pointerEvents: "none" },
  result: { position: "absolute", left: 0, right: 0, alignItems: "center" },
});
