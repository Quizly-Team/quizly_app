import { useMemo } from "react";
import { StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SPACING } from "../../../shared/constants/theme";
import { useWindowLayout } from "../../../shared/layout/useWindowLayout";

// 피그마 공통 규칙의 본문 틀. 좌우는 여백과 기기가 비워 두는 폭 중 큰 쪽, 헤더 아래 16 또는 24, 넓은 화면은 최대 640 가운데.
// bottom 은 본문 아래에 겹치는 것 (접힌 시트) 의 높이다. 본문만 스크롤되고 그 밑에 가리지 않는다
export function useBodyFrame(bottom = 0) {
  const layout = useWindowLayout();
  const { left, right } = useSafeAreaInsets();
  const { headerGap, gutter, contentMax } = layout;
  const styles = useMemo(
    () =>
      StyleSheet.create({
        body: {
          paddingTop: headerGap,
          paddingBottom: SPACING["24"] + bottom,
          paddingLeft: Math.max(gutter, left),
          paddingRight: Math.max(gutter, right),
        },
        column: { width: "100%", maxWidth: contentMax, alignSelf: "center", gap: SPACING["24"] },
      }),
    [headerGap, gutter, contentMax, left, right, bottom],
  );
  return { layout, styles };
}
