import { type ComponentRef, type RefObject, useContext, useEffect, useState } from "react";
import { Animated, Modal, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";

import { SPACING } from "../../constants/theme";
import { useReduceMotion } from "../../lib/useReduceMotion";
import {
  placeTooltip,
  type Rect,
  type Size,
  type TooltipAlign,
  type TooltipPlacement,
} from "./placement";
import { Tooltip } from "./Tooltip";

export interface AnchoredTooltipProps {
  // 말풍선이 가리킬 대상. 호스트 뷰 (View, Pressable) 의 ref 다
  anchor: RefObject<ComponentRef<typeof View> | null>;
  isOpen: boolean;
  // 바깥 누름, Android 뒤로 가기, 닫기 버튼에서 부른다. isOpen 을 끄는 것은 쓰는 쪽이다
  onClose: () => void;
  label: string;
  placement?: TooltipPlacement;
  align?: TooltipAlign;
  // 피그마 Close. 저절로 사라지지 않고 읽고 닫아야 하는 안내에 켠다
  hasCloseButton?: boolean;
}

// 창 끝과 말풍선 사이에 남기는 여백
const SCREEN_MARGIN = SPACING["8"];

// Compose Material3 Tooltip 의 등장과 퇴장. 크기는 0.8 배에서 FastSpatial, 불투명도는 FastEffects 용수철이다 (MotionSchemeKeyTokens, StandardMotionTokens).
// RN 은 감쇠 계수로 받는다. 2 x 감쇠비 x √강성
const MOTION = {
  from: 0.8,
  scale: { stiffness: 1400, damping: 2 * 0.9 * Math.sqrt(1400), mass: 1 },
  opacity: { stiffness: 3800, damping: 2 * Math.sqrt(3800), mass: 1 },
};

const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

function animateTo(scale: Animated.Value, opacity: Animated.Value, isIn: boolean) {
  return Animated.parallel([
    Animated.spring(scale, {
      toValue: isIn ? 1 : MOTION.from,
      ...MOTION.scale,
      useNativeDriver: true,
    }),
    Animated.spring(opacity, { toValue: isIn ? 1 : 0, ...MOTION.opacity, useNativeDriver: true }),
  ]);
}

export function AnchoredTooltip({
  anchor,
  isOpen,
  onClose,
  label,
  placement = "top",
  align = "center",
  hasCloseButton = false,
}: AnchoredTooltipProps) {
  const [anchorRect, setAnchorRect] = useState<Rect | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  // 닫는 움직임 동안 Modal 을 남겨 둔다
  const [isLeaving, setIsLeaving] = useState(false);
  const [lastOpen, setLastOpen] = useState(isOpen);
  const [scale] = useState(() => new Animated.Value(MOTION.from));
  const [opacity] = useState(() => new Animated.Value(0));
  const reduceMotion = useReduceMotion();
  const screen = useWindowDimensions();
  // 앱은 expo-router 가 Provider 를 둔다. Storybook 웹에는 없고 가릴 것도 없다
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;

  if (lastOpen !== isOpen) {
    setLastOpen(isOpen);
    // 닫히는 중에 다시 열면 같은 자리에서 이어 커진다. 새로 열면 대상을 다시 잴 때까지 숨긴다
    if (isOpen && !isLeaving) setAnchorRect(null);
    setIsLeaving(!isOpen && !reduceMotion);
  }

  useEffect(() => {
    if (!isOpen) return;
    const node = anchor.current;
    // 대상이 그려지기 전에 열면 가리킬 곳이 없다. 쓰는 쪽 실수라 드러낸다
    if (!node) throw new Error("AnchoredTooltip: anchor 가 아직 그려지지 않았다");
    node.measureInWindow((x, y, width, height) => setAnchorRect({ x, y, width, height }));
  }, [isOpen, anchor]);

  const bounds = {
    left: insets.left + SCREEN_MARGIN,
    top: insets.top + SCREEN_MARGIN,
    right: screen.width - insets.right - SCREEN_MARGIN,
    bottom: screen.height - insets.bottom - SCREEN_MARGIN,
  };
  const position = anchorRect && size && placeTooltip(anchorRect, size, bounds, placement, align);
  const isReady = isOpen && position !== null;

  useEffect(() => {
    if (isReady && !reduceMotion) animateTo(scale, opacity, true).start();
  }, [isReady, reduceMotion, scale, opacity]);

  useEffect(() => {
    if (!isLeaving) return;
    // 도중에 다시 열면 여는 움직임이 이 움직임을 멈추고 finished 가 거짓으로 온다
    animateTo(scale, opacity, false).start(({ finished }) => {
      if (finished) setIsLeaving(false);
    });
  }, [isLeaving, scale, opacity]);

  // 재기 전에는 보이지 않게 둔다. 동작 줄이기면 움직이지 않고 바로 보인다
  const look = !position
    ? styles.hidden
    : reduceMotion
      ? null
      : { opacity, transform: [{ scale }] };

  return (
    <Modal
      transparent
      visible={isOpen || isLeaving}
      animationType="none"
      onRequestClose={onClose}
      // 창 좌표 (measureInWindow) 와 Modal 좌표를 맞춘다. 상태 바와 내비게이션 바 밑까지 Modal 이다
      statusBarTranslucent
      navigationBarTranslucent
    >
      {/* 닫히는 중에는 누름을 밑으로 흘린다 */}
      <View style={[styles.fill, !isOpen && styles.passThrough]}>
        <Pressable
          style={styles.fill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="닫기"
        />
        <Animated.View
          style={[styles.box, position && { left: position.left, top: position.top }, look]}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            setSize({ width, height });
          }}
        >
          <Tooltip
            label={label}
            placement={position?.placement ?? placement}
            align={position?.arrow ?? align}
            onClose={hasCloseButton ? onClose : undefined}
          />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  box: { position: "absolute", left: 0, top: 0 },
  hidden: { opacity: 0 },
  passThrough: { pointerEvents: "none" },
});
