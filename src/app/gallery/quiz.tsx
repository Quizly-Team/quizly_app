import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { SPACING } from "../../shared/constants/theme";
import { Button } from "../../shared/ui/button/Button";
import { ChoiceOption } from "../../shared/ui/quiz/ChoiceOption";
import { Explanation } from "../../shared/ui/quiz/Explanation";
import { optionState, type Round } from "../../shared/ui/quiz/optionState";
import { OXOption } from "../../shared/ui/quiz/OXOption";
import { Question } from "../../shared/ui/quiz/Question";

const TOTAL = 20;
const CHOICES = ["ATP", "NADPH", "산소", "포도당"];
const CHOICE_ANSWER = 4;
const OX_ANSWER = "O";
const SIZES = ["medium", "small"] as const;

const EXPLAIN = {
  answer: { marker: "4", title: "포도당", body: "포도당은 캘빈 회로에서 만들어집니다." },
  mine: (n: number) => ({
    marker: String(n),
    title: CHOICES[n - 1] ?? "",
    body: "명반응이 만듭니다.",
  }),
};

// 채점 전후를 오가며 눌러 본다. 문제마다 Round 하나다 (optionState)
export default function QuizGallery() {
  const [current, setCurrent] = useState(4);
  const [choice, setChoice] = useState<Round<number>>({ status: "answering", selected: null });
  const [ox, setOx] = useState<Round<"O" | "X">>({ status: "answering", selected: null });

  const pick = (n: number) => setChoice({ status: "answering", selected: n });
  const pickOx = (t: "O" | "X") => setOx({ status: "answering", selected: t });
  const grade = () => {
    setChoice({ ...choice, status: "graded", answer: CHOICE_ANSWER });
    setOx({ ...ox, status: "graded", answer: OX_ANSWER });
  };
  const reset = () => {
    setChoice({ status: "answering", selected: null });
    setOx({ status: "answering", selected: null });
  };
  const isGraded = choice.status === "graded";

  return (
    <GalleryPage>
      <GallerySection title="답안 보기">
        <Button label={isGraded ? "다시 풀기" : "답안 보기"} onPress={isGraded ? reset : grade} />
        <Button
          label="다음 번호"
          variant="outlined"
          onPress={() => setCurrent((current % TOTAL) + 1)}
        />
      </GallerySection>

      <GallerySection title="Question large stacked, ChoiceOption" column>
        <Question
          question="광합성 명반응에서 만들어지지 않는 것은?"
          progress={{ current, total: TOTAL }}
        />
        {SIZES.map((size) => (
          <View key={size} accessibilityRole="radiogroup" style={styles.list}>
            {CHOICES.map((label, i) => (
              <ChoiceOption
                key={label}
                number={i + 1}
                label={label}
                size={size}
                state={optionState(i + 1, choice)}
                onPress={() => pick(i + 1)}
              />
            ))}
          </View>
        ))}
        <ChoiceOption
          number={5}
          label="길어서 여러 줄로 늘어나는 보기입니다. 번호와 결과 표시는 세로 가운데에 맞춰집니다. 폰에서 줄바꿈이 깨지지 않는지 봅니다."
          state={isGraded ? "correct" : "default"}
          onPress={() => {}}
        />
        <ChoiceOption number={6} label="비활성 (시간 종료)" state="disabled" onPress={() => {}} />
        {choice.status === "graded" &&
          (choice.selected === null || choice.selected === CHOICE_ANSWER ? (
            <Explanation result={choice.selected ? "correct" : "wrong"} answer={EXPLAIN.answer} />
          ) : (
            <Explanation
              result="wrong"
              answer={EXPLAIN.answer}
              mine={EXPLAIN.mine(choice.selected)}
            />
          ))}
      </GallerySection>

      <GallerySection title="Question medium inline, OXOption" column>
        <Question
          size="medium"
          layout="inline"
          question="엽록체의 틸라코이드에서 명반응이 일어난다. 두 줄이 되면 둘째 줄은 알약 뒤에서 시작한다."
          progress={{ current, total: TOTAL }}
        />
        <View accessibilityRole="radiogroup" style={styles.oxMedium}>
          {(["O", "X"] as const).map((type) => (
            <OXOption
              key={type}
              type={type}
              state={optionState(type, ox)}
              onPress={() => pickOx(type)}
            />
          ))}
        </View>
        <View accessibilityRole="radiogroup" style={styles.oxSmall}>
          {(["O", "X"] as const).map((type) => (
            <OXOption
              key={type}
              type={type}
              size="small"
              state={optionState(type, ox)}
              onPress={() => pickOx(type)}
            />
          ))}
        </View>
        <View style={styles.oxSmall}>
          <OXOption type="O" size="small" state="disabled" onPress={() => {}} />
          <OXOption type="X" size="small" state="correct" showResult={false} onPress={() => {}} />
        </View>
      </GallerySection>
    </GalleryPage>
  );
}

const styles = StyleSheet.create({
  // 보기 사이 12 (피그마 배치)
  list: { gap: SPACING["12"] },
  // Medium 두 칸은 폭을 나눠 채우고 사이 16. 높이는 놓이는 줄이 정한다 (피그마 예: 태블릿 가로 240)
  oxMedium: { flexDirection: "row", gap: SPACING["16"], height: SPACING["80"] * 3 },
  // Small 두 장은 폭을 늘리지 않고 가운데
  oxSmall: { flexDirection: "row", gap: SPACING["16"], justifyContent: "center" },
});
