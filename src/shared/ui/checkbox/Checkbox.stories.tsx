import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { SPACING } from "../../constants/theme";
import { Checkbox, type CheckboxSize } from "./Checkbox";

const meta = { title: "Components/Checkbox" } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const SIZES: CheckboxSize[] = ["medium", "small"];
// 피그마 Control/Checkbox 세트와 같은 배치다. 행은 크기, 열은 빈 칸, 고른 칸, 일부 선택이 차례로 기본과 비활성이다
const CELLS = [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
  ["mixed", false],
  ["mixed", true],
] as const;

const press = () => undefined;

const styles = StyleSheet.create({
  stack: {
    gap: SPACING["24"],
    padding: SPACING["16"],
  },
  // 칸 사이 40 은 피그마 Medium 행과 같은 간격이다 (칸 24 + 40 = 64)
  row: {
    flexDirection: "row",
    gap: SPACING["40"],
  },
});

export const Variants: Story = {
  render: () => (
    <View style={styles.stack}>
      {SIZES.map((size) => (
        <View key={size} style={styles.row}>
          {CELLS.map(([checked, disabled]) => (
            <Checkbox
              key={`${checked}-${disabled}`}
              checked={checked}
              disabled={disabled}
              size={size}
              accessibilityLabel="체크박스"
              onPress={press}
            />
          ))}
        </View>
      ))}
    </View>
  ),
};
