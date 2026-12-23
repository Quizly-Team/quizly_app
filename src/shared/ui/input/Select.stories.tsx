import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { Select, type SelectProps } from "./Select";

// 피그마 Input / Select 문서 프레임 (101:597) 의 소개, 언제 쓰나요, 크기, 상태, 속성 글과 세트 (100:493, 100:590, 100:647) 설명을 옮겼다. 가운뎃점도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `목록에서 하나를 고르는 입력 칸입니다. 닫힌 칸(Trigger)을 누르면 목록 창(Menu)이 열리고, 그 안의 한 줄(Option)을 고릅니다.

### 언제 쓰나요

- **고를 항목이 많을 때**: 선택지가 5개를 넘거나 화면 폭이 좁을 때. 예) 정렬, 과목
- **항목이 적을 때**: 2\\~4개면 Radio나 Chip을 씁니다.

### 크기

- **Medium**: 기본 크기입니다. 정렬처럼 목록 위에 작게 놓을 때 씁니다. 높이 48, 글자 16
- **Large**: 설정 화면처럼 입력 칸과 나란히 놓일 때 씁니다. 높이 56, 글자 18

### 상태

- **열림**: 열리면 테두리가 진해지고 화살표가 위로 바뀝니다. 목록 창은 칸 바로 아래 4만큼 띄워 뜹니다.
- **고른 항목**: 목록에서 고른 항목은 글자가 굵어지고 오른쪽에 초록 체크가 붙습니다.
- **오류 · 비활성**: 오류면 테두리와 도움말이 빨간색으로, 고를 수 없으면 회색 면으로 바뀝니다.

### 속성

- **라벨 · 도움말**: 칸 위 라벨과 아래 도움말을 켜고 끌 수 있습니다.

### 피그마 세트 설명

- **Select/Trigger**: 목록에서 하나를 고르는 칸(닫힌 상태). 누르면 Select/Menu가 열립니다.
- **Select/Option**: Select/Menu 안의 한 줄. 고른 항목은 글자가 굵어지고 오른쪽에 초록 체크가 붙습니다.
- **Select/Menu**: Select를 누르면 열리는 목록 창. Select/Option을 담고, 항목이 많으면 안에서 스크롤됩니다.`;

const NOTE =
  "> Storybook 안내: 칸을 누르면 목록이 열리고 항목을 누르면 value 가 바뀝니다. options 는 Controls 의 JSON 으로 바꿉니다.";

// 피그마 Select/Menu 예시 항목
const SORTS = [
  { value: "latest", label: "최신순" },
  { value: "oldest", label: "오래된순" },
  { value: "accuracy", label: "정답률 낮은순" },
  { value: "count", label: "문제 수 많은순" },
];

type Props = SelectProps<string>;

const styles = StyleSheet.create({
  // 피그마 칸 폭 320 을 넘지 않게 두고 아래에 목록이 펼쳐질 자리를 둔다
  frame: { padding: SPACING["16"], maxWidth: SPACING["80"] * 4, minHeight: SPACING["80"] * 4 },
});

// 고른 값은 state 가 쥔다 (Switch story 와 같은 까닭)
function Picking({ onPick, ...args }: Props & { onPick: (value: string) => void }) {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);
  return (
    <Select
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
  title: "Components/Select",
  component: Select,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: `${NOTE}\n\n${DOCS}` } } },
  decorators: [
    (Story) => (
      <SafeAreaProvider>
        <View style={styles.frame}>
          <Story />
        </View>
      </SafeAreaProvider>
    ),
  ],
  // 피그마 기본 variant (Filled=False, State=Default)
  args: {
    label: "라벨",
    placeholder: "선택해 주세요",
    options: SORTS,
    value: null,
    disabled: false,
    onChange: fn(),
  },
  argTypes: { size: { table: { disable: true } } },
  render: function Render(args) {
    const [, updateArgs] = useArgs<Props>();
    return <Picking {...args} onPick={(value) => updateArgs({ value })} />;
  },
} satisfies Meta<Props>;

export default meta;

type Story = StoryObj<Props>;

export const Medium: Story = { args: { size: "medium" } };

export const Large: Story = { args: { size: "large" } };
