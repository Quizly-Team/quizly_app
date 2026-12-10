import { StyleSheet, View } from "react-native";

import { SPACING } from "../../constants/theme";
import { themed } from "../../theme/themed";

export interface DividerProps {
  // 피그마 Type. Horizontal 은 목록 줄 사이, Vertical 은 옆으로 놓인 글자나 버튼 사이, Section 은 큰 덩어리 사이
  type?: "horizontal" | "vertical" | "section";
}

export function Divider({ type = "horizontal" }: DividerProps) {
  const styles = useStyles();
  return <View style={styles[type]} />;
}

// 선 색은 같은 hex 의 fill.disable 도 두 모드 값이 같다. 선이라 line.normal 이다 (Accordion 구분선, Button 테두리와 같은 선택)
const useStyles = themed((c) =>
  StyleSheet.create({
    // 피그마 선 두께 1. 두께 토큰이 없다. 가로 폭은 놓이는 자리를 채운다
    horizontal: { alignSelf: "stretch", borderBottomWidth: 1, borderColor: c.line.normal },
    vertical: { height: SPACING["20"], borderLeftWidth: 1, borderColor: c.line.normal },
    section: {
      alignSelf: "stretch",
      height: SPACING["12"],
      backgroundColor: c.background.alternative,
    },
  }),
);
