import { useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";

export interface ProgressProps {
  // 지금 문제 번호. 1부터다
  current: number;
  total: number;
}

// 숫자가 바뀔 때의 움직임. MDC-Android MaterialFadeThrough 의 값이다. Theme.MaterialComponents 의 motionDurationLong1 300ms 중 앞 35% 에 옛 글자가 사라지고,
// 나머지에 새 글자가 0.92 배에서 커지며 나타난다. 곡선은 motionEasingStandard (FastOutSlowIn)
const FADE_THROUGH = {
  out: { duration: 105, easing: Easing.bezier(0.4, 0, 0.2, 1) },
  in: { duration: 195, easing: Easing.bezier(0.4, 0, 0.2, 1) },
  from: 0.92,
};

// 알약 높이 22 (피그마)
const HEIGHT = SPACING["20"] + SPACING["2"];

const useStyles = themed((c) =>
  StyleSheet.create({
    pill: {
      height: HEIGHT,
      paddingHorizontal: SPACING["12"],
      borderRadius: RADIUS.full,
      backgroundColor: c.fill.alternative,
      alignItems: "center",
      justifyContent: "center",
    },
    label: { ...TYPOGRAPHY["text-2xs"].semibold, color: c.gray.neutral },
  }),
);

// 몇 번째 문제인지 알리는 알약. 누를 수 없다
export function Progress({ current, total }: ProgressProps) {
  const styles = useStyles();
  const label = `${current} / ${total}`;
  const [shown, setShown] = useState(label);
  const [fade] = useState(() => new Animated.Value(1));
  const [moving] = useState(() => ({
    opacity: fade,
    transform: [
      { scale: fade.interpolate({ inputRange: [0, 1], outputRange: [FADE_THROUGH.from, 1] }) },
    ],
  }));
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    if (label === shown) return;
    if (reduceMotion) {
      // 한 뷰의 값 하나라 setValue 가 사이 모양을 만들지 않는다
      fade.setValue(1);
      setShown(label);
      return;
    }
    // 도는 움직임을 멈추고 지금 자리에서 사라지기 시작한다
    Animated.timing(fade, { toValue: 0, ...FADE_THROUGH.out, useNativeDriver: true }).start(
      ({ finished }) => {
        if (!finished) return;
        setShown(label);
        Animated.timing(fade, { toValue: 1, ...FADE_THROUGH.in, useNativeDriver: true }).start();
      },
    );
  }, [label, shown, reduceMotion, fade]);
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`${total}문제 중 ${current}번째`}
      style={styles.pill}
    >
      <Animated.Text style={[styles.label, moving]}>{shown}</Animated.Text>
    </View>
  );
}
