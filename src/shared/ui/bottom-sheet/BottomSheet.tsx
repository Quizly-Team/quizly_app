import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  type LayoutChangeEvent,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
  type PanGestureConfig,
  ScrollView,
  usePanGesture,
} from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { Button, IconButton } from "../button/Button";
import { shouldCloseSheet } from "./sheetDrag";
import { useSheetScroll } from "./useSheetScroll";

export interface BottomSheetAction {
  label: string;
  onPress: () => void;
}

export interface BottomSheetProps {
  visible: boolean;
  // 막 누름, 뒤로가기, 끌어 내림, 닫기 버튼이 부른다. 쓰는 쪽이 visible 을 false 로 바꾼다
  onClose: () => void;
  // 피그마 Content 슬롯. 길면 시트 안에서 스크롤된다
  children: ReactNode;
  // 피그마 Title. 제목, 설명, 닫기 버튼이 다 없으면 머리를 그리지 않는다 (Show Header)
  title?: string;
  // 피그마 Description Text
  description?: string;
  // 피그마 Show Handle 과 Show Close. 둘을 같이 켜지 않는다 (피그마 구성 "손잡이")
  closeBy?: "handle" | "button";
  // 피그마 Show Actions 와 Secondary Button. 보조 버튼은 주요 버튼이 있을 때만 있다
  actions?: { primary: BottomSheetAction; secondary?: BottomSheetAction };
}

// 피그마 폭 규칙: 화면 폭에 맞추되 최대 560 에서 멈추고 아래 가운데에 둔다. 토큰에 없는 값이다
const SHEET_MAX_WIDTH = 560;

// 이만큼 위아래로 움직여야 끌기로 본다. 그 전의 떨림은 안의 버튼과 줄의 누름으로 남는다. Android ViewConfiguration 의 touch slop 8dp
const DRAG_SLOP = SPACING["8"];

// RN spring 은 감쇠 계수로 받는다. 2 x 감쇠비 x √강성 (질량 1)
const spring = (dampingRatio: number, stiffness: number) => ({
  stiffness,
  damping: 2 * dampingRatio * Math.sqrt(stiffness),
  mass: 1,
});

// Compose Material3 BottomSheet.kt 의 움직임 (MotionScheme.standard, StandardMotionTokens. docs/ai/plan/21.md)
export const MOTION = {
  // 올라옴과 놓아서 돌아감: defaultSpatialSpec spring(0.9, 700)
  open: spring(0.9, 700),
  // 내려감: fastEffectsSpec spring(1, 3800)
  close: spring(1, 3800),
  // 막: ModalBottomSheet 의 scrimAlpha, defaultEffectsSpec spring(1, 1600)
  scrim: spring(1, 1600),
};

// 시트 자리 (0 닫힘, 1 펼침) 와 막의 불투명도를 함께 to 로 옮긴다
function settle(
  values: { progress: Animated.Value; scrim: Animated.Value },
  to: 0 | 1,
  reduceMotion: boolean,
  done?: () => void,
) {
  // 동작 줄이기면 0ms 로 native 에 맡긴다. 두 값이 한 프레임에 바뀐다 (Switch 와 같은 까닭, docs/ai/plan/55.md Step 0-2)
  const move = (value: Animated.Value, motion: typeof MOTION.open) =>
    reduceMotion
      ? Animated.timing(value, { toValue: to, duration: 0, useNativeDriver: true })
      : Animated.spring(value, { toValue: to, ...motion, useNativeDriver: true });
  Animated.parallel([
    move(values.progress, to ? MOTION.open : MOTION.close),
    move(values.scrim, MOTION.scrim),
  ]).start(({ finished }) => {
    // 도중에 반대쪽으로 바뀌면 finished 가 false 다. 그때는 새 움직임이 끝을 맡는다
    if (finished) done?.();
  });
}

// 띄움, 내림, 끌기. Modal 은 내려가는 동안에도 떠 있다가 다 내려간 뒤 닫는다
function useSheet(visible: boolean, onClose: () => void) {
  const { height: windowHeight } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const [values] = useState(() => ({
    // 처음 렌더는 그 자리에서 시작해 움직이지 않는다 (Chromatic 이 중간을 찍지 않는다)
    progress: new Animated.Value(visible ? 1 : 0),
    scrim: new Animated.Value(visible ? 1 : 0),
  }));
  const [shown, setShown] = useState(visible);
  if (visible && !shown) setShown(true);
  // 잰 시트 높이. 다시 열 때 내용이 달라질 수 있어 닫히면 비운다
  const [height, setHeight] = useState<number | null>(null);
  const travel = height ?? windowHeight;

  const last = useRef(visible);
  useEffect(() => {
    // 처음부터 닫혀 있었다
    if (!visible && !last.current) return;
    // 재기 전에 닫혀도 내리고 Modal 을 닫도록 먼저 적는다
    last.current = visible;
    // 올라오는 거리를 알아야 해서 잰 뒤에 올린다
    if (visible && height === null) return;
    settle(values, visible ? 1 : 0, reduceMotion, () => {
      if (visible) return;
      setShown(false);
      setHeight(null);
    });
  }, [visible, height, reduceMotion, values]);

  // pan 콜백은 한 번 만들고 바뀌는 값은 여기서 읽는다
  const latest = useRef({ travel, onClose, reduceMotion });
  useEffect(() => {
    latest.current = { travel, onClose, reduceMotion };
  });
  const scroll = useSheetScroll();
  // 시트가 끌기를 가져간 때의 translationY. null 이면 아직 목록 스크롤 몫이다
  const taken = useRef<number | null>(null);
  const [panConfig] = useState<PanGestureConfig>(() => ({
    // 콜백이 RN Animated 값을 JS 에서 옮긴다
    disableReanimated: true,
    activeOffsetY: [-DRAG_SLOP, DRAG_SLOP],
    onUpdate: (e) => {
      if (taken.current === null) {
        // 시트는 늘 펼친 자리라 더 펼 자리가 없다
        if (!scroll.takes(e.changeY, false)) return;
        taken.current = e.translationY;
        scroll.lock(true);
      }
      // 위로는 펼친 자리에서 멈춘다
      values.progress.setValue(
        1 - Math.max(0, e.translationY - taken.current) / latest.current.travel,
      );
    },
    onDeactivate: (e) => {
      if (taken.current === null) return;
      const { travel: h, onClose: close, reduceMotion: reduce } = latest.current;
      // RNGH 의 속도는 초당이라 Compose 문턱과 단위가 같다
      const dy = Math.max(0, e.translationY - taken.current);
      if (!e.canceled && shouldCloseSheet(dy, e.velocityY, h)) close();
      else settle(values, 1, reduce);
    },
    onFinalize: () => {
      taken.current = null;
      scroll.lock(false);
    },
  }));
  const pan = usePanGesture(panConfig);

  const handlers = {
    sheet: {
      ...scroll.sheet,
      onLayout: (e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height),
    },
    scroll: { ...scroll.scroll, simultaneousWith: pan },
  };
  return { shown, values, travel, pan, handlers };
}

const useTones = themed((c) =>
  StyleSheet.create({
    // 피그마 면: background/elevated, 그림자 없음. 뒤의 막이 화면과 시트를 나눈다
    sheet: { backgroundColor: c.background.elevated },
    scrim: { backgroundColor: c.dimmer.normal },
    // 피그마 Grabber rgba(17,17,17,.14), 다크 rgba(255,255,255,.14). 같은 값의 interaction.neutral.pressed 보다 뜻이 맞는 쪽을 골랐다
    grabber: { backgroundColor: c.fill.border },
    title: { color: c.gray.normal },
    description: { color: c.gray.alternative },
  }),
);

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function BottomSheet({
  visible,
  onClose,
  children,
  title,
  description,
  closeBy = "handle",
  actions,
}: BottomSheetProps) {
  const t = useTones();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const { shown, values, travel, pan, handlers } = useSheet(visible, onClose);
  const frame = useMemo(
    () =>
      StyleSheet.create({
        // 좌우 Safe Area 는 시트가 놓일 자리에서 뺀다. 폰 세로에서는 0 이고, 가로에서는 560 에서 멈춘 시트가 가운데라 닿지 않는다
        stage: { paddingLeft: insets.left, paddingRight: insets.right },
        // 피그마 높이: 최대 화면 − (위 Safe Area + 24). 아래에는 Safe Area 를 붙인다
        sheet: {
          maxHeight: windowHeight - insets.top - SPACING["24"],
          paddingBottom: insets.bottom,
        },
      }),
    [insets, windowHeight],
  );
  const moving = useMemo(
    () => ({
      scrim: { opacity: values.scrim },
      sheet: {
        transform: [
          {
            translateY: values.progress.interpolate({
              inputRange: [0, 1],
              outputRange: [travel, 0],
              // 용수철이 펼친 자리를 살짝 넘으면 시트 아래가 뜬다
              extrapolate: "clamp",
            }),
          },
        ],
      },
    }),
    [values, travel],
  );
  const hasHeader = title !== undefined || description !== undefined || closeBy === "button";

  return (
    <Modal
      visible={shown}
      transparent
      animationType="none"
      // Android 뒤로가기
      onRequestClose={onClose}
      // 막이 상태 표시줄과 내비게이션 바 밑까지 깔린다
      statusBarTranslucent
      navigationBarTranslucent
    >
      {/* Modal 은 앱 뿌리 밖 창에 떠서 RNGH 뿌리를 따로 둔다 */}
      <GestureHandlerRootView style={[styles.stage, frame.stage]}>
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel="시트 닫기"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, t.scrim, moving.scrim]}
        />
        <GestureDetector gesture={pan}>
          <Animated.View
            {...handlers.sheet}
            style={[styles.sheet, t.sheet, frame.sheet, moving.sheet]}
          >
            {closeBy === "handle" && (
              <View aria-hidden style={styles.handle}>
                <View style={[styles.grabber, t.grabber]} />
              </View>
            )}
            {hasHeader && (
              <View style={[styles.inset, styles.header]}>
                <View style={styles.titleRow}>
                  {title !== undefined && (
                    <Text accessibilityRole="header" style={[styles.title, t.title]}>
                      {title}
                    </Text>
                  )}
                  {closeBy === "button" && (
                    <IconButton
                      variant="ghost"
                      size="large"
                      color="assistive"
                      icon="x"
                      accessibilityLabel="닫기"
                      onPress={onClose}
                    />
                  )}
                </View>
                {description !== undefined && (
                  <Text style={[styles.description, t.description]}>{description}</Text>
                )}
              </View>
            )}
            <ScrollView
              {...handlers.scroll}
              style={styles.scroll}
              contentContainerStyle={[styles.inset, styles.content]}
            >
              {children}
            </ScrollView>
            {actions && (
              <View style={[styles.inset, styles.actions]}>
                {actions.secondary && (
                  <Button
                    variant="outlined"
                    color="assistive"
                    size="xlarge"
                    label={actions.secondary.label}
                    onPress={actions.secondary.onPress}
                  />
                )}
                {/* 주요 버튼은 남은 폭을 채운다 */}
                <View style={styles.primary}>
                  <Button
                    size="xlarge"
                    label={actions.primary.label}
                    onPress={actions.primary.onPress}
                  />
                </View>
              </View>
            )}
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, justifyContent: "flex-end", alignItems: "center" },
  // 피그마 위쪽 모서리만 radius/xl
  sheet: {
    width: "100%",
    maxWidth: SHEET_MAX_WIDTH,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
  },
  // 피그마 좌우 20. 스크롤 상자는 시트 폭 그대로 두고 안쪽에 준다. List Item 의 누름 면이 시트 끝까지 깔린다
  inset: { paddingHorizontal: SPACING["20"] },
  handle: { alignItems: "center", paddingTop: SPACING["12"], paddingBottom: SPACING["4"] },
  // 피그마 36 x 4 = (32 + 4) x 4
  grabber: { width: SPACING["32"] + SPACING["4"], height: SPACING["4"], borderRadius: RADIUS.full },
  header: { paddingTop: SPACING["16"], gap: SPACING["4"] },
  // 제목을 끄면 닫기는 오른쪽에 남는다 (피그마)
  titleRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: SPACING["8"],
  },
  title: { ...TYPOGRAPHY["text-1md"].semibold, flex: 1 },
  description: TYPOGRAPHY["text-3sm"].regular,
  // 넘치면 머리와 버튼은 두고 내용만 줄어 스크롤된다
  scroll: { flexGrow: 0, flexShrink: 1 },
  // 피그마 슬롯 gap 12 는 내용마다 달라 (목록 예시는 0) 쓰는 쪽이 정한다
  content: { paddingVertical: SPACING["16"] },
  actions: {
    flexDirection: "row",
    gap: SPACING["8"],
    paddingTop: SPACING["8"],
    paddingBottom: SPACING["16"],
  },
  primary: { flex: 1 },
});
