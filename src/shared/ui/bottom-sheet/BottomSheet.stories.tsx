import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { type ReactNode, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Button } from "../button/Button";
import { BottomSheet, type BottomSheetProps } from "./BottomSheet";

// 피그마 Bottom Sheet 문서 프레임 (401:402) 의 소개, 구성, 사용을 옮겼다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DESCRIPTION = `화면 아래에서 올라오는 범용 시트입니다. 홍보 · 공지, 개인정보처리방침 · 약관, 옵션 고르기처럼 지금 화면과 별개인 내용을 잠깐 띄울 때 씁니다. 문제 풀이의 결과 · 해설 · 응시 현황은 Quiz / Bottom Sheet를 씁니다.

### 구성

- **손잡이**: 끌어서 내리면 닫힌다는 표시입니다. 닫기(X)와 동시에 켜지 않습니다 — 짧은 시트는 손잡이, 최대 높이까지 올라가는 긴 시트는 닫기를 씁니다.
- **머리**: 제목과 닫기(X), 필요하면 설명 한 줄입니다. Show Header로 머리 전체를, Show Title · Show Close · Show Description으로 하나씩 켜고 끕니다. 제목만 끄면 닫기는 오른쪽에 남습니다.
- **내용**: Content 슬롯에 글, 목록, 이미지, 입력 칸 등을 바로 넣습니다. 길면 이 안에서 스크롤됩니다.
- **버튼**: 주요 버튼(Primary)은 꽉 채우고, 보조 버튼(Secondary)은 켜면 왼쪽에 붙습니다. 버튼 글자는 속성 패널에서 바로 바꿉니다. 버튼이 필요 없으면 Show Actions로 끕니다.
- **목록 줄**: 목록을 넣을 때는 Bottom Sheet / List Item을 씁니다. 글자는 제목과 같은 20에서 시작하고, 누를 때 회색 면은 시트 양 끝까지 깔립니다. 고른 항목은 굵은 글자와 오른쪽 체크로 표시합니다.

### 사용

- **뒤 화면**: 어두운 막(dimmer / normal)을 깔고 띄웁니다. 막을 누르거나, 아래로 끌거나, 닫기를 누르면 닫힙니다.
- **높이**: 내용만큼 올라오고, 최대 높이는 화면 − (위 Safe Area + 24)입니다. 넘치면 머리와 버튼은 그대로 두고 내용만 스크롤됩니다.
- **여백**: 좌우 20이 기본이고, 기기의 Safe Area가 더 크면 그 값을 씁니다. 아래에는 Safe Area / Bottom을 붙입니다.
- **폭**: 화면 폭에 맞추되 최대 560에서 멈추고, 그보다 넓은 화면(휴대폰 가로 등)에서는 아래 가운데에 둡니다. 글 한 줄이 너무 길어지지 않게 하기 위함입니다. 태블릿에서 어떻게 띄울지는 화면마다 정합니다.
- **면**: background / elevated 면, 위쪽 모서리만 둥글게(radius / xl). 그림자는 없습니다 — 뒤의 어두운 막이 화면과 시트를 나눕니다.`;

// Storybook 에는 expo-router 가 없어 Safe Area 값을 0 으로 준다
const NO_INSETS = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const useStyles = themed((c) =>
  StyleSheet.create({
    canvas: { padding: SPACING["16"], alignItems: "flex-start" },
    body: { ...TYPOGRAPHY["text-1rg"].regular, color: c.gray.neutral },
  }),
);

type SheetArgs = BottomSheetProps & { onVisibleChange: (visible: boolean) => void };

// 그림은 state 가 쥔다. Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던진다 (Switch story 와 같다)
function Sheet({ onVisibleChange, ...args }: SheetArgs) {
  const styles = useStyles();
  const [visible, setVisible] = useState(args.visible);
  // Controls 에서 visible 을 바꾸면 그림도 따라간다
  useEffect(() => setVisible(args.visible), [args.visible]);
  const toggle = (next: boolean) => {
    setVisible(next);
    onVisibleChange(next);
  };
  const close = () => {
    toggle(false);
    args.onClose();
  };
  return (
    <>
      <Button label="시트 열기" onPress={() => toggle(true)} />
      <BottomSheet {...args} visible={visible} onClose={close}>
        <Text style={styles.body}>
          시트 안에 들어갈 내용입니다. 글, 목록, 이미지, 입력 칸 무엇이든 넣을 수 있고, 길면 이
          안에서 스크롤됩니다.
        </Text>
      </BottomSheet>
    </>
  );
}

function Canvas({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <View style={styles.canvas}>{children}</View>;
}

const meta = {
  title: "Components/BottomSheet",
  component: BottomSheet,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: { component: DESCRIPTION },
      // 시트는 화면 전체를 덮는 Modal 이라 Docs 안에서는 iframe 에 가둔다
      story: { inline: false, iframeHeight: 560 },
    },
  },
  // 피그마 기본 인스턴스 (Show Handle, Title 제목, Show Actions 확인). 처음부터 펼쳐 두어 스냅샷에 시트가 찍힌다
  args: {
    visible: true,
    title: "제목",
    closeBy: "handle",
    actions: { primary: { label: "확인", onPress: fn() } },
    onClose: fn(),
    children: null,
  },
  // 내용은 story 가 넣는다
  argTypes: { children: { control: false, table: { disable: true } } },
  decorators: [
    (Story) => (
      <SafeAreaProvider initialMetrics={NO_INSETS}>
        <Canvas>
          <Story />
        </Canvas>
      </SafeAreaProvider>
    ),
  ],
  // 열고 닫으면 Controls 의 visible 도 같이 바꾼다. onClose 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<BottomSheetProps>();
    return <Sheet {...args} onVisibleChange={(visible) => updateArgs({ visible })} />;
  },
} satisfies Meta<typeof BottomSheet>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기 prop 이 없어 story 는 하나다. 나머지는 Controls 로 바꾼다 (2026-12-07 사람 결정, docs/ai/plan/30.md 개정 3 추가 3)
export const Default: Story = {};
