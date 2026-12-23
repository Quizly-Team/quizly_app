import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { Button } from "../../shared/ui/button/Button";
import { type QuizResult, QuizSheet } from "../../shared/ui/quiz-sheet/QuizSheet";

// 피그마 예시 셋: 일반 퀴즈, 실전 모의고사 (결과 끔, 내용 켬), 온보딩 체험 (손잡이 끔)
type Mode = "quiz" | "exam" | "onboarding";

// 해설 자리. Quiz / Explanation (#84) 이 머지되면 그것으로 바꾼다. 길게 두어 최대 높이에서 스크롤을 본다
const EXPLANATION = Array.from({ length: 8 }, (_, i) =>
  i % 2 === 0 ? `${i / 2 + 1}번 보기 내용` : "이 보기가 왜 맞고 틀린지 설명하는 해설 내용입니다.",
);

const CHOICES = ["1번 보기", "2번 보기", "3번 보기", "4번 보기"];

export default function QuizSheetGallery() {
  const styles = useStyles();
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
        <View style={styles.explanation}>
          {EXPLANATION.map((line, i) => (
            <Text key={`${i}${line}`} style={i % 2 === 0 ? styles.heading : styles.body}>
              {line}
            </Text>
          ))}
        </View>
      </QuizSheet>
    </View>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    screen: { flex: 1 },
    explanation: { gap: SPACING["8"] },
    heading: { ...TYPOGRAPHY["text-1rg"].semibold, color: c.gray.normal },
    body: { ...TYPOGRAPHY["text-1rg"].regular, color: c.gray.neutral },
  }),
);
