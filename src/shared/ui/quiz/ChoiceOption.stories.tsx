import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { LAYOUT, SPACING } from "../../constants/theme";
import { ChoiceOption, type ChoiceOptionProps } from "./ChoiceOption";
import type { OptionState } from "./optionState";

// 피그마 Quiz / Choice Option 문서 (213:1416) 와 세트 (212:1432) 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `객관식 문제의 보기 한 줄입니다. 고르면 고른 상태로 표시되고, 답안 보기를 누르면 결과를 색 테두리와 오른쪽 표시로 알려줍니다.

### 상태

- **기본**: 번호와 보기 내용이 보입니다.
- **Hover**: 웹에서 마우스를 올리면 옅은 회색 면이 깔립니다.
- **눌림**: 누르는 동안 더 진한 회색 면이 깔리고, 손을 떼면 고른 상태가 됩니다.
- **비활성**: 누를 수 없을 때 글자가 옅어집니다. 예) 시간 종료
- **Selected**: 고른 보기입니다. 옅은 회색 면 · 테두리와 진한 번호로 표시하고, 답안 보기를 누르면 채점 결과로 바뀝니다. 다른 보기를 누르면 고른 것이 옮겨갑니다.

### 채점 후

- **Correct**: 정답인 보기입니다. 맞혔을 때와, 틀린 뒤 정답을 알려줄 때 모두 씁니다. 파란 테두리와 정답 표시가 붙습니다. 맞혔을 때 바텀 시트가 정답이라고 말해 주면 정답 표시는 끕니다.
- **Wrong**: 내가 고른 오답입니다. 빨간 테두리와 내 답 표시가 붙습니다.
- **Dimmed**: 채점 뒤 나머지 보기입니다. 글자를 흐리게 해 정답과 내 답이 먼저 보이게 합니다.

### 속성

- **번호**: 1부터 차례로 넣습니다. 보기가 5개인 문제도 같은 모양으로 씁니다.
- **크기**: Medium(높이 64)이 기본입니다. 휴대폰을 가로로 눕혀 화면이 낮을 때는 Small(56)로 보기를 2열로 놓습니다. 글자 크기는 같고 위아래 여백만 줄어듭니다.
- **보기 내용**: 길면 여러 줄로 늘어나고, 번호와 결과 표시는 세로 가운데에 맞춰집니다.
- **결과 표시 끄기**: Show Result로 정답, 내 답 표시를 켜고 끕니다. 기본은 켬입니다. 바텀 시트가 정답이라고 말해 주는 화면에서 맞힌 보기만 끕니다. 틀렸을 때와 시트가 없는 화면에서는 켭니다.

### 사용

- **배치**: 보기 사이를 12만큼 띄워 세로로 쌓고, 폭은 글 블록에 맞춰 꽉 채웁니다.
- **결과 표시**: 면 색은 바꾸지 않고 테두리 · 번호 · 오른쪽 표시로만 결과를 알립니다. 색만으로 구분하지 않도록 정답 · 내 답 글자를 함께 둡니다. 맞혔을 때 표시를 끄는 화면에서는 바텀 시트의 글이 그 역할을 합니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

객관식 보기 한 줄. 고르면 Selected(고른 상태, 채점 전 — 옅은 회색 면 · 테두리 + 진한 번호) → 헤더의 답안 보기를 누르면 그 문제만 채점: Correct = 정답(맞힌 보기 · 틀렸을 때 정답 공개 모두), Wrong = 내가 고른 오답, Dimmed = 나머지. 색 테두리 + 오른쪽 아이콘 · 글자, 면 색은 바꾸지 않음. 보기 4~5개 크기 — Medium 64(기본) · Small 56(높이가 낮은 가로 화면, 보기 2열)

Show Result를 끄면 정답, 내 답 표시가 숨겨짐. 바텀 시트가 정답이라고 말해 주는 화면에서 맞힌 보기에만 끔. 틀렸을 때와 시트가 없는 화면에서는 켬.`;

const STATES: OptionState[] = ["default", "selected", "correct", "wrong", "dimmed", "disabled"];

const styles = StyleSheet.create({
  // 폭은 글 블록을 채운다 (피그마). 읽기 좋은 폭 안에 둔다
  frame: { padding: SPACING["32"], maxWidth: LAYOUT["readable-max"] },
});

// 그림은 state 가 쥔다. Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던지므로 state 는 이 컴포넌트가 쥔다 (Radio story 와 같다)
function Pick({ onPick, ...args }: ChoiceOptionProps & { onPick: () => void }) {
  const [state, setState] = useState(args.state);
  // Controls 에서 state 를 바꾸면 그림도 따라간다. 채점 결과로 바꾸면 색이 옮겨 가는 움직임이 보인다
  useEffect(() => setState(args.state), [args.state]);
  return (
    <ChoiceOption
      {...args}
      state={state}
      onPress={() => {
        // 누르면 고른 상태가 된다. 보기 하나라 다시 눌러도 고른 채다
        setState("selected");
        onPick();
        args.onPress();
      }}
    />
  );
}

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꿔 보고 눌러 본다. 처음 값은 피그마 기본 variant (Size=Medium, State=Default)
const meta = {
  title: "Components/ChoiceOption",
  component: ChoiceOption,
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
    number: 1,
    label: "보기 내용",
    state: "default",
    showResult: true,
    onPress: fn(),
  },
  argTypes: {
    state: { control: "select", options: STATES },
    // 크기는 story 마다 정해 둔다
    size: { table: { disable: true } },
  },
  // 누르면 Controls 의 state 도 같이 바꾼다. onPress 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<ChoiceOptionProps>();
    return <Pick {...args} onPick={() => updateArgs({ state: "selected" })} />;
  },
} satisfies Meta<typeof ChoiceOption>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Medium: Story = { args: { size: "medium" } };

export const Small: Story = { args: { size: "small" } };
