import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { LAYOUT, SPACING } from "../../constants/theme";
import type { OptionState } from "./optionState";
import { OXOption, type OXOptionProps } from "./OXOption";

// 피그마 Quiz / OX Option 문서 (213:1792) 와 세트 (212:1505) 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `OX 문제의 답 칸입니다. O · X 두 칸을 나란히 놓고, 고른 뒤 답안 보기를 누르면 채점 결과를 보여줍니다.

### 종류

- **O**: 맞다고 생각할 때 누르는 칸입니다.
- **X**: 틀리다고 생각할 때 누르는 칸입니다.

### 상태

- **기본**: 회색 기호만 보입니다.
- **Hover · 눌림**: 웹에서 마우스를 올리거나 누르는 동안 회색 면이 깔리고, 손을 떼면 고른 상태가 됩니다.
- **비활성**: 누를 수 없을 때 기호가 옅어집니다.
- **Selected**: 고른 칸입니다. 옅은 회색 면 · 테두리와 진한 기호로 표시하고, 답안 보기를 누르면 채점 결과로 바뀝니다.

### 채점 후

- **Correct**: 정답 칸입니다. 맞혔을 때와, 틀린 뒤 정답을 알려줄 때 모두 씁니다. 파란 테두리 · 파란 기호와 함께 칸 아래쪽에 정답 표시가 붙습니다. 맞혔을 때 바텀 시트가 정답이라고 말해 주면 정답 표시는 끕니다.
- **Wrong**: 내가 고른 오답 칸입니다. 빨간 테두리 · 빨간 기호와 함께 칸 아래쪽에 내 답 표시가 붙습니다.
- **Dimmed**: 맞혔을 때 남은 칸입니다. 기호를 흐리게 합니다.

### 사용

- **배치**: 두 칸의 폭을 똑같이 나눠 나란히 놓고, 사이는 16만큼 띄웁니다.
- **크기**: Medium이 기본입니다(휴대폰 세로 · 태블릿에서 두 칸을 나눠 꽉 채움). 화면이 낮거나 OX 를 작게 쓸 때는 Small(높이 128, 기호 48)을 쓰고, 두 칸이 폭을 나눠 채우거나 200 으로 고정해 가운데에 놓습니다.
- **높이**: 화면에 맞춰 늘려 씁니다. 예) 태블릿 가로 240 · 세로 280
- **결과 글자**: 정답 · 내 답 표시는 칸 아래쪽에 따로 고정해서, 기호는 채점 전후 모두 칸 정중앙에 있습니다.
- **결과 표시 끄기**: Show Result로 정답, 내 답 표시를 켜고 끕니다. 기본은 켬입니다. 바텀 시트가 정답이라고 말해 주는 화면에서 맞힌 칸만 끕니다. 틀렸을 때와 시트가 없는 화면에서는 켭니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

OX 보기 칸. 두 칸을 나란히 놓고 폭을 나눠 씀. 고르면 Selected(옅은 회색 면 · 테두리 + 진한 기호) → 답안 보기를 누르면 채점. 기호는 늘 칸 정중앙, 채점 결과(정답 / 내 답)는 칸 아래쪽 24에 고정. 상태는 객관식 보기와 같음. 높이는 화면에 맞춰 조절 크기 — Medium(기본: 휴대폰 세로 · 태블릿, 두 칸을 나눠 꽉 채움) · Small 높이 128(휴대폰 가로처럼 낮은 화면이나 OX를 작게 쓰는 화면, 기호 48 · 결과 표시 바닥에서 12, 폭은 두 칸을 나눠 채우거나 200으로 고정해 두 장을 가운데)

Show Result를 끄면 정답, 내 답 표시가 숨겨짐. 바텀 시트가 정답이라고 말해 주는 화면에서 맞힌 보기에만 끔. 틀렸을 때와 시트가 없는 화면에서는 켬.`;

const STATES: OptionState[] = ["default", "selected", "correct", "wrong", "dimmed", "disabled"];

const styles = StyleSheet.create({
  // Medium 은 놓이는 줄의 폭을 나눠 채운다. 두 칸 중 하나의 폭 (패널 폭) 에 둔다
  frame: { padding: SPACING["32"], flexDirection: "row", maxWidth: LAYOUT.panel },
});

// 그림은 state 가 쥔다 (ChoiceOption story 와 같다)
function Pick({ onPick, ...args }: OXOptionProps & { onPick: () => void }) {
  const [state, setState] = useState(args.state);
  // Controls 에서 state 를 바꾸면 그림도 따라간다. 채점 결과로 바꾸면 색이 옮겨 가는 움직임이 보인다
  useEffect(() => setState(args.state), [args.state]);
  return (
    <OXOption
      {...args}
      state={state}
      onPress={() => {
        setState("selected");
        onPick();
        args.onPress();
      }}
    />
  );
}

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꿔 보고 눌러 본다. 처음 값은 피그마 기본 variant (Size=Medium, Type=O, State=Default)
const meta = {
  title: "Components/OXOption",
  component: OXOption,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  args: { type: "O", state: "default", showResult: true, onPress: fn() },
  argTypes: {
    type: { control: "inline-radio", options: ["O", "X"] },
    state: { control: "select", options: STATES },
    size: { table: { disable: true } },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<OXOptionProps>();
    return <Pick {...args} onPick={() => updateArgs({ state: "selected" })} />;
  },
} satisfies Meta<typeof OXOption>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Medium: Story = { args: { size: "medium" } };

export const Small: Story = { args: { size: "small" } };
