import { StyleSheet, Text, View } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { formatNotificationCount } from "./notificationCount";

export type NotificationBadgeProps = { type: "dot" } | { type: "count"; count: number };

export function NotificationBadge(props: NotificationBadgeProps) {
  const styles = useStyles();
  if (props.type === "dot") return <View style={styles.dot} />;
  return (
    <View style={styles.count}>
      <Text style={styles.countLabel}>{formatNotificationCount(props.count)}</Text>
    </View>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    dot: {
      width: SPACING["8"],
      height: SPACING["8"],
      borderRadius: RADIUS.full,
      backgroundColor: c.status.negative.normal,
    },
    // 기본 글자 크기에서 한 자리 수도 원이 되도록 최소 폭을 높이와 같게 둔다 (피그마 Count "3" 이 20x20)
    count: {
      minWidth: SPACING["20"],
      paddingHorizontal: SPACING["4"],
      paddingVertical: SPACING["2"],
      borderRadius: RADIUS.full,
      backgroundColor: c.status.negative.normal,
      alignItems: "center",
    },
    countLabel: { ...TYPOGRAPHY["text-2xs"].semibold, color: c.static.white },
  }),
);
