import { useMemo } from "react";
import { Animated, Pressable, StyleSheet } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { isPressable, type OptionState } from "./optionState";
import { RESULT_SPOKEN, ResultMark } from "./ResultMark";
import { BORDER_WIDTH, mix, useQuizTones, useStateMotion } from "./quizTones";

export type ChoiceOptionSize = "medium" | "small";

export interface ChoiceOptionProps {
  // 1부터 차례로 (피그마 Number)
  number: number;
  // 길면 여러 줄로 늘어난다 (피그마 Label)
  label: string;
  // 피그마 State. 채점 전후 값은 optionState 가 정한다
  state: OptionState;
  // 고른 값은 쓰는 쪽이 정한다. 채점 뒤와 비활성에서는 누를 수 없다
  onPress: () => void;
  size?: ChoiceOptionSize;
  // 끄면 정답, 내 답 표시를 숨긴다. 바텀 시트가 정답이라고 말해 주는 화면의 맞힌 보기만 끈다 (피그마 Show Result)
  showResult?: boolean;
}

// 피그마 보기 높이 Medium 64, Small 56. 글자 크기는 같고 위아래 여백만 줄어든다
const SIZES = {
  medium: StyleSheet.create({
    row: { minHeight: SPACING["64"], paddingVertical: SPACING["16"] },
  }),
  small: StyleSheet.create({
    row: { minHeight: SPACING["48"] + SPACING["8"], paddingVertical: SPACING["12"] },
  }),
};

// 번호 동그라미 28
const NUMBER_SIZE = SPACING["24"] + SPACING["4"];

export function ChoiceOption({
  number,
  label,
  state,
  onPress,
  size = "medium",
  showResult = true,
}: ChoiceOptionProps) {
  const t = useQuizTones();
  const { from, to, progress } = useStateMotion(state);
  const result = to === "correct" || to === "wrong" ? to : null;
  const moving = useMemo(() => {
    const a = t.state[from];
    const b = t.state[to];
    return {
      surface: { backgroundColor: mix(progress, a.surface, b.surface) },
      border: { borderColor: mix(progress, a.border, b.border), borderWidth: BORDER_WIDTH[to] },
      number: { backgroundColor: mix(progress, a.number, b.number) },
      numberText: { color: mix(progress, a.numberText, b.numberText) },
      label: { color: mix(progress, a.label, b.label) },
    };
  }, [t, from, to, progress]);
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={state === "selected"}
      accessibilityLabel={[`${number}번`, label, result && RESULT_SPOKEN[result]]
        .filter(Boolean)
        .join(", ")}
      disabled={!isPressable(state)}
      onPress={onPress}
      style={[styles.row, SIZES[size].row]}
    >
      {({ pressed }) => (
        <>
          <Animated.View style={[styles.layer, moving.surface, pressed && t.pressed]} />
          <Animated.View
            style={[
              styles.number,
              moving.number,
              pressed && state === "default" && t.numberPressed,
            ]}
          >
            <Animated.Text style={[styles.numberText, moving.numberText]}>{number}</Animated.Text>
          </Animated.View>
          <Animated.Text style={[styles.label, moving.label]}>{label}</Animated.Text>
          {result && showResult && <ResultMark result={result} opacity={progress} />}
          {/* 테두리가 자리를 차지하지 않게 덮개로 그린다. 채점 뒤 2 로 굵어져도 글이 밀리지 않는다 (피그마 stroke 는 안쪽) */}
          <Animated.View style={[styles.layer, moving.border]} />
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING["12"],
    paddingLeft: SPACING["16"],
    paddingRight: SPACING["20"],
  },
  // 면과 테두리는 줄 전체에 깔고 터치는 밑으로 흘린다
  layer: { ...StyleSheet.absoluteFill, borderRadius: RADIUS.md, pointerEvents: "none" },
  number: {
    width: NUMBER_SIZE,
    height: NUMBER_SIZE,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
  numberText: TYPOGRAPHY["text-2sm"].semibold,
  label: { ...TYPOGRAPHY["text-1md"].regular, flex: 1 },
});
