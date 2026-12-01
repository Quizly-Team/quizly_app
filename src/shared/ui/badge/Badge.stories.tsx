import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { SPACING } from "../../constants/theme";
import { Badge, type BadgeColor, type BadgeSize, type BadgeVariant } from "./Badge";
import { NotificationBadge } from "./NotificationBadge";

const meta = { title: "Components/Badge" } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

// 피그마 Badge 컴포넌트 세트와 같은 배치다. 행은 크기와 스타일, 열은 색
const ROWS: [BadgeSize, BadgeVariant][] = [
  ["large", "subtle"],
  ["large", "solid"],
  ["small", "subtle"],
  ["small", "solid"],
];
const BADGE_COLORS: BadgeColor[] = ["gray", "primary", "positive", "negative", "cautionary"];

const styles = StyleSheet.create({
  stack: {
    gap: SPACING["16"],
    padding: SPACING["16"],
  },
  // alignItems 를 주지 않으면 stretch 라 크기가 다른 배지가 같은 높이로 늘어난다
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING["16"],
  },
});

export const Variants: Story = {
  render: () => (
    <View style={styles.stack}>
      {ROWS.map(([size, variant]) => (
        <View key={`${size}-${variant}`} style={styles.row}>
          {BADGE_COLORS.map((color) => (
            <Badge key={color} label="배지" size={size} variant={variant} color={color} />
          ))}
        </View>
      ))}
    </View>
  ),
};

export const Notification: Story = {
  render: () => (
    <View style={styles.stack}>
      <View style={styles.row}>
        <NotificationBadge type="dot" />
        {[3, 99, 100].map((count) => (
          <NotificationBadge key={count} type="count" count={count} />
        ))}
      </View>
    </View>
  ),
};
