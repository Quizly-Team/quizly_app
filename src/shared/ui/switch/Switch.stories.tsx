import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { SPACING } from "../../constants/theme";
import { Switch, type SwitchSize } from "./Switch";

const meta = { title: "Components/Switch" } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const SIZES: SwitchSize[] = ["medium", "small"];
// 피그마 Control/Switch 세트와 같은 배치다. 행은 크기, 열은 끔, 끔 비활성, 켬, 켬 비활성이다
const CELLS = [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
] as const;

const press = () => undefined;

const styles = StyleSheet.create({
  stack: {
    gap: SPACING["24"],
    padding: SPACING["16"],
  },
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
            <Switch
              key={`${checked}-${disabled}`}
              checked={checked}
              disabled={disabled}
              size={size}
              accessibilityLabel="스위치"
              onPress={press}
            />
          ))}
        </View>
      ))}
    </View>
  ),
};
