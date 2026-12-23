import { Pressable, StyleSheet, Text } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Icon, type IconName } from "../icon/Icon";

// 피그마 Menu/Item 의 Type. Negative 는 삭제처럼 되돌릴 수 없는 동작이고 메뉴 맨 아래에 둔다
export type MenuItemTone = "normal" | "negative";

export interface MenuItemProps {
  label: string;
  onPress: () => void;
  // 피그마 Icon. 한 메뉴 안에서는 모두 주거나 모두 뺀다
  icon?: IconName;
  tone?: MenuItemTone;
  disabled?: boolean;
  // story 가 누른 모양을 그릴 때만 쓴다. RN Pressable 의 같은 이름 prop 을 그대로 넘긴다
  testOnly_pressed?: boolean;
}

// 피그마 #222222, #FF243E, #B7B7B7 과 눌림 rgba(17,17,17,0.14). 다크 값까지 맞는 토큰이다
const useTones = themed((c) =>
  StyleSheet.create({
    pressed: { backgroundColor: c.interaction.neutral.pressed },
    normal: { color: c.gray.normal },
    negative: { color: c.status.negative.normal },
    disabled: { color: c.gray.disable },
  }),
);

export function MenuItem({
  label,
  onPress,
  icon,
  tone = "normal",
  disabled = false,
  testOnly_pressed,
}: MenuItemProps) {
  const t = useTones();
  const look = disabled ? "disabled" : tone;
  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      testOnly_pressed={testOnly_pressed}
      style={({ pressed }) => [styles.row, pressed && t.pressed]}
    >
      {icon && <Icon name={icon} size={20} color={t[look].color} />}
      <Text style={[styles.label, t[look]]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 피그마 줄 높이 48 은 iOS 44, Android 48 하한 이상이라 hitSlop 이 필요 없다. 글자를 키우면 줄이 같이 커진다
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING["8"],
    minHeight: SPACING["48"],
    paddingHorizontal: SPACING["16"],
    borderRadius: RADIUS.sm,
  },
  label: { ...TYPOGRAPHY["text-1rg"].regular, flex: 1 },
});
