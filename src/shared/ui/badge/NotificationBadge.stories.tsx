import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { SPACING } from "../../constants/theme";
import { NotificationBadge } from "./NotificationBadge";

// 피그마 Badge 문서 (163:1003) 의 소개와 알림 표시 절, 세트 Badge/Notification (163:1095) 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `상태나 개수를 짧게 붙여 알려주는 표시입니다. 누를 수 없습니다. 누르는 선택지는 Chip을 씁니다.

### 알림 표시

- **Dot**: 새 소식이 있다는 것만 알릴 때 아이콘이나 글자 옆에 붙입니다.
- **Count**: 개수를 알려야 할 때 씁니다. 99를 넘으면 99+로 씁니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

새 소식 표시. Dot 8 · Count 20(99 넘으면 99+). 빨강(status/negative/normal)`;

const styles = StyleSheet.create({
  frame: { padding: SPACING["16"], alignItems: "flex-start" },
});

// props 가 유니온 (Dot 에는 count 가 없다) 이라 Controls 는 두 값으로 받아 render 에서 고른다
interface NotificationArgs {
  type: "dot" | "count";
  count: number;
}

// 크기 속성이 없어 story 하나다. Controls 로 모든 props 를 바꿔 보고 눌러 본다 (사람 결정 2026-12-07, docs/ai/plan/36.md 7회차). 처음 값은 피그마 기본 variant (Type=Dot. Count 의 숫자 기본값은 피그마 Count 속성의 3)
const meta = {
  title: "Components/NotificationBadge",
  component: NotificationBadge,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  args: { type: "dot", count: 3 },
  argTypes: {
    type: { control: "inline-radio", options: ["dot", "count"] },
    // 99 를 넘으면 99+ 로 그린다
    count: { control: "number", if: { arg: "type", eq: "count" } },
  },
  render: ({ type, count }) =>
    type === "count" ? (
      <NotificationBadge type="count" count={count} />
    ) : (
      <NotificationBadge type="dot" />
    ),
} satisfies Meta<NotificationArgs>;

export default meta;

export const Default: StoryObj<NotificationArgs> = {};
