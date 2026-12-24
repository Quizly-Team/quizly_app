import { useState, type ReactNode } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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

// 판과 화면 가장자리 사이. 좌우는 피그마 20 이고 위아래도 안전 영역 밖으로 같은 만큼 띄운다
const EDGE = SPACING["20"];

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

// 막을 누르면 onClose 다 (디자이너 2026-12-24)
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
  const insets = useSafeAreaInsets();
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
      {/* 스크린 리더는 취소, 닫기(X), 뒤로 가기로 닫아 막을 읽지 않는다 */}
      <Pressable
        onPress={onClose}
        importantForAccessibility="no-hide-descendants"
        accessible={false}
        style={StyleSheet.absoluteFill}
      >
        <Animated.View
          style={[StyleSheet.absoluteFill, t.dimmer, !reduceMotion && { opacity: fade }]}
        />
      </Pressable>
      {/* Android 는 Modal 창이 edge-to-edge 라 adjustResize 로 줄지 않아 iOS 처럼 키보드 높이만큼 아래를 비운다. offset 만큼 키보드 위로 더 띄운다 */}
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={EDGE}
        // 판 밖을 누르면 뒤의 막이 받는다
        pointerEvents="box-none"
        style={[
          styles.center,
          { paddingTop: insets.top + EDGE, marginBottom: insets.bottom + EDGE },
        ]}
      >
        <Animated.View
          accessibilityViewIsModal
          style={[styles.panel, t.panel, !reduceMotion && [{ opacity: fade }, grow]]}
        >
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
          {/* 제목과 버튼은 남기고 설명과 내용만 판 안에서 스크롤한다. 키보드가 떠 있어도 안의 버튼이 한 번에 눌린다 */}
          {(description || children) && (
            <ScrollView
              style={[styles.scroll, description ? styles.belowTitle : undefined]}
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
            >
              {description && <Text style={t.description}>{description}</Text>}
              {children && <View style={styles.body}>{children}</View>}
            </ScrollView>
          )}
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
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // 판 좌우 20 씩. 태블릿에서는 판이 400 에서 멈춘다
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: EDGE,
  },
  // 내용이 길면 판이 화면 높이까지 줄고 그 안의 스크롤이 줄어든다
  panel: {
    flexShrink: 1,
    width: "100%",
    maxWidth: MAX_WIDTH,
    padding: SPACING["24"],
    gap: SPACING["24"],
    borderRadius: RADIUS.xl,
  },
  // 피그마 Body, Content, Buttons(Vertical) 는 모두 세로 간격 8
  body: { gap: SPACING["8"] },
  // 설명이 있으면 내용과 24, 없으면 내용이 제목과 24 (피그마 Body 아래 간격)
  content: { gap: SPACING["24"] },
  scroll: { flexGrow: 0 },
  // 피그마 Body 의 제목과 설명 사이는 8 이다. 판 간격 24 를 그만큼 당긴다
  belowTitle: { marginTop: SPACING["8"] - SPACING["24"] },
  header: { flexDirection: "row", gap: SPACING["12"] },
  title: { flex: 1 },
  row: { flexDirection: "row", gap: SPACING["8"] },
  cell: { flex: 1 },
});
