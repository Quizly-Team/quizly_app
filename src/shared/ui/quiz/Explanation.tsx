import { useEffect, useRef, useState } from "react";
import { Animated, type LayoutChangeEvent, StyleSheet, Text, View } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { EXPAND_SPRING, expandContent, expandStyle } from "../../lib/expand";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { Divider } from "../divider/Divider";
import { Icon } from "../icon/Icon";
import { type QuizResult, useQuizTones } from "./quizTones";

// 해설 단락 하나 (피그마 Quiz/Explanation Item)
export interface ExplanationParagraph {
  // 보기 번호. OX 는 O, X
  marker: string;
  // 보기 내용 그대로
  title: string;
  // 해설. 길면 아래로 늘어난다
  body: string;
}

// 맞히면 정답 단락만, 틀리면 내 답 단락이 이어 붙는다. 안 고르고 채점해 틀리면 내 답이 없다
export type ExplanationProps =
  | { result: "correct"; answer: ExplanationParagraph; mine?: never }
  | { result: "wrong"; answer: ExplanationParagraph; mine?: ExplanationParagraph };

const HEAD = {
  correct: { icon: "circle-check", text: "정답이에요" },
  wrong: { icon: "circle-x", text: "틀렸어요" },
} as const;

// 번호 동그라미 24
const MARKER_SIZE = SPACING["24"];

// 빨강, 파랑은 결과 줄과 번호에만 쓰고 본문은 회색 글자다 (피그마)
const useTones = themed((c) =>
  StyleSheet.create({
    title: { ...TYPOGRAPHY["text-1md"].semibold, color: c.gray.normal, flexShrink: 1 },
    body: { ...TYPOGRAPHY["text-1md"].regular, color: c.gray.neutral },
    marker: { ...TYPOGRAPHY["text-2sm"].semibold, color: c.static.white },
  }),
);

// 채점 뒤 해설. 나타날 때 위에서부터 펼쳐진다 (Accordion 과 같은 용수철)
export function Explanation({ result, answer, mine }: ExplanationProps) {
  const q = useQuizTones();
  // 처음엔 높이를 잴 때까지 0 으로 묶었다가 잰 높이까지 펼친다. 다 펼치면 묶지 않는다
  const [isMoving, setIsMoving] = useState(true);
  const [height, setHeight] = useState(0);
  const [progress] = useState(() => new Animated.Value(0));
  const started = useRef(false);
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    // 동작 줄이기면 바로 다 보인다. 펼치는 도중에 켜져도 같다
    if (reduceMotion) setIsMoving(false);
  }, [reduceMotion]);

  const handleLayout = (e: LayoutChangeEvent) => {
    setHeight(e.nativeEvent.layout.height);
    if (started.current) return;
    started.current = true;
    Animated.spring(progress, { toValue: 1, ...EXPAND_SPRING, useNativeDriver: false }).start(
      ({ finished }) => {
        if (finished) setIsMoving(false);
      },
    );
  };

  return (
    <Animated.View style={isMoving && expandStyle(progress, height)}>
      <View style={[styles.box, isMoving && expandContent]} onLayout={handleLayout}>
        <View style={styles.row}>
          <Icon name={HEAD[result].icon} weight="bold" color={q.result[result]} />
          <Text style={[styles.head, q.resultText[result]]}>{HEAD[result].text}</Text>
        </View>
        <Divider />
        <Paragraph {...answer} result="correct" />
        {mine && <Paragraph {...mine} result="wrong" />}
      </View>
    </Animated.View>
  );
}

// Answer 는 정답 보기 (파란 번호), Mine 은 내가 고른 오답 (빨간 번호)
function Paragraph({ marker, title, body, result }: ExplanationParagraph & { result: QuizResult }) {
  const t = useTones();
  const q = useQuizTones();
  return (
    <View style={styles.paragraph}>
      <View style={styles.row}>
        <View style={[styles.marker, q.resultFill[result]]}>
          <Text style={t.marker}>{marker}</Text>
        </View>
        <Text style={t.title}>{title}</Text>
      </View>
      <Text style={t.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: SPACING["20"] },
  row: { flexDirection: "row", alignItems: "center", gap: SPACING["8"] },
  head: TYPOGRAPHY["text-1md"].semibold,
  paragraph: { gap: SPACING["8"] },
  marker: {
    width: MARKER_SIZE,
    height: MARKER_SIZE,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
  },
});
