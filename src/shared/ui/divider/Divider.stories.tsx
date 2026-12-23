import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { SPACING } from "../../constants/theme";
import { Divider } from "./Divider";

// 피그마 Divider 문서 (139:736) 의 소개와 종류 절, 세트 (139:747) 설명 원문이다. 가운뎃점도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `구분선입니다. 목록 줄 사이나 화면 안의 영역을 나눌 때 씁니다.

### 종류

- **Horizontal**: 목록 줄 사이를 나눕니다.
- **Vertical**: 옆으로 놓인 글자나 버튼 사이를 나눕니다. 예) 날짜 | 문제 수
- **Section**: 큰 덩어리를 두꺼운 회색 띠(12)로 나눕니다. 목록이 화면 끝까지 차는 화면에서 씁니다. 태블릿은 띠 대신 회색 배경 + 흰 카드 묶음을 먼저 씁니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

목록이나 영역 사이를 나누는 선이에요. 가로선 · 세로선, 영역을 크게 나누는 Section이 있어요.`;

const styles = StyleSheet.create({
  frame: { padding: SPACING["16"] },
});

// 크기 속성이 없어 story 하나다. Controls 로 type 을 바꿔 본다 (사람 결정 2026-12-07, docs/ai/plan/36.md 7회차). 처음 값은 피그마 기본 variant (Type=Horizontal)
const meta = {
  title: "Components/Divider",
  component: Divider,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  args: { type: "horizontal" },
  argTypes: { type: { control: "inline-radio", options: ["horizontal", "vertical", "section"] } },
} satisfies Meta<typeof Divider>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
