import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { LAYOUT, RADIUS, SPACING } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Button } from "../button/Button";
import type { MainAction } from "./BottomBar";

// 피그마 Orientation. 세로에는 버튼이 없다. 세로 화면의 핵심 버튼은 BottomBar 가 맡는다
export type PanelProps = { children: ReactNode } & (
  | { orientation: "landscape"; action?: MainAction }
  | { orientation: "portrait" }
);

export function Panel({ children, ...form }: PanelProps) {
  const styles = useStyles();
  if (form.orientation === "portrait") {
    return <View style={styles.panel}>{children}</View>;
  }
  // 가로는 높이를 채우고 버튼이 맨 아래에 붙는다. 긴 해설은 패널 안에서 스크롤한다
  return (
    <View style={[styles.panel, styles.landscape]}>
      {/* 화면이 바깥에 세로 스크롤을 두어도 Android 에서 패널 안이 스크롤되게 한다 */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} nestedScrollEnabled>
        {children}
      </ScrollView>
      {form.action && <Button size="xlarge" {...form.action} />}
    </View>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    panel: {
      padding: SPACING["24"],
      gap: SPACING["24"],
      borderRadius: RADIUS.lg,
      backgroundColor: c.background.alternative,
    },
    // 피그마 폭 420 은 토큰 layout.panel. 좁은 자리에서는 넘치지 않는다
    landscape: { width: LAYOUT.panel, maxWidth: "100%", alignSelf: "stretch" },
    scroll: { flex: 1 },
    content: { gap: SPACING["24"] },
  }),
);
