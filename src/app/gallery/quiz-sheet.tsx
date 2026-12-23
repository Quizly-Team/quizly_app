import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { Button } from "../../shared/ui/button/Button";
import { Explanation, type ExplanationProps } from "../../shared/ui/quiz/Explanation";
import { type QuizResult, QuizSheet } from "../../shared/ui/quiz-sheet/QuizSheet";

// 피그마 예시 셋: 일반 퀴즈, 실전 모의고사 (결과 끔, 내용 켬), 온보딩 체험 (손잡이 끔)
type Mode = "quiz" | "exam" | "onboarding";

// 시트의 result 와 같은 결과의 해설. 태블릿의 최대 높이에서도 넘치게 길게 두어 해설 스크롤과 시트 끌기가 겹치지 않는지 본다
const LONG_BODY = Array.from(
  { length: 40 },
  () => "이 보기가 왜 맞고 틀린지 설명하는 해설 내용입니다.",
).join(" ");
const ANSWER = { marker: "4", title: "4번 보기 내용", body: LONG_BODY };
const EXPLANATION: Record<QuizResult, ExplanationProps> = {
  correct: { result: "correct", answer: ANSWER },
  wrong: {
    result: "wrong",
    answer: ANSWER,
    mine: { marker: "2", title: "2번 보기 내용", body: LONG_BODY },
  },
};

const CHOICES = ["1번 보기", "2번 보기", "3번 보기", "4번 보기"];

export default function QuizSheetGallery() {
  const [mode, setMode] = useState<Mode>("quiz");
  const [result, setResult] = useState<QuizResult>("wrong");
  const [expanded, setExpanded] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const next = () => {
    setExpanded(false);
    setPicked(null);
    setResult(result === "wrong" ? "correct" : "wrong");
  };
  return (
    <View style={styles.screen}>
      <GalleryPage>
        <GallerySection title="Quiz / Bottom Sheet">
          <Button label="일반 퀴즈" onPress={() => setMode("quiz")} />
          <Button label="실전 모의고사" onPress={() => setMode("exam")} />
          <Button label="온보딩 (손잡이 끔)" onPress={() => setMode("onboarding")} />
        </GallerySection>
        {/* 접힌 시트가 뒤를 덮지 않아 보기를 누를 수 있는지 본다 */}
        <GallerySection title="뒤 화면의 보기" column>
          {CHOICES.map((label) => (
            <Button
              key={label}
              variant="outlined"
              color="assistive"
              label={label === picked ? `${label} (고름)` : label}
              onPress={() => setPicked(label)}
            />
          ))}
        </GallerySection>
      </GalleryPage>

      <QuizSheet
        expanded={expanded}
        onExpandedChange={setExpanded}
        result={mode === "exam" ? undefined : result}
        summary={mode === "exam" ? "4 / 20 · 답함 5 · 헷갈림 2 · 안 푼 문제 15" : undefined}
        handle={mode !== "onboarding"}
        actions={{
          primary: { label: "다음 문제", onPress: next },
          secondary:
            mode === "onboarding"
              ? undefined
              : {
                  label: mode === "exam" ? "문제 이동" : expanded ? "해설 접기" : "해설 보기",
                  onPress: () => setExpanded(!expanded),
                },
        }}
      >
        {mode !== "exam" && <Explanation {...EXPLANATION[result]} />}
      </QuizSheet>
    </View>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 } });
