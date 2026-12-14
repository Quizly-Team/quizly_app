import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet } from "react-native";

import { RADIUS, SPACING } from "../../constants/theme";
import { touchSlop } from "../../layout/touchSlop";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";

export type RadioSize = "medium" | "small";

export interface RadioProps {
  // 피그마 State
  checked: boolean;
  // 고른 값은 쓰는 쪽이 정한다. 이미 고른 것을 다시 눌러도 부른다
  onPress: () => void;
  // 글자가 없어 스크린 리더가 읽을 이름을 받는다. 옆에 놓는 글자와 같은 말을 준다
  accessibilityLabel: string;
  size?: RadioSize;
  disabled?: boolean;
}

// 피그마 stroke 1.5. 두께 토큰이 없다
const STROKE = 1.5;

// AOSP RadioButton 의 켬, 끔 그림 값이다. MaterialRadioButton 이 쓰는 AppCompat abc_btn_radio_material_anim 도 같다 (docs/ai/plan/45.md Step 0-1)
const FAST_OUT_SLOW_IN = Easing.bezier(0.4, 0, 0.2, 1);
// btn_radio_to_on_mtrl_animation_interpolator_0 "M 0,0 c 0.4,0 0.4,1 1,1"
const RING = Easing.bezier(0.4, 0, 0.4, 1);
type Step = Omit<Animated.TimingAnimationConfig, "toValue" | "useNativeDriver">;
const MOTION = {
  // 바깥 지름이 0.9 배로 줄었다 돌아온다
  dip: 0.9,
  // 테두리가 안으로 두꺼워져 꽉 찬 원이 되고, 16ms 뒤 흰 점이 열린다
  on: {
    fill: { duration: 166, easing: RING },
    shrink: { duration: 166, easing: FAST_OUT_SLOW_IN },
    dot: { delay: 182, duration: 316, easing: FAST_OUT_SLOW_IN },
    grow: { delay: 16, duration: 316, easing: FAST_OUT_SLOW_IN },
  },
  // 흰 점이 닫혀 꽉 찬 원이 되고, 16ms 뒤 가운데부터 비어 테두리로 돌아온다
  off: {
    dot: { duration: 183, easing: FAST_OUT_SLOW_IN },
    shrink: { duration: 183, easing: FAST_OUT_SLOW_IN },
    fill: { delay: 199, duration: 300, easing: FAST_OUT_SLOW_IN },
    grow: { delay: 16, duration: 300, easing: RING },
  },
};

// 같은 hex 의 토큰이 여럿이면 다크 값까지 보고 골랐다. 테두리와 면은 Checkbox 와 같은 토큰이다 (docs/ai/plan/45.md Step 0-2)
const useTones = themed((c) => ({
  off: StyleSheet.create({
    normal: { borderColor: c.line.strong },
    disabled: { borderColor: c.line.normal, backgroundColor: c.fill.disable },
  }),
  on: StyleSheet.create({
    normal: { borderColor: c.primary.normal },
    disabled: { borderColor: c.fill.disable },
  }),
  dot: StyleSheet.create({
    normal: { backgroundColor: c.static.white },
    disabled: { backgroundColor: c.gray.disable },
  }),
}));

// 피그마 칸 가운데에 원이 있다. 터치 영역은 칸에서 사방으로 번진다 (피그마 Touch Area)
const radioSize = (frame: number, circle: number, dot: number) => ({
  hitSlop: touchSlop(frame),
  // 테두리가 반지름만큼 두꺼우면 꽉 찬 원이다
  solid: circle / 2,
  ...StyleSheet.create({
    frame: { width: frame, height: frame },
    circle: { width: circle, height: circle },
    dot: { width: dot, height: dot },
  }),
});

const SIZES = {
  // 칸 24, 원 20, 점 8
  medium: radioSize(SPACING["24"], SPACING["20"], SPACING["8"]),
  // 칸 20, 원 16, 점 6 = 4 + 2
  small: radioSize(SPACING["20"], SPACING["16"], SPACING["4"] + SPACING["2"]),
};

// 켜짐으로 가는 세 값. fill 은 테두리가 원을 채운 정도, dot 은 흰 점의 크기, size 는 전체 크기다. 처음 렌더는 끝 값에서 움직이지 않는다
function useRadioMotion(isOn: boolean) {
  const target = isOn ? 1 : 0;
  const [fill] = useState(() => new Animated.Value(target));
  const [dot] = useState(() => new Animated.Value(target));
  const [size] = useState(() => new Animated.Value(1));
  const last = useRef(target);
  const reduceMotion = useReduceMotion();
  // 동작 줄이기면 끝 값으로 만든 새 값을 준다. 있는 값을 setValue 로 바꾸면 그 값을 쓰는 뷰마다 따로 커밋되어 Android 가 사이 모양을 한 프레임 그린다. 새 값은 렌더에 실려 한 커밋에 간다 (docs/ai/plan/55.md Step 0-1)
  const still = useMemo(
    () => ({ fill: new Animated.Value(target), dot: new Animated.Value(target) }),
    [target],
  );
  useEffect(() => {
    if (reduceMotion) {
      // 보이는 것은 still 이다. 동작 줄이기가 꺼질 때 이어 쓰도록 맞춰 둔다. 움직이는 도중에 켜져 멈춘 값도 last 와 상관없이 여기서 끝 값이 된다 (docs/ai/plan/55.md Step 0-4)
      last.current = target;
      fill.setValue(target);
      dot.setValue(target);
      size.setValue(1);
      return;
    }
    if (last.current === target) return;
    last.current = target;
    const m = MOTION[target ? "on" : "off"];
    // 테두리 두께는 native driver 가 받지 않아 모두 JS 로 돈다
    const to = (value: Animated.Value, toValue: number, step: Step) =>
      Animated.timing(value, { toValue, ...step, useNativeDriver: false });
    Animated.parallel([
      to(fill, target, m.fill),
      to(dot, target, m.dot),
      Animated.sequence([to(size, MOTION.dip, m.shrink), to(size, 1, m.grow)]),
    ]).start();
  }, [target, reduceMotion, fill, dot, size]);
  // size 는 바꿔 끼우지 않는다. 처음과 끝이 1 로 같아 새 값을 실어도 React 가 바뀐 props 로 보지 않아, 움직이다 setNativeProps 로 쓴 크기가 뷰에 남는다. 붙어 있는 원래 값에 effect 가 setValue(1) 해 뷰를 맞춘다 (docs/ai/plan/55.md Step 0-6)
  return reduceMotion ? { ...still, size } : { fill, dot, size };
}

export function Radio({
  checked,
  onPress,
  accessibilityLabel,
  size = "medium",
  disabled = false,
}: RadioProps) {
  const t = useTones();
  const sized = SIZES[size];
  const state = disabled ? "disabled" : "normal";
  const motion = useRadioMotion(checked);
  return (
    <Pressable
      accessibilityRole="radio"
      aria-checked={checked}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      hitSlop={sized.hitSlop}
      style={[styles.center, sized.frame]}
    >
      <Animated.View style={[styles.center, sized.circle, { transform: [{ scale: motion.size }] }]}>
        {/* 점 뒤에 깐다. 두꺼워지면 이 상자의 안쪽이 0 이 되어 점을 자식으로 두지 않는다. 색은 상태가 바뀌는 순간 바뀐다 (AOSP 는 새 상태의 tint 로 그린다) */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            styles.round,
            (checked ? t.on : t.off)[state],
            {
              borderWidth: motion.fill.interpolate({
                inputRange: [0, 1],
                outputRange: [STROKE, sized.solid],
              }),
            },
          ]}
        />
        <Animated.View
          style={[styles.round, sized.dot, t.dot[state], { transform: [{ scale: motion.dot }] }]}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  round: { borderRadius: RADIUS.full },
});
