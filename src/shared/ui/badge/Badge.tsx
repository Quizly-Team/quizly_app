import { StyleSheet, Text, View } from "react-native";

import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";

export type BadgeSize = "large" | "small";
export type BadgeVariant = "subtle" | "solid";
export type BadgeColor = "gray" | "primary" | "positive" | "negative" | "cautionary";

export interface BadgeProps {
  label: string;
  size?: BadgeSize;
  // Solid 는 한 화면에서 가장 중요한 하나에만 쓴다 (피그마 Badge 설명)
  variant?: BadgeVariant;
  color?: BadgeColor;
}

const tone = (surface: string, label: string) =>
  StyleSheet.create({ surface: { backgroundColor: surface }, label: { color: label } });

// 같은 hex 의 토큰이 여럿이면 뜻이 맞는 이름을 골랐다 (docs/ai/plan/18.md Step 0-2)
const TONES: Record<BadgeVariant, Record<BadgeColor, ReturnType<typeof tone>>> = {
  subtle: {
    gray: tone(COLORS.fill.alternative, COLORS.gray.neutral),
    primary: tone(COLORS.primary.subtle, COLORS.primary.normal),
    positive: tone(COLORS.status.positive.subtle, COLORS.status.positive.normal),
    negative: tone(COLORS.status.negative.subtle, COLORS.status.negative.normal),
    cautionary: tone(COLORS.status.cautionary.subtle, COLORS.status.cautionary.strong),
  },
  solid: {
    gray: tone(COLORS.inverse.normal, COLORS.static.white),
    primary: tone(COLORS.primary.normal, COLORS.static.white),
    positive: tone(COLORS.status.positive.normal, COLORS.static.white),
    negative: tone(COLORS.status.negative.normal, COLORS.static.white),
    cautionary: tone(COLORS.status.cautionary.normal, COLORS.static.black),
  },
};

// 고정 height 는 글자 확대 때 글자를 자른다. 높이는 줄 높이와 세로 패딩으로, 모자라면 minHeight 로 만든다
const SIZES = {
  // 피그마 28 = 줄 높이 20 + 위아래 4
  large: StyleSheet.create({
    box: { paddingHorizontal: SPACING["12"], paddingVertical: SPACING["4"] },
    label: TYPOGRAPHY["text-2sm"].semibold,
  }),
  // 피그마 22. 줄 높이 16 + 위아래 2 가 20 이라 minHeight 로 채우고 가운데 정렬로 위아래 3 씩 나눈다
  small: StyleSheet.create({
    box: {
      paddingHorizontal: SPACING["8"],
      paddingVertical: SPACING["2"],
      minHeight: SPACING["20"] + SPACING["2"],
    },
    label: TYPOGRAPHY["text-2xs"].semibold,
  }),
};

export function Badge({ label, size = "large", variant = "subtle", color = "gray" }: BadgeProps) {
  const { surface, label: labelColor } = TONES[variant][color];
  return (
    <View style={[styles.badge, SIZES[size].box, surface]}>
      <Text numberOfLines={1} style={[SIZES[size].label, labelColor]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // 피그마 auto layout 의 가운데 정렬
  badge: { borderRadius: RADIUS.sm, alignItems: "center", justifyContent: "center" },
});
