import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { ICONS } from "../icon/Icon";
import { MenuItem } from "./MenuItem";

// 피그마 Menu/Item 세트 (140:876) 설명과 Menu 문서 프레임 (140:804) 의 종류, 아이콘 글을 옮겼다
const DOCS = `메뉴 한 줄입니다. Menu 안에 넣어 씁니다.

### 종류

- **Normal**: 일반 동작입니다. 예) 수정, 복사
- **Negative**: 삭제처럼 되돌릴 수 없는 동작입니다. 빨간 글자로 맨 아래에 둡니다.

### 아이콘

항목 앞 아이콘을 켜고 끌 수 있습니다. 한 메뉴 안에서는 모두 켜거나 모두 끕니다.

### 크기

줄 높이 48, 글자 16. 줄 전체가 누르는 곳이라 iOS 44, Android 48 하한을 넘습니다.`;

// 피그마 Menu 의 안쪽 폭 (240 - 좌우 4)
const MENU_INNER_WIDTH = 232;

const styles = StyleSheet.create({
  frame: { width: MENU_INNER_WIDTH, margin: SPACING["16"] },
});

const meta = {
  title: "Components/MenuItem",
  component: MenuItem,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  // 피그마 기본 variant (Type=Normal, State=Default, Icon 켬). onPress 는 Actions 에 찍힌다
  args: {
    label: "수정",
    icon: "pencil",
    tone: "normal",
    disabled: false,
    onPress: fn(),
  },
  argTypes: {
    icon: { control: "select", options: Object.keys(ICONS) },
    tone: { control: "inline-radio", options: ["normal", "negative"] },
  },
} satisfies Meta<typeof MenuItem>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기가 하나라 story 도 하나다
export const Item: Story = {};
