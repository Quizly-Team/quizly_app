import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { Switch, type SwitchProps } from "./Switch";

// 피그마 Control / Switch 문서 프레임 (98:545) 의 소개, 언제 쓰나요, 상태와 속성과 세트 (97:392) 설명을 옮겼다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DESCRIPTION = `켜고 끄는 토글입니다. 켜면 초록, 끄면 회색이며 누르는 즉시 적용됩니다.

### 언제 쓰나요

- **바로 적용되는 설정**: 예) 알림 받기, 해설 자동 펼치기
- **체크박스와 차이**: 체크박스는 저장을 눌러야 적용되고, 스위치는 누르는 즉시 적용됩니다.

### 상태 · 속성

- **비활성**: 누를 수 없을 때는 회색으로 바뀝니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

켜고 끄는 토글. 켜면 초록, 끄면 회색입니다. 누르는 즉시 적용되는 설정에 씁니다.

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.`;

const styles = StyleSheet.create({
  canvas: { padding: SPACING["16"] },
});

// 그림은 state 가 쥔다. Docs 의 Stories 칸은 처음 args 로만 다시 그려서 args 만 바꾸면 눌러도 그림이 안 바뀐다.
// Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던지므로 state 는 이 컴포넌트가 쥔다
function Toggle({ onToggle, ...args }: SwitchProps & { onToggle: (checked: boolean) => void }) {
  const [checked, setChecked] = useState(args.checked);
  // Controls 에서 checked 를 바꾸면 그림도 따라간다
  useEffect(() => setChecked(args.checked), [args.checked]);
  return (
    <Switch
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

const meta = {
  title: "Components/Switch",
  component: Switch,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DESCRIPTION } } },
  // 피그마 기본 variant 의 상태 (Active=False, Disable=False). 크기는 story 가 정한다. onPress 는 Actions 패널에 찍힌다
  args: {
    checked: false,
    disabled: false,
    accessibilityLabel: "스위치",
    onPress: fn(),
  },
  // 크기는 story 마다 고정이라 Controls 와 Docs 표에서 뺀다
  argTypes: { size: { table: { disable: true } } },
  decorators: [
    (Story) => (
      <View style={styles.canvas}>
        <Story />
      </View>
    ),
  ],
  // 누르면 Controls 의 checked 도 같이 바꾼다. onPress 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<SwitchProps>();
    return <Toggle {...args} onToggle={(checked) => updateArgs({ checked })} />;
  },
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기마다 story 하나다. 나머지 props 는 Controls 로 바꾼다 (2026-12-07 사람 결정, docs/ai/plan/30.md 개정 3 추가 3)
export const Medium: Story = { args: { size: "medium" } };

export const Small: Story = { args: { size: "small" } };
