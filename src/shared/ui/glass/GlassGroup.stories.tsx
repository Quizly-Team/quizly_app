import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { type ReactNode, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { themed } from "../../theme/themed";
import {
  GlassGroup,
  type GlassGroupProps,
  type GlassItemProps,
  type GlassItems,
} from "./GlassGroup";

// 피그마 Glass 문서 프레임 (497:2519) 의 글 절과 세트 Glass/Group (662:2), Glass/Item (494:2435) 설명이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `내용 위에 떠 있는 유리 버튼 묶음입니다(iOS Liquid Glass 모양). 헤더 왼쪽 · 오른쪽처럼 화면 위에 뜨는 조작에 씁니다. 묶음(Group) 안에 항목(Item)을 넣는 구조라, 버튼 수와 종류를 자유롭게 바꿀 수 있습니다.

### 구성

- **Glass/Group**: 유리 판. 항목이 3칸 들어 있고 Item 2 · Item 3를 켜면 그만큼 늘어납니다. 하나면 원, 둘 이상이거나 글자면 알약 모양.
- **Glass/Item**: 판 위의 버튼 하나. Icon(누르는 영역 44 · 아이콘 24) · Text(높이 44 · 글자 16).

### 속성

- **Item**: Type(Icon · Text) · State(Default · Pressed · Selected) · Icon(아이콘 바꾸기) · Label(글자)
- **Selected**: 켜진 상태(예: 해설 패널이 열림). 판 위에 회색 면이 깔립니다.

### 쓰는 규칙

- 함께 쓰는 버튼(검색 + 더보기 등)은 한 묶음에, 성격이 다른 버튼(뒤로 · 패널)은 다른 묶음에 넣습니다. iOS가 바 버튼을 묶는 방식과 같습니다.
- 내용 위에 뜨는 조작에만 씁니다. 핵심 행동 버튼(Bottom Bar · 다음 문제)은 불투명 버튼을 씁니다.
- 판 glass/tint · 테두리 line/normal · 효과 스타일 glass(빛 테두리 + 흐림, 그림자 없음).
- iOS 네이티브 헤더 · 탭바는 시스템이 유리를 대신 그리고, Android는 판 없이 버튼만 그립니다(투명도 줄이기는 불투명 판).

### 앱에서

> 웹은 iOS 25 이하와 같은 피그마 판으로 그린다. Android 는 판이 없다. 진짜 유리는 iOS 26 이상 기기에서만 보인다. Direction=Vertical 은 iPhone Duo 시안용이라 없다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Touch Area 는 피그마 전용 속성이라 Storybook 에는 없다.

떠 있는 유리 버튼 묶음. 항목(Glass/Item)이 3칸 들어 있고 Item 2 · Item 3를 켜고 끔 — 하나면 원(44), 둘 이상이거나 글자면 알약으로 늘어남. 각 항목은 오른쪽 속성 패널에서 바로 Type(아이콘 · 글자) · State · 아이콘 · 글자를 바꿈. 판 glass/tint · 테두리 line/normal · 효과 glass(그림자 없음). 같이 쓰는 버튼만 한 묶음에.

유리 묶음(Glass/Group) 안에 넣는 항목 하나. Icon: 누르는 영역 44 · 아이콘 24 / Text: 높이 44 · 좌우 16 · 글자 16.
State — Default · Pressed(누르는 동안) · Selected(켜진 상태, 예: 해설 패널 열림).

Touch Area: 보이는 크기보다 넓게 누르는 범위(iOS 44 · Android 48, touch/min). 속성 Touch Area를 켜면 영역이 보입니다.`;

// 피그마 예시 "검색 + 더보기" 에 켜고 끄는 2단 보기를 더했다. Controls 의 items 에서 칸 수, 아이콘, 글자, selected 를 바꾼다
const ITEMS: GlassItems = [
  { icon: "search", accessibilityLabel: "검색", onPress: fn() },
  { icon: "panel-right", accessibilityLabel: "2단 보기", selected: false, onPress: fn() },
];

// 유리는 내용 위에 뜬다. 피그마 섹션 바탕과 같은 background/alternative 위에 놓는다
const useBackdrop = themed((c) =>
  StyleSheet.create({
    canvas: {
      flexDirection: "row",
      padding: SPACING["32"],
      backgroundColor: c.background.alternative,
    },
  }),
);

function Backdrop({ children }: { children: ReactNode }) {
  return <View style={useBackdrop().canvas}>{children}</View>;
}

// map 은 칸 수를 지키지만 TS 는 튜플을 배열로 넓힌다
const mapItems = (items: GlassItems, f: (item: GlassItemProps, index: number) => GlassItemProps) =>
  items.map(f) as unknown as GlassItems;

// 그림은 state 가 쥔다. Docs 의 Stories 칸은 처음 args 로만 다시 그려서 args 만 바꾸면 눌러도 그림이 안 바뀐다.
// Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던지므로 state 는 이 컴포넌트가 쥔다 (Switch story 와 같다)
function Toggle({ items, onChange }: GlassGroupProps & { onChange: (items: GlassItems) => void }) {
  const [current, setCurrent] = useState(items);
  // Controls 에서 items 를 바꾸면 그림도 따라간다
  useEffect(() => setCurrent(items), [items]);
  // selected 가 있는 칸만 켜고 끈다. Controls 의 JSON 을 고치면 onPress 가 빠질 수 있어 있을 때만 부른다
  const handled = mapItems(current, (item, index) => ({
    ...item,
    onPress: () => {
      if (item.selected !== undefined) {
        const next = mapItems(current, (it, i) =>
          i === index ? { ...it, selected: !it.selected } : it,
        );
        setCurrent(next);
        onChange(next);
      }
      item.onPress?.();
    },
  }));
  return <GlassGroup items={handled} />;
}

const meta = {
  title: "Components/Glass",
  component: GlassGroup,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  args: { items: ITEMS },
  decorators: [
    (Story) => (
      <Backdrop>
        <Story />
      </Backdrop>
    ),
  ],
  // 켜고 끄는 칸을 누르면 Controls 의 items 도 같이 바꾼다. onPress 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<GlassGroupProps>();
    return <Toggle {...args} onChange={(items) => updateArgs({ items })} />;
  },
} satisfies Meta<typeof GlassGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기 prop 이 없어 story 하나다 (docs/ai/plan/30.md 개정 3 추가 3)
export const Group: Story = {};
