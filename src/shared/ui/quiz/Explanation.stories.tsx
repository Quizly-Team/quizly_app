import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { LAYOUT, SPACING } from "../../constants/theme";
import { Explanation } from "./Explanation";

// 피그마 Quiz / Explanation 문서 (234:1978) 와 세트 (234:1977, 234:1946) 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `채점 후 보여주는 해설입니다. 결과 한 줄 아래에 정답이 왜 정답인지, 틀렸을 때는 내가 고른 답이 왜 틀렸는지를 이어서 보여줍니다.

### 종류

- **Wrong**: 틀렸을 때입니다. 틀렸어요 아래에 정답 단락과 내 답 단락이 차례로 붙습니다.
- **Correct**: 맞혔을 때입니다. 정답이에요 아래에 정답 단락만 붙습니다.

### 단락

- **Answer**: 정답 보기의 단락입니다. 파란 번호 + 보기 내용을 제목으로, 왜 정답인지 씁니다.
- **Mine**: 내가 고른 오답의 단락입니다. 빨간 번호 + 보기 내용을 제목으로, 왜 틀렸는지 씁니다.

### 속성

- **번호**: 보기 번호를 넣습니다. OX 문제는 O · X를 넣습니다.
- **제목**: 보기 내용을 그대로 씁니다. 왼쪽 보기와 같은 번호 · 같은 색이라 바로 이어서 읽힙니다.
- **내용**: 해설 본문입니다. 길면 줄이 아래로 늘어납니다.

### 사용

- **위치**: 가로 화면은 Layout/Panel 내용 자리에, 세로 화면은 보기 아래 Panel에 넣습니다.
- **색**: 빨강 · 파랑은 결과 한 줄과 번호에만 쓰고, 본문은 회색 글자로 둡니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. 나타날 때 위에서부터 펼쳐진다 (피그마에 없는 움직임, Accordion 과 같은 용수철).

채점 후 해설. 결과 한 줄(아이콘 + 틀렸어요 / 정답이에요) → 구분선 → 정답 단락 → (틀렸을 때) 내 답 단락. 가로는 Layout/Panel 내용 자리, 세로는 보기 아래 Panel에 넣음. 단락 글자는 안쪽 Item에서 바꿈

해설 단락 하나. Answer = 정답 보기(파란 번호), Mine = 내가 고른 오답(빨간 번호). 번호 · 보기 내용 · 해설을 바꿔 씀. OX는 번호 자리에 O · X`;

// 두 단락의 번호, 제목, 본문을 Controls 에서 바로 바꾸도록 펼친다. Correct 면 내 답 칸은 쓰이지 않는다
interface ExplanationArgs {
  result: "correct" | "wrong";
  answerMarker: string;
  answerTitle: string;
  answerBody: string;
  mineMarker: string;
  mineTitle: string;
  mineBody: string;
}

const styles = StyleSheet.create({
  // 가로 화면의 Layout/Panel 내용 자리 폭 (패널 420 - 좌우 24)
  frame: { padding: SPACING["24"], maxWidth: LAYOUT.panel },
});

// 크기 속성이 없어 story 하나다. 누르는 곳이 없어 Controls 로 바꾼다. 결과를 바꾸면 새로 펼친다. 처음 값은 피그마 기본 variant (Result=Wrong)
const meta = {
  title: "Components/Explanation",
  // component 를 두지 않는다. 결과마다 props 모양이 갈리는 유니온이라 펼친 args 와 맞지 않는다
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: DOCS } },
    // 처음 펼치는 용수철이 멈춘 뒤에 찍는다
    chromatic: { delay: 500 },
  },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  args: {
    result: "wrong",
    answerMarker: "4",
    answerTitle: "포도당",
    answerBody:
      "포도당은 캘빈 회로(암반응)에서 만들어집니다. 명반응은 ATP, NADPH, 산소를 만듭니다.",
    mineMarker: "3",
    mineTitle: "산소",
    mineBody: "산소는 명반응에서 물이 분해되며 만들어집니다.",
  },
  argTypes: { result: { control: "inline-radio", options: ["correct", "wrong"] } },
  render: ({ result, ...p }) => {
    const answer = { marker: p.answerMarker, title: p.answerTitle, body: p.answerBody };
    const mine = { marker: p.mineMarker, title: p.mineTitle, body: p.mineBody };
    return result === "correct" ? (
      <Explanation key={result} result={result} answer={answer} />
    ) : (
      <Explanation key={result} result={result} answer={answer} mine={mine} />
    );
  },
} satisfies Meta<ExplanationArgs>;

export default meta;

export const Default: StoryObj<ExplanationArgs> = {};
