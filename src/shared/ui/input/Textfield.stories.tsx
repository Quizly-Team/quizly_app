import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { ICONS } from "../icon/Icon";
import { Textfield, type TextfieldProps } from "./Textfield";

// 피그마 Input / Textfield 문서 프레임 (101:425) 의 소개, 크기, 상태, 속성 글과 세트 (99:525) 설명을 옮겼다. 가운뎃점도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `한 줄 입력 칸입니다. 주제 이름이나 닉네임처럼 짧은 글을 입력할 때 씁니다.

### 크기

- **Medium**: 기본 크기입니다. 패널 · 팝업처럼 여러 칸이 모이는 자리에 씁니다. 높이 48, 글자 16
- **Large**: 화면에 입력 칸이 하나뿐일 때 크게 씁니다. 예) 닉네임 설정. 높이 56, 글자 18

### 상태

- **기본**: 입력 전에는 안내 문구가 옅은 회색으로 보이고, 입력하면 진한 글자로 바뀝니다.
- **입력 중**: 테두리가 진해져 지금 입력하는 칸임을 알려줍니다.
- **오류**: 테두리와 라벨 · 안내 문구가 빨간색으로 바뀝니다.
- **비활성**: 입력할 수 없을 때는 회색 면으로 바뀝니다.

### 속성

- **라벨 · 도움말**: 칸 위 라벨과 아래 도움말을 켜고 끌 수 있습니다.
- **아이콘**: 칸 왼쪽 · 오른쪽에 아이콘을 넣을 수 있습니다. 예) 오른쪽 입력 지우기
- **버튼**: 칸 옆에 버튼을 붙일 수 있습니다. 기본은 회색 버튼이고, 화면의 핵심 동작이면 초록 버튼으로 바꿉니다. 예) 중복 확인 · 적용

### 피그마 세트 설명

한 줄 입력 칸. 주제 이름 · 닉네임처럼 짧은 글을 입력할 때 씁니다.`;

const NOTE =
  "> Storybook 안내: 입력 중 모양은 칸을 눌러 봅니다. 오류는 error 에 글을 넣으면 도움말 자리에 빨간 글로 뜹니다. iconRight 의 clear 는 글이 있을 때 지우기 버튼이 됩니다.";

const styles = StyleSheet.create({
  // 피그마 칸 폭 320 을 넘지 않게 둔다. 좁은 화면에서는 줄어든다
  frame: { padding: SPACING["16"], maxWidth: SPACING["80"] * 4 },
});

// 글은 state 가 쥔다. Docs 의 Stories 칸은 처음 args 로만 다시 그려 args 만 바꾸면 쳐도 글이 안 바뀐다 (Switch story 와 같은 까닭)
function Typing({ onType, ...args }: TextfieldProps & { onType: (value: string) => void }) {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);
  return (
    <Textfield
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
  title: "Components/Textfield",
  component: Textfield,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: `${NOTE}\n\n${DOCS}` } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  // 피그마 기본 variant (Filled=False, State=Default, Show Label 켬, Show Help 끔)
  args: {
    label: "라벨",
    placeholder: "내용을 입력해 주세요",
    value: "",
    disabled: false,
    onChangeText: fn(),
  },
  argTypes: {
    size: { table: { disable: true } },
    iconLeft: { control: "select", options: Object.keys(ICONS) },
    iconRight: { control: "select", options: ["clear", ...Object.keys(ICONS)] },
    button: { control: "object" },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<TextfieldProps>();
    return <Typing {...args} onType={(value) => updateArgs({ value })} />;
  },
} satisfies Meta<TextfieldProps>;

export default meta;

type Story = StoryObj<TextfieldProps>;

// 크기마다 story 하나다. 나머지는 Controls 로 바꾼다
export const Medium: Story = { args: { size: "medium" } };

export const Large: Story = { args: { size: "large" } };
