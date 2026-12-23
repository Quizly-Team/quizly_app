import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { useEffect, useMemo, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { touchSlop } from "../../layout/touchSlop";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { useReduceTransparency } from "../../lib/useReduceTransparency";
import { themed } from "../../theme/themed";
import { Icon, type IconName } from "../icon/Icon";

// 피그마 Glass/Item 의 Type. 아이콘은 글자가 없어 스크린 리더가 읽을 이름을 받는다
type GlassItemContent =
  | { icon: IconName; accessibilityLabel: string; label?: never }
  | { label: string; icon?: never; accessibilityLabel?: never };

export type GlassItemProps = GlassItemContent & {
  onPress: () => void;
  // 피그마 State=Selected (켜진 상태, 예: 해설 패널 열림). 켜고 끄는 버튼만 준다. Pressed 는 누르는 동안 컴포넌트가 그린다
  selected?: boolean;
};

// 피그마 Glass/Group 은 항목 1~3 칸이다. Direction=Vertical 은 iPhone Duo 에서 시스템이 그리는 모양의 시안이라 앱이 그리지 않는다
export type GlassItems =
  | readonly [GlassItemProps]
  | readonly [GlassItemProps, GlassItemProps]
  | readonly [GlassItemProps, GlassItemProps, GlassItemProps];

export interface GlassGroupProps {
  items: GlassItems;
}

// 항목 높이 44 (아이콘 칸은 44 정사각). 판 높이도 이 값이다
const ITEM_SIZE = SPACING["40"] + SPACING["4"];
// 판과 면의 양 끝을 반원으로. 유리는 UIKit cornerConfiguration 이 숫자를 그대로 받아 RADIUS.full 대신 높이의 반을 준다
const CAPSULE = ITEM_SIZE / 2;
// 피그마 테두리 line/normal 과 effect glass 의 빛 테두리 두께
const LINE = 1;
const SLOP = touchSlop(ITEM_SIZE);

// AOSP RippleForeground 의 면 나타남 OPACITY_ENTER_DURATION 75ms, 사라짐 OPACITY_EXIT_DURATION 150ms, 선형
const FACE_MOTION = { in: 75, out: 150, easing: Easing.linear };

// glass 는 iOS 26 이상의 진짜 유리, tint 는 피그마 판 (Android, iOS 25 이하), opaque 는 iOS 투명도 줄이기
type GlassMode = "glass" | "tint" | "opaque";

function useGlassMode(): GlassMode {
  const reduceTransparency = useReduceTransparency();
  if (reduceTransparency) return "opaque";
  return isLiquidGlassAvailable() ? "glass" : "tint";
}

const useTones = themed((c) => {
  // 테두리를 boxShadow 로 그려 판 높이가 항목 높이 그대로다. 유리 판과 크기가 같다
  const stroke = {
    inset: true,
    offsetX: 0,
    offsetY: 0,
    spreadDistance: LINE,
    color: c.line.normal,
  };
  return {
    face: StyleSheet.create({
      // 유리는 시스템이 빛 테두리와 흐림을 그린다
      glass: {},
      // 피그마 effect glass 의 위 빛 테두리는 glass/highlight, 아래는 라이트 hex 가 같은 glass/tint. 흐림은 Android 에 라이브러리를 넣지 않아 뺀다
      tint: {
        backgroundColor: c.glass.tint,
        boxShadow: [
          stroke,
          { inset: true, offsetX: 0, offsetY: LINE, color: c.glass.highlight },
          { inset: true, offsetX: 0, offsetY: -LINE, color: c.glass.tint },
        ],
      },
      opaque: { backgroundColor: c.background.elevated, boxShadow: [stroke] },
    }),
    ...StyleSheet.create({
      // Pressed, Selected 의 회색 면. 피그마 hex 가 같은 fill/border 와 다크 값도 같다
      pressedFace: { backgroundColor: c.interaction.neutral.pressed },
      label: { ...TYPOGRAPHY["text-1rg"].semibold, color: c.gray.normal },
    }),
  };
});

// 면이 보이는 정도. 처음 렌더는 그 값에서 시작해 움직이지 않는다. 동작 줄이기면 0ms 로 바로 바꾼다 (Switch 와 같다)
function useFaceOpacity(isOn: boolean): Animated.Value {
  const target = isOn ? 1 : 0;
  const [opacity] = useState(() => new Animated.Value(target));
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: target,
      duration: reduceMotion ? 0 : FACE_MOTION[target ? "in" : "out"],
      easing: FACE_MOTION.easing,
      useNativeDriver: true,
    }).start();
  }, [target, reduceMotion, opacity]);
  return opacity;
}

interface GlassItemViewProps {
  item: GlassItemProps;
  // 유리는 isInteractive 가 누름을 그려 회색 면을 깔지 않는다
  showPressed: boolean;
}

function GlassItem({ item, showPressed }: GlassItemViewProps) {
  const t = useTones();
  const [isPressed, setIsPressed] = useState(false);
  const opacity = useFaceOpacity((showPressed && isPressed) || item.selected === true);
  const fade = useMemo(() => ({ opacity }), [opacity]);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={item.accessibilityLabel}
      accessibilityState={{ selected: item.selected }}
      onPress={item.onPress}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      hitSlop={SLOP}
      style={[styles.item, item.icon === undefined ? styles.text : styles.icon]}
    >
      <Animated.View style={[styles.face, t.pressedFace, fade]} />
      {item.icon === undefined ? (
        <Text style={t.label}>{item.label}</Text>
      ) : (
        <Icon name={item.icon} />
      )}
    </Pressable>
  );
}

// 내용 위에 떠 있는 유리 버튼 묶음. 항목 하나면 원, 둘 이상이거나 글자면 알약이 된다 (판이 항목을 감싼다)
export function GlassGroup({ items }: GlassGroupProps) {
  const mode = useGlassMode();
  const t = useTones();
  return (
    <GlassView
      glassEffectStyle={mode === "glass" ? "regular" : "none"}
      isInteractive
      style={[styles.group, t.face[mode]]}
    >
      {items.map((item) => (
        <GlassItem key={item.icon ?? item.label} item={item} showPressed={mode !== "glass"} />
      ))}
    </GlassView>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: "row", alignItems: "center", borderRadius: CAPSULE },
  item: { height: ITEM_SIZE, alignItems: "center", justifyContent: "center" },
  icon: { width: ITEM_SIZE },
  text: { minWidth: ITEM_SIZE, paddingHorizontal: SPACING["16"] },
  face: { ...StyleSheet.absoluteFill, borderRadius: CAPSULE },
});
