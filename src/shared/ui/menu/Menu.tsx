import { type ReactNode, type RefObject, useEffect, useState } from "react";
import {
  Animated,
  Easing,
  type HostInstance,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RADIUS, SPACING } from "../../constants/theme";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { placeMenu, type Rect } from "./placeMenu";

export interface MenuProps {
  visible: boolean;
  // 메뉴를 연 버튼을 감싼 View. 그 아래에 뜬다. Android 가 감싼 View 를 지워 잴 수 없게 되지 않도록 collapsable={false} 를 준다
  anchorRef: RefObject<HostInstance | null>;
  // 바깥 누름, Android 뒤로가기, iOS VoiceOver 문지르기에서 부른다. 항목을 눌렀을 때 닫는 것은 그 항목의 onPress 가 한다
  onClose: () => void;
  // MenuItem 들. Negative 는 맨 아래에 둔다
  children: ReactNode;
  // 판 폭. Select 는 칸 폭에 맞춘다 (피그마 Select/Menu)
  width?: number;
}

// 피그마 Menu 폭. 토큰에 없는 그림 값이다
const MENU_WIDTH = 240;
// Material 3 Menu 의 container elevation level2 (3dp). Android 그림자다
const MENU_ELEVATION = 3;
// 화면 끝 (안전 영역 안쪽) 과 메뉴 사이
const EDGE = SPACING["8"];

// Compose material DropdownMenu (material/Menu.kt) 값이다. material3 는 용수철로 바뀌기 전 값이 이것이다 (docs/ai/plan/62.md 출처 재확인). 열 때 0.8 배에서 120ms LinearOutSlowIn 으로 커지고 30ms 에 나타난다. 닫을 때는 크기 그대로 75ms 에 사라진다
export const MENU_MOTION = {
  from: 0.8,
  scaleIn: { duration: 120, easing: Easing.bezier(0, 0, 0.2, 1) },
  fadeIn: { duration: 30, easing: Easing.bezier(0.4, 0, 0.2, 1) },
  fadeOut: { duration: 75, easing: Easing.bezier(0.4, 0, 0.2, 1) },
};

// 피그마 #FFFFFF / #222222 면, rgba(17,17,17,0.1) / rgba(255,255,255,0.1) 테두리, shadow/2 의 rgba(26,26,26,0.06). 다크 그림자는 토큰이 투명이다
const useTones = themed((c) =>
  StyleSheet.create({
    panel: {
      backgroundColor: c.background.elevated,
      borderColor: c.line.normal,
      shadowColor: c.shadow.ambient,
    },
  }),
);

export function Menu({ visible, anchorRef, onClose, children, width = MENU_WIDTH }: MenuProps) {
  const t = useTones();
  const reduceMotion = useReduceMotion();
  const frame = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Modal 이 떠 있는지. 닫히는 움직임이 끝날 때까지 visible 보다 오래 남는다
  const [isShown, setIsShown] = useState(visible);
  const [anchor, setAnchor] = useState<Rect | null>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(MENU_MOTION.from));

  // 열 때마다 지난 자리를 버리고 다시 잰다. 동작 줄이기면 닫힘을 기다리지 않는다
  if (visible && !isShown) {
    setIsShown(true);
    setAnchor(null);
    setHeight(null);
  }
  if (!visible && isShown && reduceMotion) setIsShown(false);

  useEffect(() => {
    if (!visible) return;
    anchorRef.current?.measureInWindow((x, y, width, h) => setAnchor({ x, y, width, height: h }));
  }, [visible, anchorRef]);

  const placement =
    anchor && height !== null
      ? placeMenu({
          anchor,
          menu: { width, height },
          bounds: {
            x: insets.left + EDGE,
            y: insets.top + EDGE,
            width: frame.width - insets.left - insets.right - EDGE * 2,
            height: frame.height - insets.top - insets.bottom - EDGE * 2,
          },
          gap: SPACING["4"],
        })
      : null;
  const isPlaced = placement !== null;

  useEffect(() => {
    if (reduceMotion) return;
    if (visible) {
      // 높이를 재기 전에는 보이지 않게 둔다
      if (!isPlaced) return;
      opacity.setValue(0);
      scale.setValue(MENU_MOTION.from);
      Animated.parallel([
        Animated.timing(scale, { toValue: 1, ...MENU_MOTION.scaleIn, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, ...MENU_MOTION.fadeIn, useNativeDriver: true }),
      ]).start();
      return;
    }
    // 떠 있지 않으면 닫을 것이 없다. 붙지 않은 뷰의 native 움직임은 다음에 붙을 때 끝나서, 그 콜백이 막 연 메뉴를 닫는다 (#113)
    if (!isShown) return;
    Animated.timing(opacity, { toValue: 0, ...MENU_MOTION.fadeOut, useNativeDriver: true }).start(
      // 닫는 도중 다시 열리면 끝나지 않은 채 멈춘다. 그때는 Modal 을 내리지 않는다
      ({ finished }) => finished && setIsShown(false),
    );
  }, [visible, isShown, isPlaced, reduceMotion, opacity, scale]);

  // 동작 줄이기에서는 움직이는 값을 쓰지 않아 자리를 잡는 순간 한 번에 보인다
  const motion = reduceMotion
    ? isPlaced
      ? null
      : styles.hidden
    : { opacity, transform: [{ scale }] };

  return (
    <Modal
      visible={isShown}
      transparent
      animationType="none"
      // Android 에서 앱 창처럼 상태 표시줄 뒤까지 그려 measureInWindow 와 같은 원점을 쓴다
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="메뉴 닫기"
      />
      <Animated.View
        accessibilityRole="menu"
        onAccessibilityEscape={onClose}
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
        style={[
          styles.panel,
          t.panel,
          { width },
          placement && {
            left: placement.left,
            top: placement.top,
            transformOrigin: placement.origin,
          },
          motion,
        ]}
      >
        {children}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // 피그마 shadow/2 는 0 8 24 -4. iOS 는 흐림의 반을 shadowRadius 로 받고 퍼짐은 없다. Android 는 elevation 이 그린다 (boxShadow 토큰은 아직 변환 안 됨, #6)
  panel: {
    position: "absolute",
    padding: SPACING["4"],
    borderWidth: 1,
    borderRadius: RADIUS.md,
    shadowOpacity: 1,
    shadowOffset: { width: 0, height: SPACING["8"] },
    shadowRadius: SPACING["12"],
    elevation: MENU_ELEVATION,
  },
  hidden: { opacity: 0 },
});
