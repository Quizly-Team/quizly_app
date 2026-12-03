import { Pressable, StyleSheet, View } from "react-native";

import { RADIUS, SPACING } from "../../constants/theme";
import { touchSlop } from "../../layout/touchSlop";
import { themed } from "../../theme/themed";

export type SwitchSize = "medium" | "small";

export interface SwitchProps {
  // 피그마 Active
  checked: boolean;
  // 다음 값은 쓰는 쪽이 정한다. Checkbox 와 같은 모양이다
  onPress: () => void;
  // 글자가 없어 스크린 리더가 읽을 이름을 받는다. 옆에 놓는 글자와 같은 말을 준다
  accessibilityLabel: string;
  size?: SwitchSize;
  disabled?: boolean;
}

// 피그마 손잡이 effect 의 모양 (x 0, y 1, 흐림 3). theme.ts 에 그림자 모양 토큰이 없어 색만 토큰에서 꺼낸다 (docs/ai/plan/30.md Q1)
const THUMB_SHADOW = { offsetX: 0, offsetY: 1, blurRadius: 3 };

// 같은 hex 의 토큰이 여럿이면 다크 값까지 보고 골랐다 (docs/ai/plan/30.md Step 0-2)
const useTones = themed((c) => ({
  track: StyleSheet.create({
    off: { backgroundColor: c.fill.strong },
    on: { backgroundColor: c.primary.normal },
    disabled: { backgroundColor: c.fill.disable },
  }),
  thumb: StyleSheet.create({
    normal: {
      backgroundColor: c.static.white,
      boxShadow: [{ ...THUMB_SHADOW, color: c.shadow.key }],
    },
    disabled: { backgroundColor: c.gray.disable },
  }),
}));

// 손잡이는 트랙 높이의 정사각 칸 가운데에 있다. 피그마의 손잡이 여백(4, 3)을 레이아웃이 낸다
const switchSize = (width: number, height: number, thumb: number) => {
  const v = touchSlop(height);
  const h = touchSlop(width);
  return {
    hitSlop: { top: v, bottom: v, left: h, right: h },
    ...StyleSheet.create({
      track: { width, height },
      slot: { width: height, height },
      thumb: { width: thumb, height: thumb },
    }),
  };
};

const SIZES = {
  // 트랙 52 = 48 + 4, 높이 32, 손잡이 24
  medium: switchSize(SPACING["48"] + SPACING["4"], SPACING["32"], SPACING["24"]),
  // 트랙 40, 높이 24, 손잡이 18 = 16 + 2
  small: switchSize(SPACING["40"], SPACING["24"], SPACING["16"] + SPACING["2"]),
};

export function Switch({
  checked,
  onPress,
  accessibilityLabel,
  size = "medium",
  disabled = false,
}: SwitchProps) {
  const t = useTones();
  const sized = SIZES[size];
  return (
    <Pressable
      accessibilityRole="switch"
      aria-checked={checked}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      hitSlop={sized.hitSlop}
      style={[
        styles.track,
        checked && styles.on,
        sized.track,
        t.track[disabled ? "disabled" : checked ? "on" : "off"],
      ]}
    >
      <View style={[styles.center, sized.slot]}>
        <View style={[styles.round, sized.thumb, t.thumb[disabled ? "disabled" : "normal"]]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: "row", borderRadius: RADIUS.full },
  // 켜면 손잡이 칸이 오른쪽 끝으로 간다
  on: { justifyContent: "flex-end" },
  center: { alignItems: "center", justifyContent: "center" },
  round: { borderRadius: RADIUS.full },
});
