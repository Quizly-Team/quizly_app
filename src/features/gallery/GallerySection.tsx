import type { ReactNode } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";

// 갤러리 페이지의 바탕. src/app 안의 파일은 _ 로 시작해도 라우트가 되어 (expo-router _ctx-shared.js) 여기 둔다
export function GalleryPage({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  // 가로에서 카메라 구멍과 둥근 모서리를 피한다 (BottomBar 와 같은 max(20, inset))
  const sides = {
    paddingLeft: Math.max(SPACING["20"], insets.left),
    paddingRight: Math.max(SPACING["20"], insets.right),
  };
  return (
    // iOS 26 머리줄은 투명해서 그 높이만큼 내용을 내려야 한다. RN 기본값은 never 다
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.content, sides]}
      contentInsetAdjustmentBehavior="automatic"
    >
      {children}
    </ScrollView>
  );
}

interface GallerySectionProps {
  title: string;
  children: ReactNode;
  // 폭을 채우는 컴포넌트 (Cell, Accordion, Callout) 는 세로로 쌓는다. 기본은 가로로 늘어놓고 넘치면 줄을 바꾼다
  column?: boolean;
}

export function GallerySection({ title, children, column = false }: GallerySectionProps) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={column ? styles.column : styles.row}>{children}</View>
    </View>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: c.background.normal },
    content: { padding: SPACING["20"], gap: SPACING["32"] },
    section: { gap: SPACING["12"] },
    title: { ...TYPOGRAPHY["text-1sm"].semibold, color: c.gray.alternative },
    row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: SPACING["16"] },
    column: { gap: SPACING["12"] },
  }),
);
