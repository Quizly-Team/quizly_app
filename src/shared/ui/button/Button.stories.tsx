import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { ICONS } from "../icon/Icon";
import { Button, type ButtonProps } from "./Button";

// 피그마 Button 문서 셋 (Solid 79:165, Outlined 82:242, Text 83:343) 과 세트 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `### Button / Solid

면이 채워진 버튼입니다. 화면에서 가장 중요한 행동에 씁니다.

#### 언제 쓰나요

- **Primary**: 화면의 핵심 행동 하나에 씁니다. 예) 문제 만들기, 다음 문제
- **Assistive**: 핵심 행동 옆에 함께 놓이는 보조 행동에 씁니다. 예) 취소, 나중에
- **Negative**: 삭제처럼 되돌릴 수 없는 행동에 씁니다. 예) 퀴즈 삭제

#### 크기

- **Small**: 목록이나 카드 안처럼 좁은 자리
- **Medium**: 팝업 · 확인 창 안의 버튼
- **Large**: 화면의 주 행동
- **XLarge**: 태블릿 화면 하단에 고정되는 버튼

#### 상태 · 속성

- **상태**: 누르면 색이 진해지고, 누를 수 없을 때는 회색으로 바뀝니다.
- **아이콘**: 글자 왼쪽 · 오른쪽에 아이콘을 켤 수 있고, 원하는 아이콘으로 바꿔도 글자 색을 따라갑니다.

#### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

면이 채워진 버튼. 주 행동(Primary) · 보조(Assistive) · 삭제(Negative).
상태는 오버레이가 아니라 색 교체: Primary normal → strong → heavy (Light·Dark 동일 green/600 · 700 · 800), Negative red/500 · 700 · 800, Assistive fill/alternative → border → strong.
Disabled = fill/disable(Assistive는 fill/alternative) + gray/disable.
Size: Small 32 · Medium 40 · Large 48 · XLarge 56(태블릿 하단 CTA). 라운드 8 · 8 · 12 · 16. 아이콘 16 · 20 · 20 · 24 (Icon Left/Right로 켜고, ↳ Left/Right Icon에서 교체 — 아이콘 색은 라벨 색을 따라가며 교체해도 유지).

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.

### Button / Outlined

테두리만 있는 버튼입니다. Solid보다 가벼워서, 주 행동 옆에 두 번째 행동을 놓을 때 씁니다.

#### 언제 쓰나요

- **Primary**: 두 번째로 중요한 행동을 브랜드 색으로 강조할 때. 예) 해설 보기
- **Assistive**: 중립적인 보조 행동. 예) 다시 풀기, 주제 수정

#### 상태 · 속성

- **상태**: 누르면 옅은 색이 깔리고, 누를 수 없을 때는 글자만 회색이 됩니다.
- **아이콘**: 글자 왼쪽 · 오른쪽에 아이콘을 켜고 바꿀 수 있습니다. 아이콘은 글자 색을 따라갑니다.

#### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

테두리만 있는 버튼. 주 행동 옆에 놓는 두 번째 행동에 씁니다.

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.

### Button / Text

글자만 있는 버튼입니다. 문장 옆이나 목록 끝처럼 가장 가벼운 행동에 씁니다.

#### 언제 쓰나요

- **Primary**: 눈에 띄어야 하는 가벼운 행동. 예) 전체 보기, 문제 더 만들기
- **Assistive**: 덜 중요한 행동. 예) 건너뛰기, 닫기

#### 상태 · 속성

- **상태**: 누르면 글자 주변에 옅은 배경이 생깁니다. 눌리는 영역은 글자보다 양옆으로 조금 넓습니다.
- **아이콘**: 글자 왼쪽 · 오른쪽에 아이콘을 켤 수 있습니다. 예) 전체 보기 ›

#### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

글자만 있는 버튼. 가장 가벼운 행동에 씁니다. 눌리는 영역은 글자보다 양옆으로 조금 넓습니다.

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.`;

const ICON_NAMES = Object.keys(ICONS);

// 피그마 원문 (DOCS) 이 아니라 이 story 의 안내다. 인용으로 원문과 구분해 설명 맨 위에 둔다
const NOTE =
  "> Storybook 안내: Outlined, Text 에서 Negative 를 고르면 피그마에 없는 조합이라 그림은 Primary 로 그린다. Controls 는 고른 값 그대로 남는다. XLarge story 에는 Text 가 없다.";

const styles = StyleSheet.create({
  // 누름 면과 번진 터치가 캔버스 밖으로 잘리지 않게 띄우고, 늘어나지 않게 왼쪽에 둔다
  frame: { padding: SPACING["16"], alignItems: "flex-start" },
});

// 피그마에 없는 조합 (Outlined, Text 의 Negative) 은 렌더 중에 던진다. Controls 에서 고르면 그림만 있는 값으로 그린다.
// Controls 를 updateArgs 로 돌려도 매니저 라디오는 고른 값에 남는다 (docs/ai/qa/36.md Minor 1) 그래서 args 는 두고 안내 글이 알린다
// 타입은 그 조합을 이미 막아 두어 Controls 가 주는 값을 넓은 꼴로 받는다
function missing(args: { variant?: string; color?: string }) {
  return args.variant !== "solid" && args.color === "negative"
    ? ({ color: "primary" } as const)
    : undefined;
}

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꿔 보고 눌러 본다 (사람 결정 2026-12-07, docs/ai/plan/36.md 7회차). 처음 값은 피그마 기본 variant (Button/Solid, Size=Small, Color=Primary, State=Default)
const meta = {
  title: "Components/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: `${NOTE}\n\n${DOCS}` } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  args: {
    label: "버튼",
    variant: "solid",
    color: "primary",
    disabled: false,
    onPress: fn(),
  },
  argTypes: {
    variant: { control: "inline-radio", options: ["solid", "outlined", "text"] },
    color: { control: "inline-radio", options: ["primary", "assistive", "negative"] },
    // 크기는 story 마다 정해 둔다
    size: { table: { disable: true } },
    iconLeft: { control: "select", options: ICON_NAMES },
    iconRight: { control: "select", options: ICON_NAMES },
  },
  render: (args) => <Button {...args} {...missing(args)} />,
} satisfies Meta<ButtonProps>;

export default meta;

// args 를 props 유니온으로 둔다. typeof meta 로 두면 Storybook 타입이 유니온을 풀지 못해 never 가 된다
type Story = StoryObj<ButtonProps>;

export const Small: Story = { args: { size: "small" } };

export const Medium: Story = { args: { size: "medium" } };

export const Large: Story = { args: { size: "large" } };

// Text 에는 XLarge 가 없다 (피그마). 이 story 의 variant 에서 뺀다. Storybook 이 XLarge 를 X Large 로 띄어 써 이름을 준다
export const XLarge: Story = {
  name: "XLarge",
  args: { size: "xlarge" },
  argTypes: { variant: { options: ["solid", "outlined"] } },
};
