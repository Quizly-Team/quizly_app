import { Pressable, StyleSheet, View } from "react-native";

import { RADIUS, SPACING } from "../../constants/theme";
import { touchSlop } from "../../layout/touchSlop";
import { themed } from "../../theme/themed";
import { ICON_SIZE, Icon } from "../icon/Icon";

export type CheckboxSize = "medium" | "small";

export interface CheckboxProps {
  // 피그마 State. "mixed" 는 Indeterminate (하위 항목 중 일부만 골랐을 때) 이고 RN aria-checked 의 값 그대로다
  checked: boolean | "mixed";
  // 다음 값은 쓰는 쪽이 정한다. 일부 선택을 누르면 전부 고를지 전부 풀지는 화면의 뜻이다
  onPress: () => void;
  // 글자가 없어 스크린 리더가 읽을 이름을 받는다. 옆에 놓는 글자와 같은 말을 준다
  accessibilityLabel: string;
  size?: CheckboxSize;
  disabled?: boolean;
}

// 피그마 stroke 1.5. 두께 토큰이 없다
const STROKE = 1.5;

// 빈 칸은 선만, 고른 칸은 면만 있다. 같은 hex 의 토큰이 여럿이면 다크 값까지 보고 골랐다 (docs/ai/plan/28.md Step 0-2)
const useTones = themed((c) => ({
  mark: { normal: c.static.white, disabled: c.gray.disable },
  off: StyleSheet.create({
    normal: { borderWidth: STROKE, borderColor: c.line.strong },
    disabled: { borderWidth: STROKE, borderColor: c.line.normal, backgroundColor: c.fill.disable },
  }),
  on: StyleSheet.create({
    normal: { backgroundColor: c.primary.normal },
    disabled: { backgroundColor: c.fill.disable },
  }),
}));

// 피그마 칸 가운데에 네모가 있다. 터치 영역은 칸에서 사방으로 번진다 (피그마 Touch Area)
const boxSize = (frame: number, box: number, icon: (typeof ICON_SIZE)[number]) => ({
  icon,
  hitSlop: touchSlop(frame),
  ...StyleSheet.create({
    frame: { width: frame, height: frame },
    box: { width: box, height: box },
  }),
});

const SIZES = {
  // 칸 24, 네모 18 = 16 + 2
  medium: boxSize(SPACING["24"], SPACING["16"] + SPACING["2"], 16),
  // 칸 20, 네모 14 = 12 + 2
  small: boxSize(SPACING["20"], SPACING["12"] + SPACING["2"], 12),
};

export function Checkbox({
  checked,
  onPress,
  accessibilityLabel,
  size = "medium",
  disabled = false,
}: CheckboxProps) {
  const t = useTones();
  const sized = SIZES[size];
  const state = disabled ? "disabled" : "normal";
  return (
    <Pressable
      accessibilityRole="checkbox"
      aria-checked={checked}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      hitSlop={sized.hitSlop}
      style={[styles.center, sized.frame]}
    >
      <View style={[styles.center, styles.box, sized.box, (checked ? t.on : t.off)[state]]}>
        {checked && (
          <Icon
            name={checked === "mixed" ? "minus" : "check"}
            size={sized.icon}
            weight="bold"
            color={t.mark[state]}
          />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  box: { borderRadius: RADIUS.xs },
});
