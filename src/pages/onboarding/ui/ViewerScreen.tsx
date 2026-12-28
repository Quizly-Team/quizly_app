import { useRef, useState } from "react";
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../../shared/constants/theme";
import { useWindowLayout } from "../../../shared/layout/useWindowLayout";
import { themed } from "../../../shared/theme/themed";
import { BottomBar } from "../../../shared/ui/layout/BottomBar";
import { MATERIALS, type MaterialId } from "../model/content";

export interface ViewerScreenProps {
  material: MaterialId;
  // 문제의 근거 카드에서 열면 (F-3c) 그 쪽이 바로 열리고 그 쪽에 형광펜이 있다. 없으면 1쪽부터 (F-1b)
  evidencePage?: number;
  // 고르기 전 미리보기 (F-1b) 에만 있는 아래 버튼
  onStart?: () => void;
}

// shortcut: 쪽 그림이 아직 없어 A4 비율 회색 자리로 둔다, 예시 자료 그림을 받으면 Image 로 바꾼다
const A4_RATIO = Math.SQRT2;
const PAGE_GAP = SPACING["8"];

const useStyles = themed((c) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background.normal },
    pages: { flex: 1 },
    list: { alignItems: "center", gap: PAGE_GAP },
    page: { alignItems: "center", justifyContent: "center", backgroundColor: c.fill.alternative },
    pageLabel: { ...TYPOGRAPHY["text-2xs"].semibold, color: c.gray.alternative },
    // 피그마 Quiz/Page Number
    indicator: {
      position: "absolute",
      paddingVertical: SPACING["4"],
      paddingHorizontal: SPACING["12"],
      borderRadius: RADIUS.full,
      backgroundColor: c.dimmer.normal,
    },
    indicatorLabel: { ...TYPOGRAPHY["text-2sm"].semibold, color: c.static.white },
  }),
);

// 피그마 F-1b, F-3c 자료 뷰어. 위아래로 넘기고 오른쪽 아래 숫자가 지금 보는 쪽을 따라간다
export function ViewerScreen({ material, evidencePage, onStart }: ViewerScreenProps) {
  const styles = useStyles();
  const { pageCount } = MATERIALS[material];
  const insets = useSafeAreaInsets();
  const layout = useWindowLayout();
  const window = useWindowDimensions();
  const side = Math.max(layout.gutter, insets.left, insets.right);
  // 좁은 화면은 쪽이 화면 폭을 꽉 채우고, 넓은 화면은 본문과 같은 폭이다 (피그마 공통 규칙)
  const pageWidth = layout.contentMax
    ? Math.min(layout.contentMax, window.width - side * 2)
    : window.width;
  const pageHeight = pageWidth * A4_RATIO;
  const stride = pageHeight + PAGE_GAP;
  const firstPage = evidencePage ?? 1;
  const [current, setCurrent] = useState(firstPage);
  // 처음 한 번 근거 쪽으로 옮긴다. contentOffset 은 웹 (Storybook) 이 받지 않는다
  const scroller = useRef<ScrollViewInstance>(null);
  const placed = useRef(false);
  const handleContentSize = () => {
    if (placed.current) return;
    placed.current = true;
    scroller.current?.scrollTo({ y: (firstPage - 1) * stride, animated: false });
  };

  // 화면 가운데에 걸친 쪽이 지금 쪽이다. 끝까지 내리면 마지막 쪽
  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    const atEnd = contentOffset.y + layoutMeasurement.height >= contentSize.height - 1;
    const middle = contentOffset.y + layoutMeasurement.height / 2 - insets.top;
    const page = atEnd ? pageCount : Math.floor(middle / stride) + 1;
    setCurrent(Math.min(pageCount, Math.max(1, page)));
  };

  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);
  return (
    <View style={styles.screen}>
      <View style={styles.pages}>
        {/* 머리줄은 쪽 위에 떠 있다. 쪽은 위 Safe Area 바로 아래에서 시작한다 */}
        <ScrollView
          ref={scroller}
          onContentSizeChange={handleContentSize}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.list,
            { paddingTop: insets.top, paddingBottom: onStart ? 0 : insets.bottom },
          ]}
        >
          {pages.map((page) => (
            <View key={page} style={[styles.page, { width: pageWidth, height: pageHeight }]}>
              <Text style={styles.pageLabel}>
                {page === evidencePage
                  ? `${page}쪽 이미지 (근거 문장에 형광펜)`
                  : `${page}쪽 이미지`}
              </Text>
            </View>
          ))}
        </ScrollView>
        <View
          accessible
          accessibilityLabel={`${pageCount}쪽 중 ${current}쪽`}
          style={[
            styles.indicator,
            { right: side, bottom: SPACING["16"] + (onStart ? 0 : insets.bottom) },
          ]}
        >
          <Text style={styles.indicatorLabel}>{`${current} / ${pageCount}`}</Text>
        </View>
      </View>
      {onStart && <BottomBar label="이 자료로 문제 풀기" onPress={onStart} />}
    </View>
  );
}
