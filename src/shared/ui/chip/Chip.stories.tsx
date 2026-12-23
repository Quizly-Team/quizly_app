import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { ICONS } from "../icon/Icon";
import { Chip, type ChipProps } from "./Chip";

// 피그마 Chip 문서 프레임 (95:391) 의 소개, 언제 쓰나요, 크기, 상태와 속성과 세트 (95:389) 설명을 옮겼다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DESCRIPTION = `고르는 요소입니다. 문제 유형, 정렬, 필터처럼 하나 또는 여러 개를 선택할 때 씁니다. 버튼(행동)과 헷갈리지 않도록 동그란 알약 모양이고, 선택하면 진한 면으로 바뀝니다.

### 언제 쓰나요

- **여러 개 고르기**: 문제 유형처럼 여러 개를 함께 고를 때. 예) OX · 객관식 · 주관식
- **하나 고르기**: 정렬 · 보기 방식처럼 하나만 고를 때. 예) 전체 · 날짜순 · 주제순
- **누르면 바로 실행**: 칩이 아니라 버튼을 씁니다.

### 크기

- **Small**: 조밀한 목록 안처럼 좁은 자리
- **Medium**: 정렬 · 필터 줄
- **Large**: 태블릿에서 손가락으로 고르는 선택지. 예) 문제 유형 선택

### 상태 · 속성

- **선택**: 선택 안 됨은 테두리만, 선택됨은 진한 면입니다. 다크 모드에서는 흰 면으로 바뀝니다.
- **아이콘**: 글자 왼쪽 · 오른쪽에 아이콘을 켤 수 있습니다. 예) 필터 칩 오른쪽 ▾

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

고르는 요소입니다. 문제 유형 · 정렬 · 필터처럼 하나 또는 여러 개를 선택할 때 씁니다. 선택하면 진한 면(라이트 검정 · 다크 흰색)으로 바뀝니다.

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.`;

const ICON_NAMES = Object.keys(ICONS);

const styles = StyleSheet.create({
  // 번진 터치가 캔버스 밖으로 잘리지 않게 띄우고, 늘어나지 않게 왼쪽에 둔다
  canvas: { padding: SPACING["16"], alignItems: "flex-start" },
});

// 그림은 state 가 쥔다. Docs 의 Stories 칸은 처음 args 로만 다시 그려서 args 만 바꾸면 눌러도 그림이 안 바뀐다.
// Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던지므로 state 는 이 컴포넌트가 쥔다
function Toggle({ onToggle, ...args }: ChipProps & { onToggle: (selected: boolean) => void }) {
  const [selected, setSelected] = useState(args.selected);
  // Controls 에서 selected 를 바꾸면 그림도 따라간다
  useEffect(() => setSelected(args.selected), [args.selected]);
  return (
    <Chip
      {...args}
      selected={selected}
      onPress={() => {
        setSelected(!selected);
        onToggle(!selected);
        args.onPress();
      }}
    />
  );
}

const meta = {
  title: "Components/Chip",
  component: Chip,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DESCRIPTION } } },
  // 피그마 기본 variant (Size=Small, Selected=False, State=Default) 와 기본 Label. 크기는 story 가 정한다. onPress 는 Actions 패널에 찍힌다
  args: {
    label: "칩",
    selected: false,
    disabled: false,
    onPress: fn(),
  },
  argTypes: {
    // 크기는 story 마다 고정이라 Controls 와 Docs 표에서 뺀다
    size: { table: { disable: true } },
    iconLeft: { control: "select", options: ICON_NAMES },
    iconRight: { control: "select", options: ICON_NAMES },
  },
  decorators: [
    (Story) => (
      <View style={styles.canvas}>
        <Story />
      </View>
    ),
  ],
  // 누르면 Controls 의 selected 도 같이 바꾼다. onPress 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<ChipProps>();
    return <Toggle {...args} onToggle={(selected) => updateArgs({ selected })} />;
  },
} satisfies Meta<typeof Chip>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기마다 story 하나다. 나머지 props 는 Controls 로 바꾼다 (2026-12-07 사람 결정, docs/ai/plan/30.md 개정 3 추가 3)
export const Small: Story = { args: { size: "small" } };

export const Medium: Story = { args: { size: "medium" } };

export const Large: Story = { args: { size: "large" } };
