import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { LAYOUT, SPACING } from "../../constants/theme";
import { Segmented, type SegmentedProps } from "./Segmented";

// 피그마 Segmented 문서 프레임 (160:957) 과 세트 (160:1032, 160:1029) 설명 원문이다. 가운뎃점도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DESCRIPTION = `같은 내용을 어떤 기준으로 볼지 바꾸는 버튼 묶음입니다. 2~4개 중 하나를 고릅니다. 예) 일 · 주 · 월, 문제 · 해설

### 크기

- **Large**: 태블릿 기본 크기입니다. 높이 48, 글자 16
- **Medium**: 웹이나 좁은 자리에 씁니다. 높이 40, 글자 14

### 상태

- **선택**: 흰 알약과 얇은 테두리로 지금 보는 기준을 알려줍니다. 다크에서는 트랙보다 어두운 면 + 테두리입니다.
- **기본**: 회색 글자입니다.
- **Hover · 눌림**: 웹에서 마우스를 올리거나 누르는 동안 옅은 회색 면이 깔립니다.
- **비활성**: 누를 수 없을 때 글자가 옅어집니다.

### 속성

- **항목**: 항목 4칸이 들어 있고 Item 3 · Item 4를 켜고 꺼서 2~4개로 씁니다. 태블릿에서는 4개를 넘기지 않습니다. 각 항목의 글자 · 선택은 속성 패널에서 바로 바꿉니다.
- **아이콘**: 이름 앞에 아이콘을 켤 수 있습니다. 예) 목록 보기 · 바둑판 보기

### 사용

- **Tab과 차이**: Tab은 보여주는 내용 묶음을 바꾸고, Segmented는 같은 내용을 어떤 기준으로 볼지만 바꿉니다.
- **폭**: 제목 옆에 붙일 때는 글자에 맞추고, 화면 폭으로 깔 때는 칸을 똑같이 나눕니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

Segmented 묶음. 회색 알약 트랙(fill/alternative) + 안쪽 여백 4. 항목 4칸이 들어 있고 Item 3 · Item 4를 켜고 끔(2~4개). 각 항목은 속성 패널에서 글자 · 선택 · 아이콘을 바꿈. 폭은 놓이는 자리에 맞춰 조절

Segmented 한 칸. 선택 = 흰 알약(background/elevated) + 테두리 line/normal, 그림자 없음. Large 40(트랙 48) · Medium 32(트랙 40)`;

const styles = StyleSheet.create({
  canvas: { padding: SPACING["16"], maxWidth: LAYOUT["readable-max"] },
  // hug 트랙이 세로 묶음에서 늘어나지 않게 한다
  start: { alignItems: "flex-start" },
});

type Props = SegmentedProps<string>;

// 그림은 state 가 쥔다. Docs 의 Stories 칸은 처음 args 로만 다시 그려서 args 만 바꾸면 눌러도 그림이 안 바뀐다 (Switch story 와 같다)
function Picker({ onPick, ...args }: Props & { onPick: (value: string) => void }) {
  const [value, setValue] = useState(args.value);
  // Controls 에서 value 를 바꾸면 그림도 따라간다
  useEffect(() => setValue(args.value), [args.value]);
  return (
    <Segmented
      {...args}
      value={value}
      onChange={(next) => {
        setValue(next);
        onPick(next);
        args.onChange(next);
      }}
    />
  );
}

const meta = {
  title: "Components/Segmented",
  component: Segmented,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DESCRIPTION } } },
  // 피그마 기본 variant (Item 3 켬, Item 4 끔, 첫 칸 선택). onChange 는 Actions 패널에 찍힌다
  args: {
    items: [
      { value: "day", label: "일" },
      { value: "week", label: "주" },
      { value: "month", label: "월" },
    ],
    value: "day",
    width: "fill",
    onChange: fn(),
  },
  argTypes: {
    width: { control: "inline-radio", options: ["fill", "hug"] },
    // 크기는 story 마다 고정이라 Controls 와 Docs 표에서 뺀다
    size: { table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <View style={styles.canvas}>
        <Story />
      </View>
    ),
  ],
  // 누르면 Controls 의 value 도 같이 바꾼다
  render: function Render(args) {
    const [, updateArgs] = useArgs<Props>();
    return (
      <View style={args.width === "hug" && styles.start}>
        <Picker {...args} onPick={(value) => updateArgs({ value })} />
      </View>
    );
  },
} satisfies Meta<typeof Segmented<string>>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기마다 story 하나다. 나머지 props 는 Controls 로 바꾼다 (2026-12-07 사람 결정)
export const Large: Story = { args: { size: "large" } };

export const Medium: Story = { args: { size: "medium" } };
