import { Pressable, StyleSheet, Text } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Icon } from "../icon/Icon";

export interface BottomSheetListItemProps {
  // 피그마 Label
  label: string;
  // 피그마 State=Selected. 고른 항목은 굵은 글자와 오른쪽 체크다
  selected: boolean;
  onPress: () => void;
  // story 가 누른 모양을 그릴 때만 쓴다. RN Pressable 의 같은 이름 prop 을 그대로 넘긴다
  testOnly_pressed?: boolean;
}

const useTones = themed((c) => ({
  check: c.primary.normal,
  ...StyleSheet.create({
    label: { color: c.gray.normal },
    pressed: { backgroundColor: c.interaction.neutral.pressed },
  }),
}));

// 피그마 Bottom Sheet/List Item (415:3944). BottomSheet 의 children 에 넣는다
export function BottomSheetListItem({
  label,
  selected,
  onPress,
  testOnly_pressed,
}: BottomSheetListItemProps) {
  const t = useTones();
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={selected}
      onPress={onPress}
      testOnly_pressed={testOnly_pressed}
      style={({ pressed }) => [styles.row, pressed && t.pressed]}
    >
      <Text style={[selected ? styles.selected : styles.label, t.label]}>{label}</Text>
      {selected && <Icon name="check" color={t.check} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 피그마 높이 56 = 48 + 8. 누름 면은 시트 좌우 여백 20 만큼 바깥으로 깔린다 (세트 설명). 글자는 제목과 같은 20 에서 시작한다
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: SPACING["48"] + SPACING["8"],
    marginHorizontal: -SPACING["20"],
    paddingHorizontal: SPACING["20"],
  },
  label: { ...TYPOGRAPHY["text-1rg"].regular, flex: 1 },
  selected: { ...TYPOGRAPHY["text-1rg"].semibold, flex: 1 },
});
