import { useState } from "react";
import { Animated, Easing, Pressable, StyleSheet } from "react-native";

import { RADIUS, SPACING } from "../../constants/theme";
import { touchSlop } from "../../layout/touchSlop";
import { CHECK_MOTION, useCheckMotion } from "../../lib/useCheckMotion";
import { themed } from "../../theme/themed";
import { DrawnCheck, ICON_SIZE, Icon } from "../icon/Icon";

export type CheckboxSize = "medium" | "small";

export interface CheckboxProps {
  // 피그마 State. "mixed" 는 Indeterminate (하위 항목 중 일부만 골랐을 때) 이고 RN aria-checked 의 값 그대로다
  checked: boolean | "mixed";
  // 다음 값은 쓰는 쪽이 정한다. 일부 선택을 누르면 전부 고를지 전부 풀지는 화면의 뜻이다
  onPress: () => void;
  // 글자가 없어 스크린 리더가 읽을 이름을 받는다. 옆에 놓는 글자와 같은 말을 준다
  accessibilityLabel: string;
  size?: CheckboxSize;
  disabled?: boolean;
}

type IconSize = (typeof ICON_SIZE)[number];

// 피그마 stroke 1.5. 두께 토큰이 없다
const STROKE = 1.5;

// 빈 칸은 선만, 고른 칸은 면만 있다. 같은 hex 의 토큰이 여럿이면 다크 값까지 보고 골랐다 (docs/ai/plan/28.md Step 0-2)
const useTones = themed((c) => ({
  mark: { normal: c.static.white, disabled: c.gray.disable },
  off: StyleSheet.create({
    normal: { borderWidth: STROKE, borderColor: c.line.strong },
    disabled: { borderWidth: STROKE, borderColor: c.line.normal, backgroundColor: c.fill.disable },
  }),
  on: StyleSheet.create({
    normal: { backgroundColor: c.primary.normal },
    disabled: { backgroundColor: c.fill.disable },
  }),
}));

// 피그마 칸 가운데에 네모가 있다. 터치 영역은 칸에서 사방으로 번진다 (피그마 Touch Area)
const boxSize = (frame: number, box: number, icon: IconSize) => ({
  icon,
  hitSlop: touchSlop(frame),
  ...StyleSheet.create({
    frame: { width: frame, height: frame },
    box: { width: box, height: box },
  }),
});

const SIZES = {
  // 칸 24, 네모 18 = 16 + 2
  medium: boxSize(SPACING["24"], SPACING["16"] + SPACING["2"], 16),
  // 칸 20, 네모 14 = 12 + 2
  small: boxSize(SPACING["20"], SPACING["12"] + SPACING["2"], 12),
};

export function Checkbox({
  checked,
  onPress,
  accessibilityLabel,
  size = "medium",
  disabled = false,
}: CheckboxProps) {
  const t = useTones();
  const sized = SIZES[size];
  const state = disabled ? "disabled" : "normal";
  // 끄는 동안에도 앞의 표시가 남아 흐려진다. 체크와 일부 선택 사이는 바로 바뀐다 (docs/ai/plan/36.md Step 0-3)
  const [mark, setMark] = useState(checked === "mixed" ? "minus" : "check");
  const nextMark = checked === "mixed" ? "minus" : checked ? "check" : mark;
  if (nextMark !== mark) setMark(nextMark);
  const { grow, fade } = useCheckMotion(checked !== false);
  return (
    <Pressable
      accessibilityRole="checkbox"
      aria-checked={checked}
      // RN Android 는 checked 가 "mixed" 일 때만 이름을 다시 만들어 mixed 에서 돌아와도 ", mixed" 가 남는다 (BaseViewManager.java 434-449). busy 키가 있으면 매번 다시 만든다. false 라 읽는 말은 늘지 않는다 (#44)
      aria-busy={false}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      hitSlop={sized.hitSlop}
      style={[styles.center, sized.frame]}
    >
      {/* 빈 칸은 켜짐이 끝나는 순간까지 남는다 */}
      <Animated.View
        style={[
          styles.box,
          sized.box,
          t.off[state],
          {
            opacity: grow.interpolate({
              inputRange: [0, 1],
              outputRange: [1, 0],
              easing: Easing.step1,
            }),
          },
        ]}
      />
      <Animated.View
        style={[
          styles.center,
          styles.box,
          styles.layer,
          sized.box,
          t.on[state],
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
        {mark === "minus" && (
          <Icon name="minus" size={sized.icon} weight="bold" color={t.mark[state]} />
        )}
        {/* 가로줄을 보이는 동안에도 붙여 두어 그려진 정도를 따라간다. 도중에 체크로 바뀌어도 첫 프레임이 맞다 */}
        <DrawnCheck
          grow={grow}
          size={sized.icon}
          color={t.mark[state]}
          isShown={mark === "check"}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  box: { borderRadius: RADIUS.xs },
  // 빈 칸 위에 겹친다. 칸 가운데 정렬을 그대로 받는다
  layer: { position: "absolute" },
});
