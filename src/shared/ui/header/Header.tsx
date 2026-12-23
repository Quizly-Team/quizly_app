import { isLiquidGlassAvailable } from "expo-glass-effect";
import { useMemo, useState } from "react";
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { LAYOUT, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { useFade } from "../../lib/useFade";
import { themed } from "../../theme/themed";
import { GlassGroup, GlassItem, type GlassItems } from "../glass/GlassGroup";

export interface HeaderProps {
  // 피그마 Title Text. 없으면 Show Title 끔이다. 버튼 자리는 그대로다
  title?: string;
  // 피그마 Title. center 는 하위 화면, leading 은 탭 첫 화면
  titleAlign?: "center" | "leading";
  // 피그마 Leading Buttons, Trailing Buttons. 없으면 Show Leading, Show Trailing 끔이다
  left?: GlassItems;
  right?: GlassItems;
  // 피그마 Scroll Edge. 내용이 헤더 아래로 지나가는 동안 켠다
  scrolled?: boolean;
}

// 피그마 Bar 높이 44 와 그 안 간격 12
const BAR_HEIGHT = SPACING["40"] + SPACING["4"];
// 본문과 같은 좌우 여백. 피그마 예시 프레임의 좌우 20 이다
const SIDE_MARGIN = SPACING["20"];
// Scroll Edge 흐림이 바 아래로 내려오는 길이. 피그마 Scroll Edge 가 Bar 아래 16 까지 덮는다
const EDGE_HEIGHT = SPACING["16"];
// Material AppBarLayout 의 lift on scroll 색 바뀜. motionDurationMedium2 300ms, motionEasingStandard cubic-bezier(0.2, 0, 0, 1)
const EDGE_MOTION = { in: 300, out: 300, easing: Easing.bezier(0.2, 0, 0, 1) };

// 한 묶음의 버튼. iOS 26 머리줄에서는 시스템이 묶음마다 유리 판 하나를 그려 항목만 놓는다. 그 밖에는 피그마 판까지 그린다
export function HeaderButtons({ items }: { items: GlassItems }) {
  if (Platform.OS === "ios" && isLiquidGlassAvailable()) {
    return (
      <View style={styles.row}>
        {items.map((item) => (
          <GlassItem key={item.icon ?? item.label} item={item} showPressed />
        ))}
      </View>
    );
  }
  return <GlassGroup items={items} />;
}

// 화면 맨 위 머리 줄의 피그마 모양. Android 머리줄과 Storybook 이 그린다. 화면은 headerOptions 로 쓴다
export function Header({
  title,
  titleAlign = "center",
  left,
  right,
  scrolled = false,
}: HeaderProps) {
  const t = useStyles();
  const edge = useFade(scrolled, EDGE_MOTION);
  const edgeStyle = useMemo(() => [t.edge, { opacity: edge }], [t.edge, edge]);
  // center 는 양옆 자리를 넓은 쪽 묶음 폭 이상으로 같게 늘려 제목을 가운데에 붙잡는다. 제목이 길면 제목이 줄어든다
  const [widths, setWidths] = useState({ left: 0, right: 0 });
  const measure = (side: "left" | "right") => (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    setWidths((prev) => (prev[side] === width ? prev : { ...prev, [side]: width }));
  };
  const minWidth = Math.max(left ? widths.left : 0, right ? widths.right : 0);
  const side = useMemo(() => [styles.side, { minWidth }], [minWidth]);
  const isCenter = titleAlign === "center";

  return (
    <View style={t.header}>
      <View style={styles.bar}>
        {(isCenter || left) && (
          <View style={isCenter ? side : undefined}>
            {left && (
              <View onLayout={measure("left")}>
                <HeaderButtons items={left} />
              </View>
            )}
          </View>
        )}
        <View style={isCenter ? styles.centerTitle : styles.leadingTitle}>
          {title !== undefined && (
            <Text accessibilityRole="header" numberOfLines={1} style={t.title}>
              {title}
            </Text>
          )}
        </View>
        {(isCenter || right) && (
          <View style={isCenter ? [side, styles.end] : undefined}>
            {right && (
              <View onLayout={measure("right")}>
                <HeaderButtons items={right} />
              </View>
            )}
          </View>
        )}
      </View>
      <Animated.View pointerEvents="none" style={edgeStyle} />
    </View>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    header: { backgroundColor: c.background.normal, paddingHorizontal: SIDE_MARGIN },
    title: { ...TYPOGRAPHY["text-1md"].semibold, color: c.gray.normal },
    // 피그마 Scroll Edge 는 바탕색으로 덮고 아래로 흐려진다 (soft 하나). 바 아래로 넘쳐 내용 위에 그린다
    edge: {
      position: "absolute",
      top: "100%",
      left: 0,
      right: 0,
      height: EDGE_HEIGHT,
      backgroundImage: `linear-gradient(${c.background.normal}, ${c.background.normal}00)`,
    },
  }),
);

const styles = StyleSheet.create({
  // 피그마 폭 최대 1200. 넓은 화면에서 가운데에 둔다
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING["12"],
    minHeight: BAR_HEIGHT,
    width: "100%",
    maxWidth: LAYOUT["content-max"],
    alignSelf: "center",
  },
  row: { flexDirection: "row", alignItems: "center" },
  side: { flexGrow: 1, flexBasis: 0, flexDirection: "row" },
  end: { justifyContent: "flex-end" },
  centerTitle: { flexShrink: 1, alignItems: "center" },
  leadingTitle: { flex: 1 },
});
