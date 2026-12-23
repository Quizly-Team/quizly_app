import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { Checkbox, type CheckboxProps } from "./Checkbox";

// 피그마 Control / Checkbox 문서 (98:371) 와 세트 (97:346) 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `여러 개를 함께 고를 수 있는 네모 선택 표시입니다. 선택하면 초록 면에 체크가 들어갑니다.

### 언제 쓰나요

- **여러 개 고르기**: 예) 모의고사에 넣을 문항 특성, 약관 동의
- **적용 시점**: 고른 뒤 완료 · 저장 버튼을 눌러야 적용됩니다.

### 상태 · 속성

- **일부 선택**: 하위 항목 중 일부만 골랐을 때 가로줄로 표시합니다. 예) 전체 선택
- **누르는 영역**: 표시보다 넓게 잡혀 있어 손가락으로 누르기 쉽습니다.
- **비활성**: 누를 수 없을 때는 회색으로 바뀝니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

여러 개를 고를 수 있는 네모 선택 표시. 선택하면 초록 면에 체크가 들어갑니다. 일부만 선택된 상태(Indeterminate)는 가로줄로 표시합니다.

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.`;

const styles = StyleSheet.create({
  // 누름 면과 번진 터치가 캔버스 밖으로 잘리지 않게 띄우고, 늘어나지 않게 왼쪽에 둔다
  frame: { padding: SPACING["16"], alignItems: "flex-start" },
});

// 그림은 state 가 쥔다. Docs 의 Stories 칸은 처음 args 로만 다시 그려서 args 만 바꾸면 눌러도 그림이 안 바뀐다.
// Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던지므로 state 는 이 컴포넌트가 쥔다 (docs/ai/plan/30.md 개정 3 추가 3 비평 반영)
function Toggle({ onToggle, ...args }: CheckboxProps & { onToggle: (checked: boolean) => void }) {
  const [checked, setChecked] = useState(args.checked);
  // Controls 에서 checked 를 바꾸면 그림도 따라간다
  useEffect(() => setChecked(args.checked), [args.checked]);
  return (
    <Checkbox
      {...args}
      checked={checked}
      onPress={() => {
        // 일부 선택에서 누르면 켬이다 (이 story 의 규칙. 컴포넌트는 받은 값만 그린다)
        const next = checked !== true;
        setChecked(next);
        onToggle(next);
        args.onPress();
      }}
    />
  );
}

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꿔 보고 눌러 본다 (사람 결정 2026-12-07, docs/ai/plan/36.md 7회차). 처음 값은 피그마 기본 variant (Size=Medium, State=Unchecked, Disable=False)
const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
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
    accessibilityLabel: "체크박스",
    onPress: fn(),
  },
  argTypes: {
    checked: { control: "inline-radio", options: [false, true, "mixed"] },
    // 크기는 story 마다 정해 둔다
    size: { table: { disable: true } },
  },
  // 누르면 Controls 의 checked 도 같이 바꾼다. onPress 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<CheckboxProps>();
    return <Toggle {...args} onToggle={(checked) => updateArgs({ checked })} />;
  },
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Medium: Story = { args: { size: "medium" } };

export const Small: Story = { args: { size: "small" } };
