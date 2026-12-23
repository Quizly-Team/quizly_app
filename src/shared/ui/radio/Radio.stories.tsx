import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { Radio, type RadioProps } from "./Radio";

// 피그마 Control / Radio 문서 (98:470) 와 세트 (97:375) 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `여러 개 중 하나만 고르는 동그란 선택 표시입니다. 선택하면 초록 원 안에 흰 점이 들어갑니다.

### 언제 쓰나요

- **하나만 고르기**: 예) 문제 수 10 · 20 · 30, 난이도
- **선택지가 많을 때**: 5개가 넘으면 Select(드롭다운)를 씁니다.

### 상태 · 속성

- **누르는 영역**: 표시보다 넓게 잡혀 있어 손가락으로 누르기 쉽습니다.
- **비활성**: 누를 수 없을 때는 회색으로 바뀝니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

여러 개 중 하나만 고르는 동그란 선택 표시. 선택하면 초록 원 안에 흰 점이 들어갑니다.

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.`;

const styles = StyleSheet.create({
  // 누름 면과 번진 터치가 캔버스 밖으로 잘리지 않게 띄우고, 늘어나지 않게 왼쪽에 둔다
  frame: { padding: SPACING["16"], alignItems: "flex-start" },
});

// 그림은 state 가 쥔다. Docs 의 Stories 칸은 처음 args 로만 다시 그려서 args 만 바꾸면 눌러도 그림이 안 바뀐다.
// Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던지므로 state 는 이 컴포넌트가 쥔다 (Checkbox story 와 같다)
function Toggle({ onToggle, ...args }: RadioProps & { onToggle: (checked: boolean) => void }) {
  const [checked, setChecked] = useState(args.checked);
  // Controls 에서 checked 를 바꾸면 그림도 따라간다
  useEffect(() => setChecked(args.checked), [args.checked]);
  return (
    <Radio
      {...args}
      checked={checked}
      onPress={() => {
        // 누르면 켜고 끈다. 끄는 움직임을 눌러서 보려는 이 story 의 규칙이다 (사람 결정, docs/ai/plan/45.md Q2). 컴포넌트는 받은 값만 그린다
        setChecked(!checked);
        onToggle(!checked);
        args.onPress();
      }}
    />
  );
}

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꿔 보고 눌러 본다. 처음 값은 피그마 기본 variant (Size=Medium, State=Unchecked, Disable=False)
const meta = {
  title: "Components/Radio",
  component: Radio,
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
    checked: false,
    disabled: false,
    accessibilityLabel: "라디오",
    onPress: fn(),
  },
  // 크기는 story 마다 고정이라 Controls 와 Docs 표에서 뺀다
  argTypes: { size: { table: { disable: true } } },
  // 누르면 Controls 의 checked 도 같이 바꾼다. onPress 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<RadioProps>();
    return <Toggle {...args} onToggle={(checked) => updateArgs({ checked })} />;
  },
} satisfies Meta<typeof Radio>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Medium: Story = { args: { size: "medium" } };

export const Small: Story = { args: { size: "small" } };
