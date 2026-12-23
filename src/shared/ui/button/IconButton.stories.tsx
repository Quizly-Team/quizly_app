import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { ICONS } from "../icon/Icon";
import { IconButton, type IconButtonProps } from "./Button";

// 피그마 Button 문서 둘 (Ghost 83:440, Icon 84:352) 과 세트 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `### Button / Ghost

면도 테두리도 없이 아이콘만 있는 버튼입니다. 헤더의 닫기 · 더보기처럼 자주 보이는 아이콘 행동에 씁니다.

#### 언제 쓰나요

- **Primary**: 브랜드 색으로 보여야 하는 아이콘 행동. 예) 북마크
- **Assistive**: 대부분의 아이콘 행동. 예) 닫기, 더보기, 검색

#### 상태 · 속성

- **상태**: 누를 때만 아이콘 뒤에 동그란 배경이 생깁니다. 눌리는 영역은 아이콘보다 조금 넓습니다.
- **아이콘**: Icon 속성에서 원하는 아이콘으로 바꿉니다.
- **면이 필요할 때**: 배경이나 테두리가 있어야 하면 Button / Icon을 씁니다.

#### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

면도 테두리도 없이 아이콘만 있는 버튼. 누를 때만 동그란 배경이 생깁니다.

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.

### Button / Icon

아이콘 하나만 들어가는 버튼입니다. 글자 버튼과 높이가 같아서 한 줄에 나란히 놓을 수 있습니다.

#### 언제 쓰나요

- **Solid**: 면이 있는 아이콘 버튼. 글자 버튼(Solid) 옆에 함께 놓을 때. 예) 북마크 + 다음 문제
- **Outlined**: 테두리만 있는 아이콘 버튼. 툴바나 목록 옆 보조 행동. 예) 공유, 인쇄
- **면이 필요 없을 때**: 헤더 아이콘처럼 배경 없이 써야 하면 Button / Ghost를 씁니다.

#### 상태 · 속성

- **상태**: 누르면 진해지거나 옅은 색이 깔리고, 누를 수 없을 때는 아이콘이 회색이 됩니다.
- **아이콘**: Icon 속성에서 원하는 아이콘으로 바꿉니다. 아이콘 색은 버튼 색을 따라갑니다.

#### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

아이콘 하나만 들어가는 버튼. 면(Solid) 또는 테두리(Outlined)가 있어 글자 버튼 옆에 나란히 놓을 수 있습니다.

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.`;

const styles = StyleSheet.create({
  // 누름 면과 번진 터치가 캔버스 밖으로 잘리지 않게 띄우고, 늘어나지 않게 왼쪽에 둔다
  frame: { padding: SPACING["16"], alignItems: "flex-start" },
});

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꿔 보고 눌러 본다 (사람 결정 2026-12-07, docs/ai/plan/36.md 7회차). 처음 값은 피그마 기본 variant (Button/Icon, Variant=Solid, Color=Primary, Size=Small, State=Default)
const meta = {
  title: "Components/IconButton",
  component: IconButton,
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
    icon: "search",
    accessibilityLabel: "검색",
    variant: "solid",
    color: "primary",
    disabled: false,
    onPress: fn(),
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["solid", "outlined", "ghost"] },
    icon: { control: "select", options: Object.keys(ICONS) },
    color: { control: "inline-radio", options: ["primary", "assistive"] },
    // 크기는 story 마다 정해 둔다
    size: { table: { disable: true } },
  },
} satisfies Meta<IconButtonProps>;

export default meta;

// args 를 props 유니온으로 둔다. typeof meta 로 두면 Storybook 타입이 유니온을 풀지 못해 never 가 된다
type Story = StoryObj<IconButtonProps>;

export const Small: Story = { args: { size: "small" } };

export const Medium: Story = { args: { size: "medium" } };

export const Large: Story = { args: { size: "large" } };

// Ghost 에는 XLarge 가 없다 (피그마). 이 story 의 variant 에서 뺀다. Storybook 이 XLarge 를 X Large 로 띄어 써 이름을 준다
export const XLarge: Story = {
  name: "XLarge",
  args: { size: "xlarge" },
  argTypes: { variant: { options: ["solid", "outlined"] } },
};
