import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SPACING } from "../../constants/theme";
import { useBreakpoint } from "../../layout/useBreakpoint";
import { themed } from "../../theme/themed";
import { Button } from "../button/Button";

// 화면의 핵심 동작 하나. 라벨만 바꿔 쓴다 (피그마 Bottom Bar, Panel 의 버튼 속성)
export interface MainAction {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

// 피그마 Device. Tablet 좌우 40, Phone 좌우 20
const SIDE = { tablet: SPACING["40"], phone: SPACING["20"] } as const;

// 화면 맨 아래에 둔다. 스크롤 상자 밖, 그 형제로 놓아야 내용이 스크롤돼도 보인다
export function BottomBar({ label, onPress, disabled }: MainAction) {
  const styles = useStyles();
  const side = SIDE[useBreakpoint()];
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        // 버튼과 시스템 영역 사이는 언제나 16. 좌우는 안전 영역이 여백보다 크면 그 값 (피그마 세트 설명)
        {
          paddingBottom: SPACING["16"] + insets.bottom,
          paddingLeft: Math.max(side, insets.left),
          paddingRight: Math.max(side, insets.right),
        },
      ]}
    >
      <Button size="xlarge" label={label} onPress={onPress} disabled={disabled} />
    </View>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    // 위쪽 선으로 내용과 나눈다. 피그마 선 두께 1, 두께 토큰이 없다
    bar: {
      paddingTop: SPACING["16"],
      backgroundColor: c.background.normal,
      borderTopWidth: 1,
      borderColor: c.line.normal,
    },
  }),
);
