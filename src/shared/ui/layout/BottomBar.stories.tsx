import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { fn } from "storybook/test";

import { BottomBar } from "./BottomBar";

// 피그마 Layout / Bottom Bar 문서 프레임 (118:841) 의 소개, 사용과 세트 (386:107) 설명을 옮겼다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DESCRIPTION = `화면 맨 아래에 고정되는 버튼 바입니다. 태블릿 세로에서는 패널의 핵심 버튼을, 휴대폰에서는 화면의 핵심 버튼을 여기에 둡니다.

### 사용

- **배치**: 내용이 스크롤돼도 항상 화면 맨 아래에 보입니다. 위쪽 선으로 내용과 나눕니다. 아래에 Safe Area / Bottom을 붙입니다.
- **버튼**: 화면의 핵심 동작 하나만 넣고 라벨만 바꿔 씁니다. 예) 문제 만들기 · 저장
- **기기**: Tablet은 좌우 40, Phone은 좌우 20입니다. 버튼 높이는 둘 다 56으로 같습니다. 기기의 Safe Area가 여백보다 크면 그 값을 씁니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Device 는 Storybook 에서 고르지 않고 화면 폭 (useBreakpoint) 이 정한다.

화면 맨 아래 고정 버튼 바. 버튼 위 16 · 버튼 아래 16, 그 아래에 Safe Area/Bottom을 붙여 사용 — 어느 기기든 버튼과 시스템 영역 사이가 16. Device — Tablet: 좌우 40 · Phone: 좌우 20 (Safe Area가 더 크면 그 값). 버튼은 둘 다 XLarge(56)`;

// 피그마 세로 프레임 폭. Device=Tablet (118:849) 820, Device=Phone (386:105) 375 (docs/ai/plan/storybook-chromatic.md §6-1)
const TABLET_WIDTH = 820;
const PHONE_WIDTH = 375;

// 크기 속성이 없어 story 하나다. 처음 값은 피그마 기본 인스턴스 (Label 버튼)
const meta = {
  title: "Components/BottomBar",
  component: BottomBar,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: DESCRIPTION } },
    // useBreakpoint 로 좌우 여백이 바뀌어 두 폭으로 찍는다. 기본 폭 1200 의 두 mode 는 끈다
    chromatic: {
      modes: {
        light: { disable: true },
        dark: { disable: true },
        "tablet light": { viewport: TABLET_WIDTH, scheme: "light" },
        "tablet dark": { viewport: TABLET_WIDTH, scheme: "dark" },
        "phone light": { viewport: PHONE_WIDTH, scheme: "light" },
        "phone dark": { viewport: PHONE_WIDTH, scheme: "dark" },
      },
    },
  },
  decorators: [
    (Story) => (
      <SafeAreaProvider>
        <Story />
      </SafeAreaProvider>
    ),
  ],
  args: { label: "버튼", disabled: false, onPress: fn() },
} satisfies Meta<typeof BottomBar>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
