import { ScrollView, StyleSheet, Text, View } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { Spinner, type SpinnerColor } from "../../shared/ui/spinner/Spinner";

const COLORS: SpinnerColor[] = ["primary", "assistive", "inverse"];
const SIZES = ["small", "medium", "large"] as const;

// 기기에서 세 색과 세 크기가 도는지, 동작 줄이기를 켜면 멈추는지 본다
export default function SpinnerGallery() {
  const styles = useStyles();
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      // iOS 26 머리줄은 투명해서 그 높이만큼 내용을 내려야 한다 (#92)
      contentInsetAdjustmentBehavior="automatic"
    >
      {COLORS.map((color) => (
        <View key={color} style={styles.group}>
          <Text style={styles.label}>{color}</Text>
          <View style={[styles.row, color === "inverse" && styles.inverse]}>
            {SIZES.map((size) => (
              <Spinner
                key={size}
                size={size}
                color={color}
                accessibilityLabel={`${color} ${size} 불러오는 중`}
              />
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background.normal },
    content: { padding: SPACING["24"], gap: SPACING["32"] },
    group: { gap: SPACING["12"] },
    label: { ...TYPOGRAPHY["text-2sm"].semibold, color: c.gray.normal },
    row: { flexDirection: "row", alignItems: "center", gap: SPACING["40"] },
    // 피그마 "Inverse 미리보기" 처럼 초록 면 위에 놓는다
    inverse: {
      alignSelf: "flex-start",
      paddingVertical: SPACING["16"],
      paddingHorizontal: SPACING["24"],
      borderRadius: RADIUS.md,
      backgroundColor: c.primary.normal,
    },
  }),
);
