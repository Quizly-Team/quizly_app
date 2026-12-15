import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { LAYOUT, SPACING } from "../../constants/theme";
import { ICONS } from "../icon/Icon";
import { ListCell, type ListCellProps } from "./ListCell";

// 피그마 Cell / List 문서 프레임 (139:827) 의 글 절과 세트 (139:931) 설명이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `목록 한 줄입니다. 설정 · 계정 · 퀴즈 목록처럼 같은 모양의 줄을 이어 붙일 때 씁니다.

### 크기

- **Medium**: 제목 한 줄짜리 목록에 씁니다.
- **Large**: 제목 아래 설명까지 두 줄로 보여줄 때 씁니다.

### 상태

- **기본**: 평소 모습입니다.
- **Hover**: 웹에서 마우스를 올렸을 때 옅은 회색 면이 깔립니다.
- **눌림**: 누르는 동안 조금 더 진한 회색 면이 깔립니다.
- **비활성**: 누를 수 없을 때 글자가 옅어집니다.

### 속성

- **앞**: Show Leading을 켜고 Leading Icon으로 아이콘을 고릅니다.
- **뒤**: 값 글자(Value) · 스위치(Switch) · 화살표(Chevron)를 켜고 끕니다. 스위치 상태는 속성 패널에서 바로 바꿉니다.
- **설명**: 제목 아래 설명을 켜고 끌 수 있습니다.
- **구분선**: 줄을 이어 붙일 때 줄 사이 선을 켭니다. 마지막 줄은 끕니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

목록 한 줄. 앞(Show Leading + Leading Icon)에 아이콘, 뒤에 값 글자(Value) · 스위치(Switch) · 화살표(Chevron)를 켜고 끔. 스위치 상태는 속성 패널에서 바로 바꿈. Medium 56 · Large 76`;

const styles = StyleSheet.create({
  // 폭은 놓이는 자리를 채운다 (피그마). 읽기 좋은 폭 안에 둔다
  frame: { padding: SPACING["32"], maxWidth: LAYOUT["readable-max"] },
});

// 스위치 줄의 그림은 state 가 쥔다. Docs 의 Stories 칸은 처음 args 로만 다시 그려서 args 만 바꾸면 눌러도 그림이 안 바뀐다.
// Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던지므로 state 는 이 컴포넌트가 쥔다 (Switch story 와 같다)
function Toggle({ onToggle, ...args }: ListCellProps & { onToggle: (checked: boolean) => void }) {
  const [checked, setChecked] = useState(args.checked);
  // Controls 에서 checked 를 바꾸면 그림도 따라간다
  useEffect(() => setChecked(args.checked), [args.checked]);
  return (
    <ListCell
      {...args}
      checked={checked}
      onPress={() => {
        // 스위치 줄만 켜고 끈다. 스위치가 없는 줄은 onPress 만 부른다
        if (checked !== undefined) {
          setChecked(!checked);
          onToggle(!checked);
        }
        args.onPress();
      }}
    />
  );
}

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꿔 보고 눌러 본다. 처음 값은 피그마 기본 variant (State=Default, Value 와 Chevron 켬, 나머지 끔)
const meta = {
  title: "Components/ListCell",
  component: ListCell,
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
    title: "제목",
    value: "값",
    chevron: true,
    divider: false,
    disabled: false,
    onPress: fn(),
  },
  argTypes: {
    leadingIcon: { control: "select", options: Object.keys(ICONS) },
    // 크기는 story 마다 고정이라 Controls 와 Docs 표에서 뺀다
    size: { table: { disable: true } },
  },
  // 스위치 줄을 누르면 Controls 의 checked 도 같이 바꾼다. onPress 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<ListCellProps>();
    return <Toggle {...args} onToggle={(checked) => updateArgs({ checked })} />;
  },
} satisfies Meta<typeof ListCell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Medium: Story = { args: { size: "medium" } };

export const Large: Story = { args: { size: "large" } };
