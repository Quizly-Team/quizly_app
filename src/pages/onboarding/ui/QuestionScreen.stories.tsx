import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useState } from "react";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { MATERIAL_IDS, type MaterialId, type QuestionNumber } from "../model/content";
import { type Answer, isCorrect, questionOf } from "../model/trial";
import { QuestionScreen, type QuestionScreenProps } from "./QuestionScreen";
import { SCREEN_HEIGHT, SCREEN_MODES, screenFrame } from "./storyFrame";

const DESCRIPTION = `피그마 APP-03 온보딩 체험 문제 화면. 첫 문제는 OX (F-2, F-3), 둘째 문제는 객관식 (F-4, F-5) 이다. 칸을 누르면 바로 채점되고 결과와 버튼이 아래 시트에 나온다. 맞혔을 때는 맞힌 칸에 정답 글자를 적지 않는다. 채점한 답은 바뀌지 않는다. 첫 문제의 다음 문제를 누르면 둘째 문제로 간다. 머리줄의 뒤로와 건너뛰기는 경로가 그린다.`;

type Result = "none" | "correct" | "wrong";

// Controls 의 결과를 답으로 바꾼다. 틀린 답은 정답이 아닌 첫 칸이다
function answerFor(material: MaterialId, n: QuestionNumber, result: Result): Answer | null {
  if (result === "none") return null;
  const question = questionOf(material, n);
  if (result === "correct") return question.answer;
  if (question.kind === "ox") return question.answer === "O" ? "X" : "O";
  return question.answer === 1 ? 2 : 1;
}

type StoryArgs = Omit<QuestionScreenProps, "answer"> & { result: Result };

// 그림은 state 가 쥔다. Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던진다 (Switch story 와 같다)
function Trial({
  result,
  onChange,
  ...args
}: StoryArgs & { onChange: (next: Partial<StoryArgs>) => void }) {
  const [answer, setAnswer] = useState(() => answerFor(args.material, args.n, result));
  // Controls 에서 결과를 바꾸면 그림도 따라간다. 누른 답이 이미 그 결과면 그대로 둔다
  const [shown, setShown] = useState(result);
  if (result !== shown) {
    setShown(result);
    const kept =
      answer !== null &&
      (isCorrect(questionOf(args.material, args.n), answer) ? "correct" : "wrong");
    if (kept !== result) setAnswer(answerFor(args.material, args.n, result));
  }
  return (
    <QuestionScreen
      {...args}
      answer={answer}
      onAnswer={(value) => {
        args.onAnswer(value);
        if (answer !== null) return;
        setAnswer(value);
        const next = isCorrect(questionOf(args.material, args.n), value) ? "correct" : "wrong";
        setShown(next);
        onChange({ result: next });
      }}
      onNext={() => {
        args.onNext();
        if (args.n === 1) onChange({ n: 2, result: "none" });
      }}
    />
  );
}

const meta = {
  title: "Pages/Onboarding/QuestionScreen",
  // 답 대신 결과를 Controls 로 바꾸어 component 를 두지 않는다. 자료와 문제가 바뀌어도 늘 맞는 답이 된다
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: { component: DESCRIPTION },
      story: { inline: false, iframeHeight: SCREEN_HEIGHT },
    },
    chromatic: { modes: SCREEN_MODES },
  },
  decorators: [screenFrame],
  args: {
    material: "photosynthesis",
    n: 1,
    result: "none",
    onAnswer: fn(),
    onNext: fn(),
    onEvidence: fn(),
  },
  argTypes: {
    material: { control: "select", options: MATERIAL_IDS },
    n: { control: "radio", options: [1, 2] },
    result: { control: "radio", options: ["none", "correct", "wrong"] },
  },
  // 누르면 Controls 의 결과와 문제 번호도 같이 바꾼다. 자료나 문제가 바뀌면 처음부터 그린다
  render: function Render(args: StoryArgs) {
    const [, updateArgs] = useArgs<StoryArgs>();
    return <Trial key={`${args.material}-${args.n}`} {...args} onChange={updateArgs} />;
  },
} satisfies Meta<StoryArgs>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
