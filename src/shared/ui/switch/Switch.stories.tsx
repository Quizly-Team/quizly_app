import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { Switch, type SwitchProps } from "./Switch";

// 피그마 Control / Switch 문서 프레임 (98:545) 의 소개, 언제 쓰나요, 상태와 속성과 세트 (97:392) 설명을 옮겼다. 가운뎃점은 쉼표로 바꿨다
const DESCRIPTION = `켜고 끄는 토글입니다. 켜면 초록, 끄면 회색이며 누르는 즉시 적용됩니다.

### 언제 쓰나요

- **바로 적용되는 설정**: 예) 알림 받기, 해설 자동 펼치기
- **체크박스와 차이**: 체크박스는 저장을 눌러야 적용되고, 스위치는 누르는 즉시 적용됩니다.

### 상태, 속성

- **비활성**: 누를 수 없을 때는 회색으로 바뀝니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

켜고 끄는 토글. 켜면 초록, 끄면 회색입니다. 누르는 즉시 적용되는 설정에 씁니다.

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44, Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.`;

const styles = StyleSheet.create({
  canvas: { padding: SPACING["16"] },
});

const meta = {
  title: "Components/Switch",
  component: Switch,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DESCRIPTION } } },
  // 피그마 기본 variant (Size=Medium, Active=False, Disable=False). onPress 는 Actions 패널에 찍힌다
  args: {
    checked: false,
    size: "medium",
    disabled: false,
    accessibilityLabel: "스위치",
    onPress: fn(),
  },
  argTypes: { size: { control: "inline-radio", options: ["medium", "small"] } },
  decorators: [
    (Story) => (
      <View style={styles.canvas}>
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

// 피그마 variant 하나에 story 하나다. 기본에서 바뀌는 속성만 args 로 준다. 눌러도 args 가 그대로라 모양이 바뀌지 않는다
export const Default: Story = {};

export const Active: Story = { args: { checked: true } };

export const Small: Story = { args: { size: "small" } };

export const Disabled: Story = { args: { disabled: true } };

export const DisabledActive: Story = { args: { disabled: true, checked: true } };

export const SmallActive: Story = { args: { size: "small", checked: true } };

export const SmallDisabled: Story = { args: { size: "small", disabled: true } };

export const SmallDisabledActive: Story = {
  args: { size: "small", disabled: true, checked: true },
};

// 눌러서 켜고 끈다. 처음 값은 args.checked 이고 그 뒤 상태는 쓰는 쪽처럼 useState 가 쥔다
function Toggle(args: SwitchProps) {
  const [checked, setChecked] = useState(args.checked);
  return (
    <Switch
      {...args}
      checked={checked}
      onPress={() => {
        setChecked((v) => !v);
        args.onPress();
      }}
    />
  );
}

export const Interactive: Story = {
  // checked 는 누르면 바뀌는 상태라 Controls 에서 뺀다
  argTypes: { checked: { control: false } },
  // 처음 모양이 Default 와 같다. 스냅샷을 늘리지 않는다 (#13)
  parameters: { chromatic: { disableSnapshot: true } },
  render: (args) => <Toggle {...args} />,
};
