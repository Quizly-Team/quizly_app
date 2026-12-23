import { type ReactNode, type RefObject, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  type HostInstance,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { BORDER_STEP, type FieldSize, type FieldState } from "./fieldState";

// Compose material3 TextField 의 테두리 색은 MotionScheme FastEffects 용수철로 움직인다 (TextFieldImpl.kt TextFieldContainerNode, StandardMotionTokens SpringFastEffectsStiffness 3800, Damping 1). RN 은 감쇠 계수로 받는다. 2 x 1 x √3800 ≈ 123, 약 150ms 에 멎는다. MDC TextInputLayout 은 테두리 색을 움직이지 않고 바로 바꾼다 (updateTextInputBoxState)
const BORDER_SPRING = { stiffness: 3800, damping: 2 * Math.sqrt(3800), mass: 1 };

// 피그마 stroke. 입력 중만 1.5 다. 두께 토큰이 없다
const STROKE = { normal: 1, focus: 1.5 };

// 피그마 #777777 라벨과 도움말, #FF243E 오류, #B7B7B7 비활성, rgba(17,17,17,0.06) 비활성 면. 테두리는 rgba(17,17,17,0.1), #333333, #FF243E. 다크 값까지 맞는 토큰이다
const useTones = themed((c) => ({
  border: [c.line.normal, c.gray.neutral, c.status.negative.normal],
  ...StyleSheet.create({
    default: { color: c.gray.alternative },
    focus: { color: c.gray.alternative },
    error: { color: c.status.negative.normal },
    disabled: { color: c.gray.disable },
    disabledBox: { backgroundColor: c.fill.alternative },
  }),
}));

// 피그마 Medium 라벨 14, 도움말 13. Large 라벨 16, 도움말 14
const SIZES = {
  medium: StyleSheet.create({
    label: TYPOGRAPHY["text-2sm"].medium,
    help: TYPOGRAPHY["text-1sm"].regular,
  }),
  large: StyleSheet.create({
    label: TYPOGRAPHY["text-1rg"].medium,
    help: TYPOGRAPHY["text-2sm"].regular,
  }),
};

// 상태가 가리키는 테두리 자리로 가는 값. 처음 렌더는 그 자리에서 시작해 움직이지 않는다
function useBorderStep(state: FieldState): Animated.Value {
  const target = BORDER_STEP[state];
  const [step] = useState(() => new Animated.Value(target));
  const last = useRef(target);
  const reduceMotion = useReduceMotion();
  useEffect(() => {
    if (last.current === target) return;
    last.current = target;
    // 동작 줄이기면 0ms 로 native 에 맡겨 한 프레임에 바꾼다 (Switch 와 같은 까닭, docs/ai/plan/55.md Step 0-2)
    const motion = reduceMotion
      ? Animated.timing(step, { toValue: target, duration: 0, useNativeDriver: true })
      : Animated.spring(step, { toValue: target, ...BORDER_SPRING, useNativeDriver: true });
    motion.start();
  }, [target, reduceMotion, step]);
  return step;
}

interface FieldProps {
  size: FieldSize;
  state: FieldState;
  label?: string;
  // 도움말이나 오류 글. 색은 state 가 정한다
  help?: string;
  // 오른쪽 아래 글자 수 (Textarea)
  counter?: string;
  // 칸의 크기와 안쪽 여백. 컴포넌트마다 다르다
  boxStyle: StyleProp<ViewStyle>;
  // 칸 옆에 붙는 것 (Textfield 의 버튼)
  trailing?: ReactNode;
  // 칸을 감싼 View. Select 가 그 아래에 Menu 를 띄운다
  boxRef?: RefObject<HostInstance | null>;
  children: ReactNode;
}

// 라벨, 칸, 도움말을 세로로 쌓는 껍데기. 테두리는 칸 위에 덮어 그려 두께가 바뀌어도 안쪽이 밀리지 않는다 (피그마 stroke 는 안쪽 선이라 여백에 들지 않는다)
export function Field({
  size,
  state,
  label,
  help,
  counter,
  boxStyle,
  trailing,
  boxRef,
  children,
}: FieldProps) {
  const t = useTones();
  const sized = SIZES[size];
  const step = useBorderStep(state);
  const borderColor = useMemo(
    () => step.interpolate({ inputRange: [0, 1, 2], outputRange: t.border }),
    [step, t.border],
  );
  return (
    <View style={styles.root}>
      {label !== undefined && <Text style={[sized.label, t[state]]}>{label}</Text>}
      <View style={styles.row}>
        <View
          ref={boxRef}
          collapsable={false}
          style={[styles.box, boxStyle, state === "disabled" && t.disabledBox]}
        >
          {children}
          <Animated.View
            style={[
              styles.stroke,
              { borderColor, borderWidth: state === "focus" ? STROKE.focus : STROKE.normal },
            ]}
          />
        </View>
        {trailing}
      </View>
      {(help !== undefined || counter !== undefined) && (
        <View style={styles.footer}>
          <Text style={[styles.help, sized.help, t[state]]}>{help}</Text>
          {counter !== undefined && <Text style={[sized.help, t[state]]}>{counter}</Text>}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: SPACING["8"] },
  row: { flexDirection: "row", alignItems: "center", gap: SPACING["8"] },
  // 도움말이 여러 줄이 되어도 글자 수는 첫 줄에 붙는다
  footer: { flexDirection: "row", gap: SPACING["8"] },
  box: { flex: 1, borderRadius: RADIUS.md },
  stroke: { ...StyleSheet.absoluteFill, borderRadius: RADIUS.md, pointerEvents: "none" },
  help: { flex: 1 },
});
