import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { TOUCH_MIN, touchSlop } from "../../layout/touchSlop";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { Icon, type IconName } from "../icon/Icon";

export type SegmentedSize = "large" | "medium";

export interface SegmentedItem<V extends string> {
  value: V;
  label: string;
  icon?: IconName;
  disabled?: boolean;
}

// 피그마 Segmented/Control 은 2~4칸이다 (Item 3, Item 4 를 켜고 끈다)
type Items<V extends string> =
  | readonly [SegmentedItem<V>, SegmentedItem<V>]
  | readonly [SegmentedItem<V>, SegmentedItem<V>, SegmentedItem<V>]
  | readonly [SegmentedItem<V>, SegmentedItem<V>, SegmentedItem<V>, SegmentedItem<V>];

export interface SegmentedProps<V extends string> {
  items: Items<V>;
  value: V;
  // 다른 칸을 누를 때만 부른다
  onChange: (value: V) => void;
  size?: SegmentedSize;
  // 피그마 "폭": 제목 옆이면 글자에 맞추고 (hug), 화면 폭으로 깔면 칸을 똑같이 나눈다 (fill).
  // 트랙의 자리는 놓는 쪽이 정한다. 세로 묶음에 hug 로 두면 늘어나지 않게 부모가 alignItems 를 준다
  width?: "hug" | "fill";
}

// Compose Material TabRow.kt 의 TabIndicatorAnimationSpec = tween(250, FastOutSlowInEasing). 선택 표시가 미끄러지는 Android 기본 부품이 TabRow 다 (docs/ai/plan/65.md)
const MOTION = { duration: 250, easing: Easing.bezier(0.4, 0, 0.2, 1) };

// 피그마 Segmented/Item 의 선택 알약 stroke 1. 두께 토큰이 없다
const BORDER = 1;

// 피그마 설명: 선택 = background/elevated + line/normal. 눌림은 위에 깔리는 면이라 선택 칸에서는 흰 판 위에 겹친다 (피그마 Selected Pressed #DEDEDE 와 같은 색이 된다)
const useTones = themed((c) => ({
  icon: { selected: c.gray.normal, normal: c.gray.alternative, disabled: c.gray.disable },
  label: StyleSheet.create({
    selected: { color: c.gray.normal },
    normal: { color: c.gray.alternative },
    disabled: { color: c.gray.disable },
  }),
  ...StyleSheet.create({
    track: { backgroundColor: c.fill.alternative },
    pressed: { backgroundColor: c.interaction.neutral.pressed },
    indicator: { backgroundColor: c.background.elevated, borderColor: c.line.normal },
    indicatorDisabled: { backgroundColor: c.fill.disable, borderColor: c.line.normal },
  }),
}));

const segmentedSize = (
  height: number,
  paddingHorizontal: number,
  icon: 16 | 20,
  font: "text-1rg" | "text-2sm",
) => ({
  icon,
  hitSlop: { top: touchSlop(height), bottom: touchSlop(height) },
  ...StyleSheet.create({
    item: { height, paddingHorizontal },
    selected: TYPOGRAPHY[font].semibold,
    normal: TYPOGRAPHY[font].medium,
  }),
});

const SIZES = {
  // 칸 40 (트랙 48), 글자 16
  large: segmentedSize(SPACING["40"], SPACING["16"], 20, "text-1rg"),
  // 칸 32 (트랙 40), 글자 14
  medium: segmentedSize(SPACING["32"], SPACING["12"], 16, "text-2sm"),
};

interface Slot {
  x: number;
  width: number;
}

// 선택 칸의 순번으로 가는 값. 표시의 자리와 폭은 이 값을 잰 칸들에 이어 붙여 얻는다. 처음 렌더는 그 순번에서 움직이지 않는다
function useSlide(index: number): Animated.Value {
  const [position] = useState(() => new Animated.Value(Math.max(index, 0)));
  const last = useRef(index);
  const reduceMotion = useReduceMotion();
  // 동작 줄이기면 끝 값으로 만든 새 값을 준다. 새 글자 굵기와 같은 커밋에 실려 표시와 글자가 한 프레임 엇갈리지 않는다 (useCheckMotion 과 같다)
  const still = useMemo(() => new Animated.Value(Math.max(index, 0)), [index]);
  useEffect(() => {
    // 고른 값이 항목에 없으면 표시를 숨기고 자리는 그대로 둔다
    if (index < 0) return;
    if (reduceMotion) {
      last.current = index;
      position.setValue(index);
      return;
    }
    if (last.current === index) return;
    last.current = index;
    // 폭은 native driver 가 받지 않아 JS 로 돈다. 새 timing 은 도는 timing 을 멈추고 지금 자리에서 잇는다
    Animated.timing(position, { toValue: index, ...MOTION, useNativeDriver: false }).start();
  }, [index, reduceMotion, position]);
  return reduceMotion ? still : position;
}

export function Segmented<V extends string>({
  items,
  value,
  onChange,
  size = "large",
  width = "fill",
}: SegmentedProps<V>) {
  const t = useTones();
  const sized = SIZES[size];
  const index = items.findIndex((item) => item.value === value);
  const position = useSlide(index);
  const [slots, setSlots] = useState<(Slot | undefined)[]>([]);

  const handleLayout = (i: number) => (e: LayoutChangeEvent) => {
    const { x, width: w } = e.nativeEvent.layout;
    setSlots((prev) => {
      if (prev[i]?.x === x && prev[i]?.width === w) return prev;
      const next = [...prev];
      next[i] = { x, width: w };
      return next;
    });
  };

  // 모든 칸을 잰 뒤에 표시를 그린다. 순번 사이에서는 두 칸의 자리와 폭 사이를 지난다
  const count = items.length;
  const indicator = useMemo(() => {
    const measured = Array.from({ length: count }, (_, i) => slots[i]);
    if (!measured.every((s): s is Slot => s !== undefined)) return null;
    const inputRange = measured.map((_, i) => i);
    const along = (key: keyof Slot) =>
      position.interpolate({
        inputRange,
        outputRange: measured.map((s) => s[key]),
        extrapolate: "clamp",
      });
    return { width: along("width"), transform: [{ translateX: along("x") }] };
  }, [position, slots, count]);

  return (
    <View accessibilityRole="radiogroup" style={[styles.track, t.track]}>
      {/* 칸 줄에 패딩이 없어 onLayout 의 x 와 절대 위치의 기준이 같다 */}
      <View style={styles.row}>
        {indicator && index >= 0 && (
          <Animated.View
            style={[
              styles.indicator,
              items[index]?.disabled ? t.indicatorDisabled : t.indicator,
              indicator,
            ]}
          />
        )}
        {items.map((item, i) => {
          const isSelected = i === index;
          const state = item.disabled ? "disabled" : isSelected ? "selected" : "normal";
          return (
            <Pressable
              key={item.value}
              accessibilityRole="radio"
              aria-checked={isSelected}
              disabled={item.disabled}
              onPress={() => {
                if (!isSelected) onChange(item.value);
              }}
              onLayout={handleLayout(i)}
              hitSlop={sized.hitSlop}
              style={({ pressed }) => [
                styles.item,
                sized.item,
                width === "fill" && styles.fill,
                pressed && t.pressed,
              ]}
            >
              {item.icon && <Icon name={item.icon} size={sized.icon} color={t.icon[state]} />}
              <Text
                numberOfLines={1}
                style={[isSelected ? sized.selected : sized.normal, t.label[state]]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // 트랙 안쪽 여백 4 (피그마 Segmented/Control)
  track: { padding: SPACING["4"], borderRadius: RADIUS.full },
  // translateX 는 RTL 에서 뒤집히지 않는다. 줄을 LTR 로 고정해 표시가 칸에서 벗어나지 않게 한다 (Switch 와 같다)
  row: { flexDirection: "row", gap: SPACING["4"], direction: "ltr" },
  indicator: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: RADIUS.full,
    borderWidth: BORDER,
  },
  // 글자 한 자 칸도 OS 터치 하한 폭을 지킨다. 높이는 hitSlop 이 채운다
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING["4"],
    borderRadius: RADIUS.full,
    minWidth: TOUCH_MIN,
  },
  fill: { flex: 1 },
});
