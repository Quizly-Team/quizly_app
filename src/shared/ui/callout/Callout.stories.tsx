import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { LAYOUT, SPACING } from "../../constants/theme";
import { Callout, type CalloutColor } from "./Callout";

const meta = { title: "Components/Callout" } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const COLORS: CalloutColor[] = ["neutral", "primary", "informative", "cautionary", "negative"];
const DESCRIPTION = "안내 문구를 짧게 적습니다.";

const press = () => undefined;

const styles = StyleSheet.create({
  stack: { gap: SPACING["16"], padding: SPACING["32"] },
  // alignItems 를 주지 않으면 stretch 라 제목 없는 칸이 제목 있는 칸 높이로 늘어난다
  row: { flexDirection: "row", alignItems: "flex-start", gap: SPACING["32"] },
  cell: { flex: 1 },
  examples: { gap: SPACING["16"], padding: SPACING["32"], maxWidth: LAYOUT["readable-max"] },
});

// 피그마 Callout 세트와 같은 배치다. 행은 색, 열은 제목 있음과 없음. 링크와 닫기는 세트 기본값대로 끈다
export const Variants: Story = {
  render: () => (
    <View style={styles.stack}>
      {COLORS.map((color) => (
        <View key={color} style={styles.row}>
          <View style={styles.cell}>
            <Callout color={color} title="제목" description={DESCRIPTION} />
          </View>
          <View style={styles.cell}>
            <Callout color={color} description={DESCRIPTION} />
          </View>
        </View>
      ))}
    </View>
  ),
};

// 피그마 예시 프레임의 두 상자다. 링크와 닫기가 상자 안에 놓인 모양을 본다
export const Examples: Story = {
  render: () => (
    <View style={styles.examples}>
      <Callout
        color="informative"
        title="AI 분석 안내"
        description="최근 7일 동안 푼 문제를 바탕으로 자주 틀리는 주제를 알려드려요."
        onLinkPress={press}
      />
      <Callout
        color="cautionary"
        description="2,000자를 넘으면 앞부분만 문제에 사용해요."
        onClose={press}
      />
    </View>
  ),
};
