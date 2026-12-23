import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { SPACING } from "../../constants/theme";
import { Badge } from "./Badge";

// 피그마 Badge 문서 (163:1003) 의 소개와 크기, 스타일, 색 절, 세트 Badge (163:1091) 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `상태나 개수를 짧게 붙여 알려주는 표시입니다. 누를 수 없습니다. 누르는 선택지는 Chip을 씁니다.

### 크기

- **Large**: 목록 · 카드 안에서 씁니다. 높이 28, 글자 14
- **Small**: 좁은 자리나 글자 옆에 붙일 때 씁니다. 높이 22, 글자 12

### 스타일

- **Subtle**: 옅은 면 + 색 글자. 기본으로 씁니다.
- **Solid**: 진한 면 + 흰 글자. 한 화면에서 가장 중요한 하나에만 씁니다. 예) NEW

### 색

- **Gray**: 개수 · 날짜 · 주제 · 문제 유형처럼 색으로 나눌 필요 없는 정보. 예) 10문제 · OX
- **Primary**: 새로 생긴 것 · 추천. 예) NEW
- **Positive**: 정답 · 완료. 예) 정답
- **Negative**: 오답 · 오류. 예) 오답 3
- **Cautionary**: 확인이 필요한 것. 예) 복습 필요

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

상태·개수 표시(누를 수 없음). Large 28 · Small 22, 모서리 8(알약인 Chip과 구분). Subtle 기본 · Solid는 강조 한 개만`;

const styles = StyleSheet.create({
  frame: { padding: SPACING["16"], alignItems: "flex-start" },
});

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꿔 보고 눌러 본다 (사람 결정 2026-12-07, docs/ai/plan/36.md 7회차). 처음 값은 피그마 기본 variant (Size=Large, Style=Subtle, Color=Gray)
const meta = {
  title: "Components/Badge",
  component: Badge,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  args: { label: "배지", variant: "subtle", color: "gray" },
  argTypes: {
    // 크기는 story 마다 정해 둔다
    size: { table: { disable: true } },
    variant: { control: "inline-radio", options: ["subtle", "solid"] },
    color: {
      control: "inline-radio",
      options: ["gray", "primary", "positive", "negative", "cautionary"],
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Large: Story = { args: { size: "large" } };

export const Small: Story = { args: { size: "small" } };
