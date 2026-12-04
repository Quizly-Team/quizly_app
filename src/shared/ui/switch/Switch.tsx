import { useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, View } from "react-native";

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

// Android 기본 스위치의 손잡이 움직임. 250ms 는 AOSP Switch 의 THUMB_ANIMATION_DURATION, 곡선은 ValueAnimator 기본값 AccelerateDecelerateInterpolator 와 같은 식이다 (docs/ai/plan/30.md 개정 3)
const MOTION = { duration: 250, easing: Easing.inOut(Easing.sin) };

// 같은 hex 의 토큰이 여럿이면 다크 값까지 보고 골랐다 (docs/ai/plan/30.md Step 0-2)
const useTones = themed((c) => ({
  // 트랙 색은 손잡이 자리를 따라 끔에서 켬 토큰까지 섞는다 (Material 3 MaterialSwitch). 비활성은 한 색이다
  track: {
    normal: [c.fill.strong, c.primary.normal],
    disabled: [c.fill.disable, c.fill.disable],
  },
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
    // 켜면 칸이 트랙 오른쪽 끝까지 간다
    travel: width - height,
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

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// 시스템 "동작 줄이기" (iOS 동작 줄이기, Android 애니메이션 삭제). 켜고 끄면 따라간다
function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

// 켜면 1, 끄면 0 으로 가는 값. 처음 렌더는 그 값에서 시작해 움직이지 않는다 (Chromatic 이 중간을 찍지 않는다)
function useProgress(on: boolean): Animated.Value {
  const target = on ? 1 : 0;
  const [progress] = useState(() => new Animated.Value(target));
  const last = useRef(target);
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    if (last.current === target) return;
    last.current = target;
    // setValue 와 새 timing 은 도는 timing 을 멈추고 지금 자리에서 잇는다
    if (reduceMotion) {
      progress.setValue(target);
      return;
    }
    Animated.timing(progress, { toValue: target, ...MOTION, useNativeDriver: true }).start();
  }, [target, reduceMotion, progress]);
  return progress;
}

export function Switch({
  checked,
  onPress,
  accessibilityLabel,
  size = "medium",
  disabled = false,
}: SwitchProps) {
  const t = useTones();
  const sized = SIZES[size];
  const progress = useProgress(checked);
  const colors = t.track[disabled ? "disabled" : "normal"];
  const moving = useMemo(
    () => ({
      track: { backgroundColor: progress.interpolate({ inputRange: [0, 1], outputRange: colors }) },
      slot: {
        transform: [
          {
            translateX: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [0, sized.travel],
            }),
          },
        ],
      },
    }),
    [progress, colors, sized.travel],
  );
  return (
    <AnimatedPressable
      accessibilityRole="switch"
      aria-checked={checked}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      hitSlop={sized.hitSlop}
      style={[styles.track, sized.track, moving.track]}
    >
      <Animated.View style={[styles.center, sized.slot, moving.slot]}>
        <View style={[styles.round, sized.thumb, t.thumb[disabled ? "disabled" : "normal"]]} />
      </Animated.View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  // translateX 는 RTL 에서 뒤집히지 않는다. 트랙 안 배치를 LTR 로 고정해 손잡이가 트랙 밖으로 나가지 않게 한다
  track: { flexDirection: "row", borderRadius: RADIUS.full, direction: "ltr" },
  center: { alignItems: "center", justifyContent: "center" },
  round: { borderRadius: RADIUS.full },
});
