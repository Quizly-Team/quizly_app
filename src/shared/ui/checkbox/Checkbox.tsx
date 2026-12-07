import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet } from "react-native";

import { RADIUS, SPACING } from "../../constants/theme";
import { touchSlop } from "../../layout/touchSlop";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { ICON_SIZE, Icon } from "../icon/Icon";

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

// Android MaterialCheckBox 의 값 그대로다 (docs/ai/plan/36.md Step 0-1). 켤 때 칸과 표시가 0.6 배에서 커지고 끌 때 0.6 배로 준다. 면은 두 쪽 다 50ms 에 나타나고 사라진다
const MOTION = {
  from: 0.6,
  on: { duration: 350, easing: Easing.bezier(0.1, 0.7, 0.1, 1) },
  off: { duration: 150, easing: Easing.bezier(0.3, 0, 0.8, 0.2) },
  fade: { duration: 50, easing: Easing.linear },
};

// lucide check "M20 6 9 17l-5-5" 의 길이 (11√2 + 5√2)
const CHECK_LENGTH = 16 * Math.SQRT2;
const CHECK_DASH = [CHECK_LENGTH, CHECK_LENGTH];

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

// 켜짐으로 가는 두 값. grow 는 크기와 체크가 그려진 정도, fade 는 면이 보이는 정도다. 처음 렌더는 끝 값에서 움직이지 않는다
function useCheckMotion(isOn: boolean) {
  const target = isOn ? 1 : 0;
  const [grow] = useState(() => new Animated.Value(target));
  const [fade] = useState(() => new Animated.Value(target));
  const last = useRef(target);
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    if (last.current === target) return;
    last.current = target;
    if (reduceMotion) {
      grow.setValue(target);
      fade.setValue(target);
      return;
    }
    // 체크의 선은 native driver 가 받지 않아 두 값 모두 JS 로 돈다
    Animated.parallel([
      Animated.timing(grow, {
        toValue: target,
        ...MOTION[target ? "on" : "off"],
        useNativeDriver: false,
      }),
      Animated.timing(fade, { toValue: target, ...MOTION.fade, useNativeDriver: false }),
    ]).start();
  }, [target, reduceMotion, grow, fade]);
  return { grow, fade };
}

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
              { scale: grow.interpolate({ inputRange: [0, 1], outputRange: [MOTION.from, 1] }) },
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

// 체크는 MaterialCheckBox 의 trimPathEnd 처럼 그려진다. 선 속성은 Animated 가 lucide 안의 선까지 넣지 못해 값을 따라 다시 그린다 (docs/ai/plan/36.md Step 0-2)
function DrawnCheck({
  grow,
  size,
  color,
  isShown,
}: {
  grow: Animated.Value;
  size: IconSize;
  color: string;
  isShown: boolean;
}) {
  // 처음은 다 그린 체크다. 꺼진 칸이면 면이 투명해 보이지 않는다
  const [drawn, setDrawn] = useState(1);
  useEffect(() => {
    const id = grow.addListener(({ value }) => setDrawn(value));
    return () => grow.removeListener(id);
  }, [grow]);
  if (!isShown) return null;
  const isDrawing = drawn < 1;
  return (
    <Icon
      name="check"
      size={size}
      weight="bold"
      color={color}
      strokeDasharray={isDrawing ? CHECK_DASH : undefined}
      strokeDashoffset={isDrawing ? CHECK_LENGTH * (1 + drawn) : undefined}
    />
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  box: { borderRadius: RADIUS.xs },
  // 빈 칸 위에 겹친다. 칸 가운데 정렬을 그대로 받는다
  layer: { position: "absolute" },
});
