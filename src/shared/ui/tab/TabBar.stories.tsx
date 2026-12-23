import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { LAYOUT, SPACING } from "../../constants/theme";
import { TabBar, type TabBarProps } from "./TabBar";

// 피그마 Tab 문서 프레임 (151:881) 의 글 절과 세트 Tab/Bar (151:942), Tab/Item (151:937) 설명이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `같은 화면 안에서 내용을 묶음별로 나눠 보여주는 탭입니다. 예) 문제 모아보기의 전체 · OX · 객관식 · 주관식

### 크기

- **Large**: 태블릿 기본 크기입니다. 글자 18, 높이 52
- **Medium**: 웹이나 패널 안처럼 좁은 자리에 씁니다. 글자 16, 높이 48

### 배치

- **Fill**: 탭이 2\\~3개일 때 폭을 똑같이 나눠 꽉 채웁니다. 세로 화면에서는 4\\~5개까지 씁니다.
- **Hug**: 가로 화면에서 탭이 4개 이상이거나 이름 길이가 제각각일 때 왼쪽부터 놓고, 넘치면 옆으로 넘겨 봅니다.

### 상태

- **선택**: 진한 글자와 아래 막대로 지금 보고 있는 탭을 알려줍니다.
- **기본**: 회색 글자입니다.
- **Hover · 눌림**: 웹에서 마우스를 올리거나 누르는 동안 옅은 회색 면이 깔립니다.
- **비활성**: 누를 수 없을 때 글자가 옅어집니다.

### 속성

- **탭**: 탭 6칸이 들어 있고 Tab 3\\~6을 켜고 꺼서 개수를 맞춥니다(최소 2개). 각 탭의 글자 · 선택 · 알림 점은 속성 패널에서 바로 바꿉니다.
- **아이콘**: 이름 앞에 아이콘을 켤 수 있습니다. 한 탭 묶음 안에서는 모두 켜거나 모두 끕니다.
- **알림 점**: 새로 생긴 내용이 있을 때 이름 옆에 빨간 점을 켭니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

Tab/Bar: 탭 묶음. 탭 6칸이 들어 있고 Tab 3\\~6을 켜고 끔(최소 2개). 각 탭은 속성 패널에서 바로 글자 · 선택 · 아이콘 · 알림 점 · 크기를 바꿈. Fill = 폭 나눠 꽉 채움(가로 2\\~3개 · 세로 4\\~5개까지), Hug = 왼쪽부터 놓고 넘치면 옆으로 넘김

Tab/Item: 탭 한 칸. Large 18/52(태블릿 기본) · Medium 16/48(웹·좁은 자리). 선택 = 진한 글자 + 아래 막대 2(gray/normal)`;

const styles = StyleSheet.create({
  // 피그마 세트의 폭 640 은 그림의 폭이다. 코드는 놓이는 자리를 채우고 읽기 좋은 폭 안에 둔다
  frame: { padding: SPACING["32"], maxWidth: LAYOUT["readable-max"] },
});

// 그림은 state 가 쥔다. Docs 의 Stories 칸은 처음 args 로만 다시 그려서 args 만 바꾸면 눌러도 그림이 안 바뀐다.
// Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던지므로 state 는 이 컴포넌트가 쥔다 (Switch story 와 같다)
function Selectable({ onSelect, ...args }: TabBarProps & { onSelect: (value: string) => void }) {
  const [value, setValue] = useState(args.value);
  // Controls 에서 value 를 바꾸면 그림도 따라간다
  useEffect(() => setValue(args.value), [args.value]);
  return (
    <TabBar
      {...args}
      value={value}
      onChange={(key) => {
        setValue(key);
        onSelect(key);
        args.onChange(key);
      }}
    />
  );
}

const meta = {
  title: "Components/TabBar",
  component: TabBar,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  // 피그마 기본 variant (Layout=Fill, Tab 1~4 켬) 와 예시 카드의 이름, 알림 점이다. 크기는 story 가 정한다
  args: {
    items: [
      { key: "all", label: "전체" },
      { key: "ox", label: "OX" },
      { key: "choice", label: "객관식" },
      { key: "short", label: "주관식", notification: true },
    ],
    value: "all",
    layout: "fill",
    onChange: fn(),
  },
  argTypes: {
    size: { table: { disable: true } },
    layout: { control: "inline-radio", options: ["fill", "hug"] },
  },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  // 누르면 Controls 의 value 도 같이 바꾼다. onChange 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<TabBarProps>();
    return <Selectable {...args} onSelect={(value) => updateArgs({ value })} />;
  },
} satisfies Meta<typeof TabBar>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기마다 story 하나다. 나머지 props 는 Controls 로 바꾼다 (2026-12-07 사람 결정, docs/ai/plan/30.md 개정 3 추가 3)
export const Large: Story = { args: { size: "large" } };

export const Medium: Story = { args: { size: "medium" } };
