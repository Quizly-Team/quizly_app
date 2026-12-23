import { StyleSheet, Text, View } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Progress, type ProgressProps } from "./Progress";

export type QuestionSize = "large" | "medium";
export type QuestionLayout = "stacked" | "inline";

export interface QuestionProps {
  // 문제 글. 길면 아래로 늘어난다 (피그마 Question)
  question: string;
  // 진행 알약의 숫자. 주지 않으면 알약을 끈다 (피그마 Show Progress)
  progress?: ProgressProps;
  // Large 는 태블릿, Medium 은 휴대폰
  size?: QuestionSize;
  // Stacked 는 알약이 문제 글 위 (기본), Inline 은 문제 글 앞 (높이가 낮은 가로 화면)
  layout?: QuestionLayout;
}

// 문제 글은 Large 22, Medium 20 세미볼드다. 보기 글 18 보다 크고 굵다 (피그마)
const TEXT = {
  large: TYPOGRAPHY["text-1lg"].medium,
  medium: TYPOGRAPHY["text-2md"].semibold,
};

// Inline 의 알약 칸은 문제 글 첫 줄 높이다. 알약이 첫 줄 세로 가운데에 오고 둘째 줄은 알약 뒤에서 시작한다 (피그마 Progress Align)
const PILL_ROW = StyleSheet.create({
  large: { height: TEXT.large.lineHeight, justifyContent: "center" },
  medium: { height: TEXT.medium.lineHeight, justifyContent: "center" },
});

const useTones = themed((c) =>
  StyleSheet.create({
    text: { flex: 1, color: c.gray.normal },
  }),
);

// 문제 화면 맨 위 묶음. 아래 보기 목록은 쓰는 쪽이 24 띄워 붙인다
export function Question({
  question,
  progress,
  size = "large",
  layout = "stacked",
}: QuestionProps) {
  const t = useTones();
  const pill = progress && <Progress {...progress} />;
  const text = (
    <Text accessibilityRole="header" style={[TEXT[size], t.text]}>
      {question}
    </Text>
  );
  if (layout === "inline") {
    return (
      <View style={styles.row}>
        {pill && <View style={PILL_ROW[size]}>{pill}</View>}
        {text}
      </View>
    );
  }
  return (
    <View style={styles.stack}>
      {pill}
      <View style={styles.row}>{text}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  // 알약은 글자 폭만큼이다
  stack: { gap: SPACING["8"], alignItems: "flex-start" },
  row: { flexDirection: "row", alignSelf: "stretch", gap: SPACING["8"] },
});
