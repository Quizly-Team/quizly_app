import { Pressable, StyleSheet, Text, View } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Icon, type IconName } from "../icon/Icon";
import { Switch } from "../switch/Switch";

export type ListCellSize = "medium" | "large";

export interface ListCellProps {
  title: string;
  onPress: () => void;
  // 피그마 Description
  description?: string;
  // 피그마 Show Leading 과 Leading Icon
  leadingIcon?: IconName;
  // 피그마 Value. 줄 끝의 값 글자
  value?: string;
  // 피그마 Switch. 주면 줄 끝에 스위치를 그리고 줄 전체가 그 스위치가 된다. 다음 값은 쓰는 쪽이 정한다
  checked?: boolean;
  // 피그마 Chevron. 기본값은 피그마와 같이 켬이다
  chevron?: boolean;
  size?: ListCellSize;
  // 줄 아래 선. 목록의 마지막 줄은 끈다
  divider?: boolean;
  disabled?: boolean;
  // story 가 누른 모양을 그릴 때만 쓴다. RN Pressable 의 같은 이름 prop 을 그대로 넘긴다
  testOnly_pressed?: boolean;
}

// 같은 hex 의 토큰이 여럿이면 다크 값까지 보고 골랐다 (docs/ai/plan/31.md Step 0-2)
const useTones = themed((c) => ({
  // 화살표는 값 글자보다 옅다 (피그마 세트 PNG, docs/ai/plan/31.md Step 0-1)
  chevron: c.gray.assistive,
  disabledFg: c.gray.disable,
  ...StyleSheet.create({
    pressed: { backgroundColor: c.interaction.neutral.pressed },
    title: { color: c.gray.normal },
    sub: { color: c.gray.alternative },
    disabled: { color: c.gray.disable },
    // 피그마 선 두께 1. 두께 토큰이 없다
    divider: { borderBottomWidth: 1, borderColor: c.line.normal },
  }),
}));

// 피그마 높이를 minHeight 로 둔다. 글자를 키우거나 설명을 켜서 내용이 넘치면 줄이 같이 커진다
const SIZES = {
  // 56 = 48 + 8
  medium: StyleSheet.create({
    row: { minHeight: SPACING["48"] + SPACING["8"], paddingVertical: SPACING["12"] },
    title: TYPOGRAPHY["text-1rg"].medium,
    description: TYPOGRAPHY["text-2sm"].regular,
  }),
  // 76 = 64 + 12
  large: StyleSheet.create({
    row: { minHeight: SPACING["64"] + SPACING["12"], paddingVertical: SPACING["16"] },
    title: TYPOGRAPHY["text-1md"].medium,
    description: TYPOGRAPHY["text-1rg"].regular,
  }),
};

export function ListCell({
  title,
  onPress,
  description,
  leadingIcon,
  value,
  checked,
  chevron = true,
  size = "medium",
  divider = false,
  disabled = false,
  testOnly_pressed,
}: ListCellProps) {
  const t = useTones();
  const sized = SIZES[size];
  const sub = disabled ? t.disabled : t.sub;
  return (
    <Pressable
      accessibilityRole={checked === undefined ? "button" : "switch"}
      aria-checked={checked}
      onPress={onPress}
      disabled={disabled}
      testOnly_pressed={testOnly_pressed}
      style={({ pressed }) => [styles.row, sized.row, pressed && t.pressed]}
    >
      {leadingIcon && <Icon name={leadingIcon} color={disabled ? t.disabledFg : undefined} />}
      <View style={styles.texts}>
        <Text style={[sized.title, disabled ? t.disabled : t.title]}>{title}</Text>
        {description !== undefined && <Text style={[sized.description, sub]}>{description}</Text>}
      </View>
      <View style={styles.trailing}>
        {value !== undefined && <Text style={[styles.value, sub]}>{value}</Text>}
        {checked !== undefined && (
          // 그림만 남긴다. 누름과 스크린 리더 초점은 줄이 받는다 (docs/ai/plan/31.md Step 0-5)
          <View aria-hidden style={styles.inert}>
            <Switch
              checked={checked}
              onPress={onPress}
              accessibilityLabel={title}
              disabled={disabled}
            />
          </View>
        )}
        {chevron && (
          <Icon name="chevron-right" size={20} color={disabled ? t.disabledFg : t.chevron} />
        )}
      </View>
      {divider && <View style={[styles.divider, t.divider]} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING["12"],
    paddingLeft: SPACING["20"],
    paddingRight: SPACING["16"],
  },
  texts: { flex: 1, gap: SPACING["2"] },
  trailing: { flexDirection: "row", alignItems: "center", gap: SPACING["4"] },
  value: TYPOGRAPHY["text-1rg"].regular,
  inert: { pointerEvents: "none" },
  // 피그마 Divider 는 왼쪽 20 에서 오른쪽 끝까지 줄 바닥에 겹친다. 자리를 차지하지 않는다
  divider: { ...StyleSheet.absoluteFill, left: SPACING["20"], pointerEvents: "none" },
});
