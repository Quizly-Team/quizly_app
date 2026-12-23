import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import type { GlassItems } from "../glass/GlassGroup";
import { Header, type HeaderProps } from "./Header";

// 피그마 Header 문서 프레임 (492:2826) 의 글 절과 세트 Header (495:2486) 설명이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `화면 맨 위 머리 줄입니다. 왼쪽 · 오른쪽에 유리 버튼 묶음(Glass/Group)이 있고, 가운데에 제목을 둡니다. 진행 표시는 헤더에 두지 않습니다. 폭은 화면 본문 폭을 따라 늘고 줄어듭니다.

### 구성

- 왼쪽 버튼(Leading Buttons) — 하위 화면은 뒤로(iOS chevron-left · Android arrow-left), 편집 화면은 닫기. 탭 첫 화면은 끕니다.
- 제목 — 지금 화면 이름. 길면 끝을 …로 줄입니다.
- 오른쪽 버튼(Trailing Buttons) — 해설 패널 · 검색 · 더보기 · 완료 같은 버튼. 같이 쓰는 버튼은 한 묶음에.

### 속성

- Title — Center(하위 화면, 제목 가운데) · Leading(탭 첫 화면, 제목 왼쪽)
- Show Title(제목 켜기 · 끄기, 기본 켜짐) · Title Text(제목 글자). 제목은 화면 안에 큰 제목이 있거나 문제 글이 곧 제목일 때 끕니다. 꺼도 버튼 자리는 그대로입니다.
- Show Leading · Show Trailing — 양쪽 버튼 묶음 켜기 · 끄기. 묶음 안 Item 2 · 3을 켜서 버튼을 더하고, 각 항목의 아이콘 · 글자 · 상태를 속성 패널에서 바로 바꿉니다.
- Scroll Edge — 내용이 헤더 아래로 지나갈 때 위쪽을 바탕색으로 흐리게 덮습니다. 스크롤된 상태를 그릴 때 켭니다.
- Show Sticky · Sticky — 헤더 아래에 붙는 자리(슬롯). 탭 · 세그먼트 · 칩 줄 · 검색 칸 등 무엇이든 넣을 수 있습니다. 붙는 게 없는 화면은 Show Sticky를 끕니다(기본 꺼짐). 켜면 헤더 높이가 그만큼 늘고 흐림도 함께 내려옵니다.
- 폭 — 최소 320 · 최대 1200. 화면 본문 폭에 맞춰 늘립니다(휴대폰 · 태블릿 구분 없음).

### 쓰는 규칙

- 화면 위쪽 Safe Area 바로 아래, 본문과 같은 좌우 여백 안에 둡니다. Safe Area가 없는 화면(휴대폰 가로 · Duo 바깥)은 12 띄웁니다.
- Center는 양옆 슬롯이 같은 폭으로 늘어나 제목을 가운데에 붙잡습니다. 한쪽 버튼이 많아 제목이 밀리면 제목을 줄이거나 버튼을 더보기로 모읍니다.
- 긴 제목은 제목 레이어 폭을 고정(Fixed)으로 바꾸면 …로 줄어듭니다(개발은 남는 폭에 맞춰 자동).
- 실전 모의고사는 제목 자리에 남은 시간을 넣습니다. 해설 패널이 열려 있으면 패널 버튼을 Selected로.
- iOS는 시스템이 유리 버튼을 그려 줍니다(같은 묶음 = 한 판). Android는 같은 모양으로 직접 그립니다.
- 스크롤 가장자리는 모든 화면에서 같은 흐림(soft) 하나만 씁니다. 스티키가 있어도 같습니다. iOS는 시스템이 자동으로 그리고, Android는 같은 모양으로 직접 그립니다.
- 스티키는 스크롤하다 그 요소가 헤더에 닿으면 헤더 아래에 붙습니다. 어떤 화면에 무엇을 붙일지는 화면을 설계할 때 정합니다.

### 앱에서

> 화면은 \`headerOptions({ title, titleAlign, left, right, scrolled })\` 를 \`Stack.Screen\` 의 options 로 준다. 이 story 는 Android 가 그리는 모양이다. iOS 는 native 머리줄이라 시스템이 그린다. 탭 첫 화면 (Leading) 은 iOS 에서 큰 제목이 된다. Sticky 는 헤더가 아니라 화면의 ScrollView \`stickyHeaderIndices\` 로 붙인다. 뒤로 버튼은 Android 에서 뒤로 갈 곳이 있고 left 를 안 줄 때 저절로 붙는다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

화면 맨 위 머리 줄. 왼쪽(Leading Buttons) · 오른쪽(Trailing Buttons) 유리 버튼 묶음 + 가운데 제목. 진행 표시는 헤더에 두지 않음(문제 화면은 Quiz/Progress).
Show Title: 제목 글자 켜기 · 끄기(기본 켜짐). 화면 안에 큰 제목이 있거나 문제 글이 곧 제목인 화면은 끔. 제목을 꺼도 버튼 자리는 그대로.
Title — Center: 하위 화면(양옆 자리가 같은 폭으로 늘어나 제목을 가운데에) · Leading: 탭 첫 화면(제목 왼쪽, 보통 Show Leading 끔).
버튼은 속성 패널에서 바로 바꿈 — Show Leading · Show Trailing으로 켜고 끄고, 묶음 안 Item 2 · 3을 켜서 버튼 추가, 각 항목의 아이콘 · 글자 · 상태 변경.
폭은 본문 폭을 따라 늘고 줄어듦(최소 320 · 최대 1200). 긴 제목은 제목 레이어를 고정 폭으로 바꾸면 …로 줄어듦.

Scroll Edge: 스크롤된 상태의 위쪽 흐림(soft, 한 종류). Show Sticky + Sticky(슬롯): 헤더 아래에 붙는 영역. 무엇이든 넣을 수 있음(탭 · 세그먼트 · 칩 줄 · 검색 칸 등), 안 붙는 화면은 Show Sticky를 끔(기본 꺼짐).`;

// 피그마 기본 인스턴스: 뒤로, 생명과학 I, 해설 패널. 패널 칸은 눌러 켜고 끈다
const LEFT: GlassItems = [{ icon: "chevron-left", accessibilityLabel: "뒤로", onPress: fn() }];
const RIGHT: GlassItems = [
  { icon: "panel-right", accessibilityLabel: "해설 패널", selected: false, onPress: fn() },
];

const useBackdrop = themed((c) =>
  StyleSheet.create({
    canvas: { backgroundColor: c.background.normal },
    // native Stack 이 머리줄을 내용 위 (zIndex 1) 에 둔다. Scroll Edge 흐림이 아래 내용을 덮는 것을 보이려고 같게 둔다
    header: { zIndex: 1 },
    body: { ...TYPOGRAPHY["text-1rg"].regular, color: c.gray.normal, padding: SPACING["20"] },
  }),
);

// 그림은 state 가 쥔다. Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던지므로 state 는 이 컴포넌트가 쥔다 (Switch, Glass story 와 같다)
function Toggle({ onChange, ...args }: HeaderProps & { onChange: (right: GlassItems) => void }) {
  const b = useBackdrop();
  const [right, setRight] = useState(args.right);
  // Controls 에서 right 를 바꾸면 그림도 따라간다
  useEffect(() => setRight(args.right), [args.right]);
  // selected 가 있는 칸만 켜고 끈다. Controls 의 JSON 을 고치면 onPress 가 빠질 수 있어 있을 때만 부른다
  const handled = right?.map((item, index) => ({
    ...item,
    onPress: () => {
      if (item.selected !== undefined) {
        const next = right.map((it, i) =>
          i === index ? { ...it, selected: !it.selected } : it,
        ) as unknown as GlassItems;
        setRight(next);
        onChange(next);
      }
      item.onPress?.();
    },
  })) as GlassItems | undefined;
  return (
    <View style={b.canvas}>
      <View style={b.header}>
        <Header {...args} right={handled} />
      </View>
      <Text style={b.body}>
        광합성은 빛에너지를 화학 에너지로 바꾸는 과정이다. scrolled 를 켜면 이 글 위쪽이 바탕색으로
        흐려진다.
      </Text>
    </View>
  );
}

const meta = {
  title: "Components/Header",
  component: Header,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  args: { title: "생명과학 I", titleAlign: "center", left: LEFT, right: RIGHT, scrolled: false },
  argTypes: { titleAlign: { control: "inline-radio", options: ["center", "leading"] } },
  // 패널 칸을 누르면 Controls 의 right 도 같이 바꾼다. onPress 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<HeaderProps>();
    return <Toggle {...args} onChange={(right) => updateArgs({ right })} />;
  },
} satisfies Meta<typeof Header>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기 prop 이 없어 story 하나다 (docs/ai/plan/30.md 개정 3 추가 3)
export const Default: Story = {};
