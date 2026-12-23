import { useState, type ReactNode } from "react";
import { Animated, Easing, Modal, StyleSheet, Text, View } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Button, IconButton } from "../button/Button";
import { usePresence } from "./usePresence";

export type DialogType = "confirm" | "alert" | "destructive";
export type DialogLayout = "horizontal" | "vertical";

interface DialogBase {
  visible: boolean;
  title: string;
  // 피그마 Description. 주면 제목 아래에 놓인다
  description?: string;
  confirmLabel: string;
  onConfirm: () => void;
  // 취소, 닫기(X), Android 뒤로가기가 부른다. visible 을 끄는 것은 쓰는 쪽이다
  onClose: () => void;
  // 피그마 Layout. 버튼 글이 길면 vertical
  layout?: DialogLayout;
  // 피그마 Close. 오른쪽 위 닫기(X)
  closeButton?: boolean;
  // 피그마 Content 슬롯. 목록이나 입력 칸을 설명과 버튼 사이에 넣는다
  children?: ReactNode;
}

// 피그마 Type. Alert 는 버튼이 하나라 취소 글자를 받지 않는다
export type DialogProps = DialogBase &
  ({ type: "alert" } | { type?: "confirm" | "destructive"; cancelLabel?: string });

// 피그마 세트 기본 글자
const CANCEL_LABEL = "취소";

// 피그마 세트 설명 "폭 = 화면 - 40, 최대 400". 토큰에 없다
const MAX_WIDTH = 400;

// AOSP 기본 창 움직임 (core/res/res/anim/dialog_enter.xml, dialog_exit.xml). 크기는 0.9 에서 1 까지 220ms (config_activityDefaultDur) decelerate_quint, 불투명도는 150ms (config_activityShortDur) decelerate_cubic 이고 나갈 때도 같은 곡선이다
const SCALE_FROM = 0.9;
const SCALE = { duration: 220, easing: Easing.out(Easing.poly(5)) };
const FADE = { duration: 150, easing: Easing.out(Easing.cubic) };

// 피그마 shadow/3. theme.ts 에 그림자 모양 토큰이 없어 색만 토큰에서 꺼낸다 (Switch 선례)
const SHADOW = [
  { offsetX: 0, offsetY: 4, blurRadius: 8, spreadDistance: -2 },
  { offsetX: 0, offsetY: 12, blurRadius: 24, spreadDistance: -4 },
] as const;

const useTones = themed((c) =>
  StyleSheet.create({
    dimmer: { backgroundColor: c.dimmer.normal },
    panel: {
      backgroundColor: c.background.elevated,
      boxShadow: [
        { ...SHADOW[0], color: c.shadow.ambient },
        { ...SHADOW[1], color: c.shadow["key-strong"] },
      ],
    },
    title: { ...TYPOGRAPHY["text-2md"].semibold, color: c.gray.normal },
    description: { ...TYPOGRAPHY["text-1rg"].regular, color: c.gray.alternative },
  }),
);

// 막을 눌러도 닫지 않는다. 피그마는 "꼭 알려야 할 때" 쓰고 버튼과 닫기(X) 로 닫는다고 적었다
export function Dialog({
  visible,
  title,
  description,
  confirmLabel,
  onConfirm,
  onClose,
  layout = "horizontal",
  closeButton = false,
  children,
  ...kind
}: DialogProps) {
  const t = useTones();
  const [scale] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(0));
  const { mounted, reduceMotion } = usePresence(visible, (show) =>
    Animated.parallel([
      Animated.timing(scale, { toValue: show ? 1 : 0, ...SCALE, useNativeDriver: true }),
      Animated.timing(fade, { toValue: show ? 1 : 0, ...FADE, useNativeDriver: true }),
    ]),
  );

  const confirm = (
    <Button
      size="large"
      color={kind.type === "destructive" ? "negative" : "primary"}
      label={confirmLabel}
      onPress={onConfirm}
    />
  );
  const cancel = kind.type !== "alert" && (
    <Button
      size="large"
      color="assistive"
      label={kind.cancelLabel ?? CANCEL_LABEL}
      onPress={onClose}
    />
  );
  const grow = {
    transform: [{ scale: scale.interpolate({ inputRange: [0, 1], outputRange: [SCALE_FROM, 1] }) }],
  };

  return (
    <Modal
      transparent
      visible={mounted}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={styles.center}>
        <Animated.View
          style={[StyleSheet.absoluteFill, t.dimmer, !reduceMotion && { opacity: fade }]}
        />
        <Animated.View
          accessibilityViewIsModal
          style={[styles.panel, t.panel, !reduceMotion && [{ opacity: fade }, grow]]}
        >
          <View style={styles.body}>
            <View style={styles.header}>
              <Text accessibilityRole="header" style={[styles.title, t.title]}>
                {title}
              </Text>
              {closeButton && (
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
            {description && <Text style={t.description}>{description}</Text>}
          </View>
          {children && <View style={styles.body}>{children}</View>}
          {layout === "horizontal" ? (
            <View style={styles.row}>
              {cancel && <View style={styles.cell}>{cancel}</View>}
              <View style={styles.cell}>{confirm}</View>
            </View>
          ) : (
            // 위가 주요 버튼이다 (피그마 Vertical)
            <View style={styles.body}>
              {confirm}
              {cancel}
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // 판 좌우 20 씩. 태블릿에서는 판이 400 에서 멈춘다
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING["20"],
  },
  panel: {
    width: "100%",
    maxWidth: MAX_WIDTH,
    padding: SPACING["24"],
    gap: SPACING["24"],
    borderRadius: RADIUS.xl,
  },
  // 피그마 Body, Content, Buttons(Vertical) 는 모두 세로 간격 8
  body: { gap: SPACING["8"] },
  header: { flexDirection: "row", gap: SPACING["12"] },
  title: { flex: 1 },
  row: { flexDirection: "row", gap: SPACING["8"] },
  cell: { flex: 1 },
});
