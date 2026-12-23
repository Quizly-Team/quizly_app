import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Explanation, type ExplanationProps } from "../quiz/Explanation";
import { type QuizResult, QuizSheet, type QuizSheetProps } from "./QuizSheet";

// 피그마 Quiz / Bottom Sheet 문서 프레임 (394:2152) 의 소개, 방향, 상태, 사용, 속성과 세트 (393:2101) 설명을 옮겼다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DESCRIPTION = `문제를 풀 때 쓰는 학습용 하단 시트입니다. 휴대폰처럼 좁은 화면에서 태블릿의 오른쪽 · 아래 패널 대신 채점 결과, 해설, 응시 현황, 문제 이동을 담습니다. 접혀 있을 때는 뒤를 덮지 않아 보기를 보면서 쓸 수 있습니다. 홍보 · 약관처럼 문제와 상관없는 내용은 Bottom Sheet를 씁니다.

### 방향

- **Portrait**: 세로 화면에서 씁니다. 내용 아래에 버튼을 한 줄로 두고, 버튼은 XLarge(56)입니다.
- **Landscape**: 높이가 낮은 가로 화면에서 씁니다. 접혔을 때 내용과 버튼을 한 줄에 두고, 버튼은 Large(48)입니다.

### 상태

- **Collapsed**: 결과 한 줄(또는 응시 현황)과 버튼만 보입니다. 위쪽 보기가 가려지지 않습니다.
- **Expanded**: 해설 보기를 누르면 화면의 50%까지 올라오고, 손잡이를 끌면 최대 높이(화면 − (위 Safe Area + 24))까지 올라갑니다. 내용이 길면 시트 안에서 스크롤됩니다. 높이가 낮은 가로 화면은 펼치면 바로 최대 높이입니다.

### 사용

- **언제**: 좁은 화면(휴대폰 세로 · 가로, 접는 폰의 접힌 화면, 화면 나누기)에서 패널 대신 씁니다. 태블릿처럼 넓은 화면은 오른쪽 · 아래 패널을 씁니다.
- **위치**: 화면 맨 아래에 붙이고, 그 아래에 Safe Area / Bottom을 붙입니다.
- **여백**: 좌우는 화면 여백 규칙을 따릅니다. 20이 기본이고, 기기의 Safe Area가 더 크면 그 값을 씁니다.
- **뒤 화면**: 접힘에서는 뒤를 덮지 않습니다. 펼침(화면의 50%)에서는 옅은 막(dimmer / weak)을 깔아 보기는 읽히게 두고, 끝까지 끌어올리면 보통 막(dimmer / normal)을 깝니다. 막을 누르면 접힘으로 돌아갑니다. 펼칠 때는 정답 · 내 답 보기가 시트 바로 위에 오도록 화면을 스크롤합니다.

### 속성

- **내용**: 펼침에서는 해설(Quiz / Explanation)을, 접힘에서는 결과 아래 응시 현황 같은 한 줄을 Content 슬롯에 넣습니다. 접힘의 내용은 Show Content로 켭니다.
- **결과**: 접힘 맨 위의 결과 한 줄입니다. Result로 정답이에요 / 틀렸어요를 바꾸고, 결과가 없는 화면(실전 모의고사 응시 중)에서는 Show Result로 끕니다.
- **버튼**: 주요 버튼(Primary)과 보조 버튼(Secondary Button, 켜고 끔)이 들어 있습니다. 버튼 글자는 속성 패널에서 바로 바꿉니다. 예) 해설 보기 · 다음 문제
- **손잡이**: 끌어서 펼치고 접을 수 있다는 표시입니다. 두 상태 모두 보입니다. 펼칠 내용이 없어 접힌 채로만 쓰는 화면에서는 Show Handle로 끕니다. 꺼도 시트 높이와 버튼 위치는 그대로입니다. 예) 온보딩 체험
- **면**: background / elevated 면에 위쪽 그림자(shadow / sheet)를 두고, 위쪽 모서리만 둥글게(radius / xl) 합니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. 코드에서 Result 는 \`result\`, Show Content 는 \`summary\`, Show Handle 은 \`handle\` 이다.

학습용 하단 시트. 휴대폰 · 좁은 화면에서 태블릿 패널 대신 씀(채점 결과 · 해설 · 응시 현황 · 문제 이동). 접힘 = 결과 한 줄(Show Result로 끌 수 있음) + 버튼, 뒤를 덮지 않음. 펼침 = 화면의 50%(뒤에 dimmer/weak), 끌어올리면 최대 = 화면 − (위 Safe Area + 24)(뒤에 dimmer/normal), 딤을 누르면 접힘으로. 높이가 낮은 가로 화면은 펼치면 바로 최대. 넘치면 Scroll 안에서 스크롤. 아래에 Safe Area/Bottom. 좌우 여백은 화면 여백 규칙
버튼 자리 = Primary(주요) + Secondary(보조, 켜고 끔) — 각 버튼 글자는 속성 패널에서 바로 바꿈. 맨 위 결과 줄은 Show Result로 끔.
Show Handle: 손잡이 막대 켜기, 끄기(기본 켜짐). 펼칠 내용이 없어 접힌 채로만 쓰는 화면(온보딩 체험)에서 끔. 꺼도 시트 높이와 결과 줄, 버튼 위치는 그대로. 끄면 끌어올리는 동작도 없음.`;

// Storybook 에는 expo-router 가 없어 Safe Area 값을 0 으로 준다
const NO_INSETS = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

// 폰 세로 화면 크기의 틀. Chromatic 기본 폭 1200 에서도 세로 배치로 찍힌다. 가로 배치는 갤러리에서 기기를 돌려 본다
const PHONE = { width: 390, height: 720 };

const useStyles = themed((c) =>
  StyleSheet.create({
    phone: { ...PHONE, backgroundColor: c.background.normal },
    question: { padding: SPACING["20"], gap: SPACING["12"] },
    body: { ...TYPOGRAPHY["text-1rg"].regular, color: c.gray.neutral },
    heading: { ...TYPOGRAPHY["text-1rg"].semibold, color: c.gray.normal },
  }),
);

// 시트의 result 와 같은 결과의 해설. 결과가 없는 화면 (실전 모의고사) 에는 해설도 없다
const ANSWER = {
  marker: "4",
  title: "4번 보기 내용",
  body: "정답 해설 내용입니다. 왜 이 보기가 맞는지 설명합니다.",
};
const EXPLANATION: Record<QuizResult, ExplanationProps> = {
  correct: { result: "correct", answer: ANSWER },
  wrong: {
    result: "wrong",
    answer: ANSWER,
    mine: { marker: "2", title: "2번 보기 내용", body: "내가 고른 보기가 왜 틀렸는지 설명합니다." },
  },
};

type SheetArgs = QuizSheetProps & { onToggle: (expanded: boolean) => void };

// 그림은 state 가 쥔다. Storybook 훅 (useArgs) 과 React state 를 한 함수에 두면 누를 때 던진다 (Switch story 와 같다)
function Sheet({ onToggle, ...args }: SheetArgs) {
  const styles = useStyles();
  const [expanded, setExpanded] = useState(args.expanded);
  // Controls 에서 expanded 를 바꾸면 그림도 따라간다
  useEffect(() => setExpanded(args.expanded), [args.expanded]);
  const change = (next: boolean) => {
    setExpanded(next);
    onToggle(next);
    args.onExpandedChange(next);
  };
  const { secondary } = args.actions;
  return (
    <View style={styles.phone}>
      <View style={styles.question}>
        <Text style={styles.heading}>1. 다음 중 옳은 것은?</Text>
        <Text style={styles.body}>접힌 시트는 뒤의 보기를 덮지 않습니다.</Text>
      </View>
      <QuizSheet
        {...args}
        expanded={expanded}
        onExpandedChange={change}
        // 보조 버튼은 펼치고 접는다
        actions={{
          ...args.actions,
          secondary: secondary && {
            ...secondary,
            onPress: () => {
              change(!expanded);
              secondary.onPress();
            },
          },
        }}
      >
        {args.result && <Explanation {...EXPLANATION[args.result]} />}
      </QuizSheet>
    </View>
  );
}

const meta = {
  title: "Components/QuizSheet",
  component: QuizSheet,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: { component: DESCRIPTION },
      // 시트는 틀 전체에 겹친다. Docs 안에서는 iframe 에 가둔다
      story: { inline: false, iframeHeight: PHONE.height },
    },
  },
  // 피그마 기본 variant (Portrait, Collapsed, Wrong. Show Result, Secondary Button, Show Handle 켬, Show Content 끔)
  args: {
    expanded: false,
    result: "wrong",
    handle: true,
    actions: {
      primary: { label: "다음 문제", onPress: fn() },
      secondary: { label: "해설 보기", onPress: fn() },
    },
    onExpandedChange: fn(),
  },
  argTypes: {
    result: { control: "radio", options: ["correct", "wrong", undefined] },
    // 해설은 story 가 넣는다
    children: { control: false, table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <SafeAreaProvider initialMetrics={NO_INSETS}>
        <Story />
      </SafeAreaProvider>
    ),
  ],
  // 펼치고 접으면 Controls 의 expanded 도 같이 바꾼다. onExpandedChange 는 Actions 에 찍힌다
  render: function Render(args) {
    const [, updateArgs] = useArgs<QuizSheetProps>();
    return <Sheet {...args} onToggle={(expanded) => updateArgs({ expanded })} />;
  },
} satisfies Meta<typeof QuizSheet>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기 prop 이 없어 story 는 하나다. 나머지는 Controls 로 바꾼다 (2026-12-07 사람 결정, docs/ai/plan/30.md 개정 3 추가 3)
export const Default: Story = {};
