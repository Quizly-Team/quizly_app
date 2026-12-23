import { Animated, StyleSheet, Text } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { Icon } from "../icon/Icon";
import { type QuizResult, useQuizTones } from "./quizTones";

// 피그마 Result 프레임. 아이콘 20 Bold + 글자
const MARK = {
  correct: { icon: "circle-check", text: "정답" },
  wrong: { icon: "circle-x", text: "내 답" },
} as const;

// 스크린 리더가 보기 이름 뒤에 읽는 결과. 보이는 표시를 꺼도 (Show Result) 읽는다
export const RESULT_SPOKEN: Record<QuizResult, string> = { correct: "정답", wrong: "오답, 내 답" };

// 결과가 드러날 때 보기 색과 같은 값으로 나타난다
export function ResultMark({ result, opacity }: { result: QuizResult; opacity: Animated.Value }) {
  const t = useQuizTones();
  return (
    <Animated.View style={[styles.mark, { opacity }]}>
      <Icon name={MARK[result].icon} size={20} weight="bold" color={t.result[result]} />
      <Text style={[styles.text, t.resultText[result]]}>{MARK[result].text}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  mark: { flexDirection: "row", alignItems: "center", gap: SPACING["4"] },
  text: TYPOGRAPHY["text-2sm"].semibold,
});
