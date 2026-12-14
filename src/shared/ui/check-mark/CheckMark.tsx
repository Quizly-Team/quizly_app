import { Animated, Easing, Pressable, StyleSheet } from "react-native";

import { SPACING } from "../../constants/theme";
import { touchSlop } from "../../layout/touchSlop";
import { CHECK_MOTION, useCheckMotion } from "../../lib/useCheckMotion";
import { themed } from "../../theme/themed";
import { DrawnCheck, ICON_SIZE, Icon } from "../icon/Icon";

export type CheckMarkSize = "medium" | "small";

export interface CheckMarkProps {
  // 피그마 Checked. 스크린 리더에는 선택됨으로 알린다 (docs/ai/plan/46.md Step 0-4)
  checked: boolean;
  // 다음 값은 쓰는 쪽이 정한다. Checkbox 와 같은 모양이다
  onPress: () => void;
  // 글자가 없어 스크린 리더가 읽을 이름을 받는다. 옆에 놓는 글자와 같은 말을 준다
  accessibilityLabel: string;
  size?: CheckMarkSize;
  disabled?: boolean;
}

// 고른 것만 초록이고 고르지 않은 것과 비활성은 옅은 회색이다 (피그마 세트 PNG 픽셀, docs/ai/plan/46.md Step 0-2)
const useTones = themed((c) => ({
  on: { normal: c.primary.normal, disabled: c.gray.disable },
  off: c.gray.disable,
}));

// 칸 가운데에 체크가 있고 피그마는 둘이 같은 크기다. 터치 영역은 칸에서 사방으로 번진다 (피그마 Touch Area)
const checkSize = (frame: number, icon: (typeof ICON_SIZE)[number]) => ({
  icon,
  hitSlop: touchSlop(frame),
  ...StyleSheet.create({ frame: { width: frame, height: frame } }),
});

const SIZES = {
  // 칸 20, 체크 20
  medium: checkSize(SPACING["20"], 20),
  // 칸 16, 체크 16
  small: checkSize(SPACING["16"], 16),
};

export function CheckMark({
  checked,
  onPress,
  accessibilityLabel,
  size = "medium",
  disabled = false,
}: CheckMarkProps) {
  const t = useTones();
  const sized = SIZES[size];
  const { grow, fade } = useCheckMotion(checked);
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={checked}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      hitSlop={sized.hitSlop}
      style={[styles.center, sized.frame]}
    >
      {/* 회색 체크는 켜짐이 끝나는 순간까지 남는다 (Checkbox 의 빈 칸과 같다) */}
      <Animated.View
        style={{
          opacity: grow.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 0],
            easing: Easing.step1,
          }),
        }}
      >
        <Icon name="check" size={sized.icon} weight="bold" color={t.off} />
      </Animated.View>
      <Animated.View
        style={[
          styles.layer,
          {
            opacity: fade,
            transform: [
              {
                scale: grow.interpolate({
                  inputRange: [0, 1],
                  outputRange: [CHECK_MOTION.from, 1],
                }),
              },
            ],
          },
        ]}
      >
        <DrawnCheck
          grow={grow}
          size={sized.icon}
          color={t.on[disabled ? "disabled" : "normal"]}
          isShown
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  // 회색 체크 위에 겹친다. 가운데 정렬을 그대로 받는다
  layer: { position: "absolute" },
});
