import { useEffect, useEffectEvent, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { OPACITY, RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { touchSlop } from "../../layout/touchSlop";
import { themed } from "../../theme/themed";
import { Icon, type IconName } from "../icon/Icon";
import { usePresence } from "./usePresence";

export type ToastType = "normal" | "positive" | "cautionary" | "negative";

export interface ToastProps {
  visible: boolean;
  message: string;
  // 시간이 다 되거나 버튼을 누르면 부른다. visible 을 끄는 것은 쓰는 쪽이다
  onHide: () => void;
  type?: ToastType;
  // 피그마 Icon. 종류 아이콘을 켜고 끈다
  icon?: boolean;
  // 피그마 Action. 바로 할 동작 하나다. 누르면 onPress 뒤에 onHide 를 부른다 (Material Snackbar 도 버튼을 누르면 닫힌다)
  action?: { label: string; onPress: () => void };
  // 피그마 "하단 버튼이 있으면 그 위에 뜹니다". 켜면 바 위 20 에 뜬다. 바가 안전 영역을 덮고 있어 그 값을 더하지 않는다
  aboveBar?: boolean;
}

// 피그마 세트 설명 "3초 뒤 사라짐". Material Snackbar 는 SHORT 1500, LONG 2750 (SnackbarManager) 이고 피그마 값을 따른다
export const TOAST_DURATION = 3000;

// Material Snackbar 의 슬라이드. 들어올 때와 나갈 때 모두 250ms, FAST_OUT_SLOW_IN 이다 (BaseTransientBottomBar DEFAULT_SLIDE_ANIMATION_DURATION). 같은 파일의 180 (DEFAULT_ANIMATION_FADE_DURATION) 은 어디서도 쓰지 않는 상수다
const SLIDE = { duration: 250, easing: Easing.bezier(0.4, 0, 0.2, 1) };

// 피그마 세트 설명 "최소 320, 최대 560". 토큰에 없다
const MIN_WIDTH = 320;
const MAX_WIDTH = 560;

// 화면 가장자리와 안전 영역 위로 띄우는 간격. 피그마에 값이 없어 Dialog 의 좌우 20 과 맞췄다
const EDGE = SPACING["20"];

// 피그마 세트의 종류마다 아이콘
const ICON: Record<ToastType, IconName> = {
  normal: "info",
  positive: "circle-check",
  cautionary: "triangle-alert",
  negative: "circle-x",
};

// 바탕은 화면과 반대 색이다 (라이트 #111111, 다크 #FFFFFF). 글자는 화면 바탕색이다 (라이트 #FFFFFF, 다크 #1A1A1A)
const useTones = themed((c) => ({
  icon: {
    normal: c.background.normal,
    positive: c.status.positive.normal,
    cautionary: c.status.cautionary.normal,
    negative: c.status.negative.normal,
  },
  ...StyleSheet.create({
    box: { backgroundColor: c.inverse.normal },
    message: { ...TYPOGRAPHY["text-1rg"].medium, color: c.background.normal },
    // 피그마: 버튼은 알림 글자와 같은 색, 한 단계 굵게
    action: { ...TYPOGRAPHY["text-1rg"].semibold, color: c.background.normal },
  }),
}));

const ACTION_SLOP = touchSlop(TYPOGRAPHY["text-1rg"].semibold.lineHeight);

// 부모 상자 맨 아래 가운데에 뜬다. 화면 루트의 마지막 자식으로 둔다 (ScrollView 안에 두면 내용과 같이 움직인다)
// 하단 바 (BottomBar) 가 있으면 바 위를 채우는 flex: 1 상자, 곧 바의 앞 형제의 마지막 자식으로 두고 aboveBar 를 켠다. 바가 나중에 그려져 위를 덮으니 토스트는 바 밑에서 나와 올라온다
export function Toast({
  visible,
  message,
  onHide,
  type = "normal",
  icon = true,
  action,
  aboveBar = false,
}: ToastProps) {
  const t = useTones();
  const insets = useSafeAreaInsets();
  const [progress] = useState(() => new Animated.Value(0));
  const [height, setHeight] = useState(0);
  const { mounted, reduceMotion } = usePresence(visible, (show) =>
    Animated.timing(progress, { toValue: show ? 1 : 0, ...SLIDE, useNativeDriver: true }),
  );
  const handleHide = useEffectEvent(onHide);

  // 글이 바뀌면 시간을 다시 잰다. 지우거나 숨기면 타이머를 치운다
  useEffect(() => {
    if (!visible) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let isCancelled = false;
    // Android 는 live region 이 읽고, 스크린 리더 사용자가 버튼까지 갈 시간을 OS 가 늘려 준다 (Material Snackbar 가 같은 API 를 쓴다). iOS 는 직접 읽힌다
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(message);
    const wait =
      Platform.OS === "android"
        ? AccessibilityInfo.getRecommendedTimeoutMillis(TOAST_DURATION)
        : Promise.resolve(TOAST_DURATION);
    wait.then((ms) => {
      if (!isCancelled) timer = setTimeout(() => handleHide(), ms);
    });
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [visible, message]);

  if (!mounted) return null;
  const gap = (aboveBar ? 0 : insets.bottom) + EDGE;
  // Material 처럼 제 높이와 아래 간격만큼 밑에서 올라온다. 높이를 재기 전 한 프레임은 숨긴다
  const slide = {
    opacity: height ? 1 : 0,
    transform: [
      { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height + gap, 0] }) },
    ],
  };
  return (
    <View style={[styles.place, { paddingBottom: gap }]}>
      <Animated.View
        accessibilityLiveRegion="polite"
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        style={[styles.box, t.box, !reduceMotion && slide]}
      >
        {icon && <Icon name={ICON[type]} size={20} color={t.icon[type]} />}
        <Text style={[styles.message, t.message]}>{message}</Text>
        {action && (
          <Pressable
            accessibilityRole="button"
            hitSlop={{ top: ACTION_SLOP, bottom: ACTION_SLOP }}
            onPress={() => {
              action.onPress();
              onHide();
            }}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={t.action}>{action.label}</Text>
          </Pressable>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // 아래 토스트 말고는 뒤 화면이 그대로 눌린다
  place: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: EDGE,
    pointerEvents: "box-none",
  },
  // 피그마 높이 48 = 줄 높이 24 + 위아래 12. 글이 길면 줄을 바꾸고 커진다
  box: {
    alignSelf: "center",
    minWidth: MIN_WIDTH,
    maxWidth: MAX_WIDTH,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING["8"],
    paddingHorizontal: SPACING["16"],
    paddingVertical: SPACING["12"],
    borderRadius: RADIUS.md,
  },
  // 피그마 Message 는 fill 이라 버튼을 오른쪽 끝으로 민다
  message: { flexGrow: 1, flexShrink: 1 },
  // 피그마에 눌린 모양이 없다. 버튼임을 알리는 만큼만 흐려진다
  pressed: { opacity: OPACITY["60"] },
});
