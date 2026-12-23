import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { RADIUS, SPACING } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Spinner } from "./Spinner";

// 피그마 Loading / Spinner 문서 프레임 (126:644) 의 소개, 크기, 색, 움직임과 세트 (126:680) 설명을 옮겼다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DESCRIPTION = `기다려야 할 때 돌아가는 표시입니다. 버튼을 누른 뒤나 문제를 만드는 중처럼 잠깐 기다릴 때 씁니다.

### 크기

- **Small**: 버튼 안이나 글자 옆처럼 작은 자리에 씁니다.
- **Medium**: 카드나 목록 안에서 씁니다.
- **Large**: 화면 가운데에 크게 띄울 때 씁니다. 예) 문제 만드는 중

### 색

- **Primary**: 기본 색입니다.
- **Assistive**: 눈에 덜 띄게 할 때 씁니다.
- **Inverse**: 초록 버튼처럼 진한 면 위에 놓을 때 씁니다.

### 움직임

- **회전**: 기다리는 동안 계속 돌아갑니다. 속도와 움직임은 모션을 정할 때 함께 정합니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

로딩 표시. Small 16 · Medium 24 · Large 40, 회전 애니메이션은 개발에서`;

// Inverse 는 흰색이라 피그마 "Inverse 미리보기" 처럼 초록 면 위에 놓는다
const useStyles = themed((c) =>
  StyleSheet.create({
    canvas: { padding: SPACING["16"], alignItems: "flex-start" },
    inverse: {
      paddingVertical: SPACING["16"],
      paddingHorizontal: SPACING["24"],
      borderRadius: RADIUS.md,
      backgroundColor: c.primary.normal,
    },
  }),
);

function Canvas({ inverse, children }: { inverse: boolean; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.canvas}>
      <View style={inverse ? styles.inverse : undefined}>{children}</View>
    </View>
  );
}

const meta = {
  title: "Components/Spinner",
  component: Spinner,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: DESCRIPTION } },
    // 도는 각도가 찍을 때마다 달라 스냅샷이 흔들린다. 동작 줄이기로 찍으면 피그마 모양 그대로 멈춘다
    chromatic: { prefersReducedMotion: "reduce" },
  },
  // 피그마 기본 variant 의 색 (Color=Primary). 크기는 story 가 정한다
  args: { color: "primary", accessibilityLabel: "불러오는 중" },
  // 크기는 story 마다 고정이라 Controls 와 Docs 표에서 뺀다
  argTypes: { size: { table: { disable: true } } },
  decorators: [
    (Story, { args }) => (
      <Canvas inverse={args.color === "inverse"}>
        <Story />
      </Canvas>
    ),
  ],
} satisfies Meta<typeof Spinner>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기마다 story 하나다. 나머지 props 는 Controls 로 바꾼다 (2026-12-07 사람 결정, docs/ai/plan/30.md 개정 3 추가 3)
export const Small: Story = { args: { size: "small" } };

export const Medium: Story = { args: { size: "medium" } };

export const Large: Story = { args: { size: "large" } };
