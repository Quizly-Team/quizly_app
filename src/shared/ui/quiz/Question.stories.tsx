import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { LAYOUT, SPACING } from "../../constants/theme";
import { Question, type QuestionProps } from "./Question";

// 피그마 Quiz / Question 문서 (305:2069) 와 세트 (366:2495) 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `문제 화면 맨 위 묶음입니다. 진행 알약과 문제 글이 이어지고, 그 아래로 보기를 붙입니다. 태블릿은 Large, 휴대폰은 Medium을 씁니다.

### 구성

- **진행 알약**: 몇 번째 문제인지 알려 주는 Quiz/Progress입니다. 문제 글 위에 둡니다. 높이가 낮은 가로 화면에서는 문제 글 앞에 둡니다.
- **문제 글**: 문제 내용입니다. 길면 줄이 아래로 늘어납니다.

### 속성

- **문제 글과 알약**: Question으로 문제 글을 바꿔 씁니다. 알약 글자는 속성 패널의 Quiz/Progress 항목에서 바꾸고, Show Progress로 알약을 끕니다.
- **크기**: Large는 태블릿, Medium은 휴대폰에서 씁니다. 문제 글은 Large 22, Medium 20 세미볼드입니다. 보기 글(18)보다 크고 굵게 두어 문제와 보기가 구분되게 합니다.
- **배치**: Stacked는 알약이 문제 글 위에 옵니다(기본). Inline은 알약이 문제 글 앞에 옵니다. 높이가 낮은 가로 화면에서 씁니다.

### 사용

- **위치**: 문제 영역 맨 위, Header 바로 아래에 둡니다.
- **보기와 간격**: 문제 머리 아래 보기 목록은 24만큼 띄워 붙입니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. 코드는 Show Progress 를 따로 두지 않고 진행 숫자를 주지 않으면 알약을 끈다.

문제 머리. 진행 알약(Quiz/Progress) + 문제 글. 아래에 보기 목록을 24 띄워 붙임.
Layout — Stacked: 알약이 문제 글 위(기본). Inline: 알약이 문제 글 앞, 높이가 낮은 가로 화면에서 씀. 문제가 두 줄이면 둘째 줄은 알약 뒤에서 시작.
Show Progress: 알약 켜기, 끄기(기본 켜짐). 알약 글자는 속성 패널의 Quiz/Progress 항목에서 바꿈.
크기 — Large: 태블릿(문제 글 22). Medium: 휴대폰(문제 글 20 세미볼드).`;

// 피그마 Show Progress 를 Controls 에서 켜고 끄도록 펼친다
type QuestionArgs = Omit<QuestionProps, "progress"> & {
  showProgress: boolean;
  current: number;
  total: number;
};

const styles = StyleSheet.create({
  frame: { padding: SPACING["32"], maxWidth: LAYOUT["readable-max"] },
});

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꾼다. 누르는 곳이 없다. 처음 값은 피그마 기본 variant (Layout=Stacked, Show Progress 켬)
const meta = {
  title: "Components/Question",
  component: Question,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  args: {
    question: "광합성 명반응에서 만들어지지 않는 것은?",
    layout: "stacked",
    showProgress: true,
    current: 4,
    total: 20,
  },
  argTypes: {
    layout: { control: "inline-radio", options: ["stacked", "inline"] },
    size: { table: { disable: true } },
  },
  render: ({ showProgress, current, total, ...args }) => (
    <Question {...args} progress={showProgress ? { current, total } : undefined} />
  ),
} satisfies Meta<QuestionArgs>;

export default meta;

type Story = StoryObj<QuestionArgs>;

export const Large: Story = { args: { size: "large" } };

export const Medium: Story = { args: { size: "medium" } };
