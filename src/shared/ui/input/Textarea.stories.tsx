import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { Textarea, type TextareaProps } from "./Textarea";

// 피그마 Input / Textarea 문서 프레임 (101:518) 의 소개, 크기, 상태, 속성 글과 세트 (99:638) 설명을 옮겼다. 가운뎃점도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `여러 줄 입력 칸입니다. 문제를 만들 학습 내용처럼 긴 글을 입력할 때 쓰고, 오른쪽 아래에 글자 수를 보여줍니다.

### 크기

- **Medium**: 기본 크기입니다. 패널 · 팝업 안처럼 좁은 자리에 씁니다. 글자 16
- **Large**: 문제 만들기처럼 긴 글을 쓰는 것이 화면의 핵심일 때 씁니다. 글자 18

### 상태

- **기본**: 내용이 늘어나면 칸도 아래로 늘어나고, 일정 높이를 넘으면 안에서 스크롤됩니다.
- **입력 중**: 테두리가 진해집니다.
- **오류**: 글자 수를 넘으면 테두리와 글자 수가 빨간색으로 바뀝니다.
- **비활성**: 입력할 수 없을 때는 회색 면으로 바뀝니다.

### 속성

- **글자 수**: 오른쪽 아래 글자 수를 켜고 끌 수 있습니다. 예) 0/2,000
- **라벨 · 도움말**: 칸 위 라벨과 아래 도움말을 켜고 끌 수 있습니다.

### 피그마 세트 설명

여러 줄 입력 칸. 문제를 만들 학습 내용처럼 긴 글을 입력할 때 씁니다. 오른쪽 아래에 글자 수를 보여줍니다.`;

const NOTE =
  "> Storybook 안내: 글자 수는 maxLength 를 주면 켜지고 비우면 꺼집니다. maxLength 를 작게 두고 쳐 보면 넘는 순간 오류 모양이 됩니다.";

const styles = StyleSheet.create({
  // 피그마 칸 폭 320 을 넘지 않게 둔다
  frame: { padding: SPACING["16"], maxWidth: SPACING["80"] * 4 },
});

// 글은 state 가 쥔다 (Textfield story 와 같은 까닭)
function Typing({ onType, ...args }: TextareaProps & { onType: (value: string) => void }) {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);
  return (
    <Textarea
      {...args}
      value={value}
      onChangeText={(text) => {
        setValue(text);
        onType(text);
        args.onChangeText(text);
      }}
    />
  );
}

const meta = {
  title: "Components/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: `${NOTE}\n\n${DOCS}` } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  // 피그마 기본 variant (Filled=False, State=Default, Show Counter 켬, Count 0/2,000)
  args: {
    label: "라벨",
    placeholder: "정리한 내용을 붙여넣거나 입력해 주세요",
    value: "",
    maxLength: 2000,
    disabled: false,
    onChangeText: fn(),
  },
  argTypes: { size: { table: { disable: true } } },
  render: function Render(args) {
    const [, updateArgs] = useArgs<TextareaProps>();
    return <Typing {...args} onType={(value) => updateArgs({ value })} />;
  },
} satisfies Meta<TextareaProps>;

export default meta;

type Story = StoryObj<TextareaProps>;

export const Medium: Story = { args: { size: "medium" } };

export const Large: Story = { args: { size: "large" } };
