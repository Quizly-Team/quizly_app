import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { CheckMark, type CheckMarkProps } from "./CheckMark";

// 피그마 Control / Check Mark 문서 (98:600) 와 세트 (98:370) 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `박스 없이 체크만 있는 선택 표시입니다. 테두리 상자가 부담스러운 목록에서 완료 · 선택 여부를 가볍게 보여줍니다.

### 언제 쓰나요

- **가벼운 선택 표시**: 예) 목록에서 고른 항목, 다 푼 문제 표시
- **여러 개 고르기**: 명확한 선택이 필요하면 Checkbox를 씁니다.

### 상태 · 속성

- **선택**: 선택하면 초록 체크, 선택 안 됨은 옅은 회색 체크입니다.
- **누르는 영역**: 체크 주변으로 동그랗게 넓게 잡혀 있습니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

박스 없이 체크만 있는 선택 표시. 테두리 상자가 부담스러운 목록에서 완료 · 선택 여부를 가볍게 보여줍니다.

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.`;

const styles = StyleSheet.create({
  // 누름 면과 번진 터치가 캔버스 밖으로 잘리지 않게 띄우고, 늘어나지 않게 왼쪽에 둔다
  frame: { padding: SPACING["16"], alignItems: "flex-start" },
});

// 그림은 state 가 쥔다. Docs 의 Stories 칸은 처음 args 로만 다시 그려서 args 만 바꾸면 눌러도 그림이 안 바뀐다.
// Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던지므로 state 는 이 컴포넌트가 쥔다 (Checkbox story 와 같다)
function Toggle({ onToggle, ...args }: CheckMarkProps & { onToggle: (checked: boolean) => void }) {
  const [checked, setChecked] = useState(args.checked);
  // Controls 에서 checked 를 바꾸면 그림도 따라간다
  useEffect(() => setChecked(args.checked), [args.checked]);
  return (
    <CheckMark
      {...args}
      checked={checked}
      onPress={() => {
        setChecked(!checked);
        onToggle(!checked);
        args.onPress();
      }}
    />
  );
}

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꿔 보고 눌러 본다. 처음 값은 피그마 기본 variant (Size=Medium, Checked=True, Disable=False)
const meta = {
  title: "Components/CheckMark",
  component: CheckMark,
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
    checked: true,
    disabled: false,
    accessibilityLabel: "체크 표시",
    onPress: fn(),
  },
  // 크기는 story 마다 고정이라 Controls 와 Docs 표에서 뺀다
  argTypes: { size: { table: { disable: true } } },
  // 누르면 Controls 의 checked 도 같이 바꾼다. onPress 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<CheckMarkProps>();
    return <Toggle {...args} onToggle={(checked) => updateArgs({ checked })} />;
  },
} satisfies Meta<typeof CheckMark>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Medium: Story = { args: { size: "medium" } };

export const Small: Story = { args: { size: "small" } };
