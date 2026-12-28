import { useState } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";

import { SPACING } from "../../../shared/constants/theme";
import { ChoiceOption } from "../../../shared/ui/quiz/ChoiceOption";
import { optionState, type Round } from "../../../shared/ui/quiz/optionState";
import { OXOption } from "../../../shared/ui/quiz/OXOption";
import { Question } from "../../../shared/ui/quiz/Question";
import { QuizSheet } from "../../../shared/ui/quiz-sheet/QuizSheet";
import {
  MATERIALS,
  type MaterialId,
  pdfName,
  QUESTION_COUNT,
  type QuestionNumber,
} from "../model/content";
import { type Answer, isCorrect, OX_HEIGHT, oxSize, questionOf } from "../model/trial";
import { EvidenceCard } from "./EvidenceCard";
import { useBodyFrame } from "./useBodyFrame";

export interface QuestionScreenProps {
  material: MaterialId;
  n: QuestionNumber;
  // 채점한 답. null 이면 답하기 전 (F-2, F-4)
  answer: Answer | null;
  // 누르면 바로 채점한다. 이미 답했으면 칸이 눌리지 않는다
  onAnswer: (value: Answer) => void;
  // 아래 시트 버튼. 첫 문제는 다음 문제, 둘째 문제는 내 자료로 문제 만들기
  onNext: () => void;
  // 근거 카드 → 그 자료의 그 쪽
  onEvidence: () => void;
}

const OX_TYPES = ["O", "X"] as const;
const NEXT_LABEL = { 1: "다음 문제", 2: "내 자료로 문제 만들기" } as const;
const noop = () => {};

// 피그마 F-2 ~ F-5. 답하기 전에는 아래 버튼이 없고, 답하면 결과와 버튼이 아래 시트에 나온다
export function QuestionScreen({
  material,
  n,
  answer,
  onAnswer,
  onNext,
  onEvidence,
}: QuestionScreenProps) {
  const question = questionOf(material, n);
  const graded = answer !== null;
  const correct = graded && isCorrect(question, answer);
  // 접힌 시트 높이만큼 본문 아래를 비운다. 시트는 제자리이고 본문만 스크롤된다
  const [sheetHeight, setSheetHeight] = useState(0);
  const frame = useBodyFrame(graded ? sheetHeight : 0);
  const { lowLandscape } = frame.layout;
  // 이 섹션만의 OX 크기 기준은 폭과 높이를 같이 본다 (공통 규칙 표에 없다)
  const window = useWindowDimensions();
  const oxHeight = oxSize(window.width, window.height);

  const round: Round<Answer> = graded
    ? { status: "graded", selected: answer, answer: question.answer }
    : { status: "answering", selected: null };
  // 맞혔을 때는 시트가 정답이라고 말해 주어 맞힌 칸에 "정답" 을 적지 않는다 (피그마 이 섹션 규칙)
  const showResult = (value: Answer) => !(correct && value === answer);

  return (
    <View style={styles.screen}>
      <ScrollView
        // iOS 유리 머리줄 밑에서 시작하는 내용을 머리줄 높이만큼 내린다 (갤러리 화면과 같다)
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={frame.styles.body}
      >
        <View style={frame.styles.column}>
          <Question
            question={question.text}
            progress={{ current: n, total: QUESTION_COUNT }}
            size={frame.layout.questionSize}
            layout={lowLandscape ? "inline" : "stacked"}
          />
          {question.kind === "ox" ? (
            <View style={[styles.row, oxHeight === OX_HEIGHT.large && styles.oxLarge]}>
              {OX_TYPES.map((type) => (
                <OXOption
                  key={type}
                  type={type}
                  state={optionState(type, round)}
                  size={oxHeight === OX_HEIGHT.large ? "medium" : "small"}
                  showResult={showResult(type)}
                  onPress={() => onAnswer(type)}
                />
              ))}
            </View>
          ) : (
            // 높이가 낮은 가로 화면은 보기 두 줄 (2열)
            <View style={lowLandscape ? styles.grid : styles.list}>
              {question.choices.map((label, i) => (
                <View key={label} style={lowLandscape && styles.cell}>
                  <ChoiceOption
                    number={i + 1}
                    label={label}
                    state={optionState(i + 1, round)}
                    showResult={showResult(i + 1)}
                    onPress={() => onAnswer(i + 1)}
                  />
                </View>
              ))}
            </View>
          )}
          {graded && (
            <EvidenceCard
              source={pdfName(MATERIALS[material])}
              evidence={question.evidence}
              onPress={onEvidence}
            />
          )}
        </View>
      </ScrollView>
      {graded && (
        // 펼칠 내용 (해설) 이 없어 접힌 채로만 쓴다
        <QuizSheet
          expanded={false}
          onExpandedChange={noop}
          handle={false}
          result={correct ? "correct" : "wrong"}
          actions={{ primary: { label: NEXT_LABEL[n], onPress: onNext } }}
          onCollapsedLayout={setSheetHeight}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  row: { flexDirection: "row", gap: SPACING["12"] },
  // 큰 OX 칸 높이 240 (Medium 칸이 줄 높이를 따른다)
  oxLarge: { height: OX_HEIGHT.large },
  list: { gap: SPACING["12"] },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING["12"] },
  // 두 칸이 한 줄을 반씩. 기준 폭을 반보다 작게 두고 늘려 사이 간격을 뺀 폭을 나눈다
  cell: { flexBasis: "40%", flexGrow: 1 },
});
