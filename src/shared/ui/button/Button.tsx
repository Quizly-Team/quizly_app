import { Pressable, StyleSheet, Text, type TextStyle } from "react-native";

import { LAYOUT, RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { ICON_SIZE, Icon, type IconName } from "../icon/Icon";
import { touchSlop } from "../../layout/touchSlop";

export type ButtonSize = "small" | "medium" | "large" | "xlarge";
type PlainColor = "primary" | "assistive";
type IconSize = (typeof ICON_SIZE)[number];

interface Pressing {
  onPress: () => void;
  disabled?: boolean;
  // story 가 누른 모양을 그릴 때만 쓴다. RN Pressable 의 같은 이름 prop 을 그대로 넘긴다
  testOnly_pressed?: boolean;
}

// 피그마 세트에 있는 조합만 고를 수 있다. Outlined 와 Text 에 Negative 가, Text 에 XLarge 가 없다
export type ButtonProps = Pressing & {
  label: string;
  iconLeft?: IconName;
  iconRight?: IconName;
} & (
    | { variant?: "solid"; color?: PlainColor | "negative"; size?: ButtonSize }
    | { variant: "outlined"; color?: PlainColor; size?: ButtonSize }
    | { variant: "text"; color?: PlainColor; size?: Exclude<ButtonSize, "xlarge"> }
  );

// 피그마 Button/Icon 과 Button/Ghost. Ghost 에 XLarge 가 없다
export type IconButtonProps = Pressing & {
  icon: IconName;
  // 글자가 없어 스크린 리더가 읽을 이름을 받는다
  accessibilityLabel: string;
  color?: PlainColor;
} & (
    | { variant?: "solid" | "outlined"; size?: ButtonSize }
    | { variant: "ghost"; size?: Exclude<ButtonSize, "xlarge"> }
  );

// 피그마 Button 세트 설명: 상태는 오버레이가 아니라 색 교체다. Hover 는 터치 기기에 없어 옮기지 않았다
const useTones = themed((c) => {
  const tone = (fg: string, normal: string | undefined, pressed: string, disabled?: string) => ({
    fg,
    ...StyleSheet.create({
      label: { color: fg },
      normal: { backgroundColor: normal },
      pressed: { backgroundColor: pressed },
      disabled: { backgroundColor: disabled },
    }),
  });
  // 글자 버튼과 아이콘 버튼은 assistive 의 내용 색만 다르다 (피그마 Button/Icon, Ghost 는 gray.normal)
  const table = (assistive: string) => ({
    solid: {
      primary: tone(c.static.white, c.primary.normal, c.primary.heavy, c.fill.disable),
      assistive: tone(assistive, c.fill.alternative, c.fill.strong, c.fill.alternative),
      negative: tone(
        c.static.white,
        c.status.negative.normal,
        c.status.negative.heavy,
        c.fill.disable,
      ),
    },
    // Outlined, Text, Ghost 는 면이 없고 누를 때만 옅은 색이 깔린다
    plain: {
      primary: tone(c.primary.normal, undefined, c.interaction.primary.pressed),
      assistive: tone(assistive, undefined, c.interaction.neutral.pressed),
    },
  });
  return {
    label: table(c.gray.neutral),
    icon: table(c.gray.normal),
    disabledFg: c.gray.disable,
    ...StyleSheet.create({
      disabledLabel: { color: c.gray.disable },
      // 피그마 stroke 1. 두께 토큰이 없다
      outlined: { borderWidth: 1, borderColor: c.line.normal },
    }),
  };
});

const stateOf = (disabled: boolean, pressed: boolean) =>
  disabled ? "disabled" : pressed ? "pressed" : "normal";

// 피그마 높이를 minHeight 로 둔다. 세로 패딩 0 에 가운데 정렬이라 글자를 키우면 버튼이 같이 커진다
const labelSize = ({
  icon,
  label,
  ...box
}: {
  minHeight: number;
  paddingHorizontal: number;
  gap: number;
  borderRadius: number;
  label: TextStyle;
  icon: IconSize;
}) => {
  const slop = touchSlop(box.minHeight);
  return { icon, hitSlop: { top: slop, bottom: slop }, ...StyleSheet.create({ box, label }) };
};

// 피그마 Button/Solid, Outlined. Text 는 아래 styles.text 가 좌우 패딩과 간격을 덮는다
const LABEL_SIZES = {
  small: labelSize({
    minHeight: SPACING["32"],
    paddingHorizontal: SPACING["12"],
    gap: SPACING["4"],
    borderRadius: RADIUS.sm,
    label: TYPOGRAPHY["text-2sm"].medium,
    icon: 16,
  }),
  medium: labelSize({
    minHeight: SPACING["40"],
    paddingHorizontal: SPACING["16"],
    gap: SPACING["8"],
    borderRadius: RADIUS.sm,
    label: TYPOGRAPHY["text-3sm"].medium,
    icon: 20,
  }),
  large: labelSize({
    minHeight: SPACING["48"],
    paddingHorizontal: SPACING["20"],
    gap: SPACING["8"],
    borderRadius: RADIUS.md,
    label: TYPOGRAPHY["text-1rg"].medium,
    icon: 20,
  }),
  xlarge: labelSize({
    // 피그마 56 = 48 + 8
    minHeight: SPACING["48"] + SPACING["8"],
    paddingHorizontal: SPACING["24"],
    gap: SPACING["8"],
    borderRadius: RADIUS.lg,
    label: TYPOGRAPHY["text-1md"].semibold,
    icon: 24,
  }),
};

const iconSize = (box: number, borderRadius: number, icon: IconSize) => ({
  icon,
  hitSlop: touchSlop(box),
  ...StyleSheet.create({ box: { width: box, height: box, borderRadius } }),
});

// 피그마 Button/Icon
const ICON_SIZES = {
  small: iconSize(SPACING["32"], RADIUS.sm, 16),
  medium: iconSize(SPACING["40"], RADIUS.sm, 20),
  large: iconSize(SPACING["48"], RADIUS.md, 24),
  // 피그마 56 = 48 + 8
  xlarge: iconSize(SPACING["48"] + SPACING["8"], RADIUS.lg, 24),
};

// Ghost 는 아이콘만큼 자리를 차지하고 누를 때 생기는 원이 그 밖으로 번진다 (피그마 Interaction 이 absolute). 음수 margin 이 번진 만큼을 되돌린다
const ghostSize = (circle: number, icon: IconSize) => ({
  icon,
  hitSlop: touchSlop(circle),
  ...StyleSheet.create({
    box: { width: circle, height: circle, margin: (icon - circle) / 2, borderRadius: RADIUS.full },
  }),
});

const GHOST_SIZES = {
  small: ghostSize(SPACING["24"], 16),
  medium: ghostSize(SPACING["32"], 20),
  large: ghostSize(SPACING["40"], 24),
};

export function Button({
  label,
  iconLeft,
  iconRight,
  onPress,
  disabled = false,
  testOnly_pressed,
  ...look
}: ButtonProps) {
  const t = useTones();
  const tone =
    look.variant === "outlined" || look.variant === "text"
      ? t.label.plain[look.color ?? "primary"]
      : t.label.solid[look.color ?? "primary"];
  const size = LABEL_SIZES[look.size ?? "small"];
  const fg = disabled ? t.disabledFg : tone.fg;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      hitSlop={size.hitSlop}
      testOnly_pressed={testOnly_pressed}
      style={({ pressed }) => [
        styles.center,
        styles.labelBox,
        size.box,
        look.variant === "outlined" && t.outlined,
        look.variant === "text" && styles.text,
        tone[stateOf(disabled, pressed)],
      ]}
    >
      {iconLeft && <Icon name={iconLeft} size={size.icon} color={fg} />}
      <Text numberOfLines={1} style={[size.label, disabled ? t.disabledLabel : tone.label]}>
        {label}
      </Text>
      {iconRight && <Icon name={iconRight} size={size.icon} color={fg} />}
    </Pressable>
  );
}

export function IconButton({
  icon,
  accessibilityLabel,
  color = "primary",
  onPress,
  disabled = false,
  testOnly_pressed,
  ...look
}: IconButtonProps) {
  const t = useTones();
  const tone =
    t.icon[look.variant === "outlined" || look.variant === "ghost" ? "plain" : "solid"][color];
  const size =
    look.variant === "ghost" ? GHOST_SIZES[look.size ?? "small"] : ICON_SIZES[look.size ?? "small"];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={disabled}
      hitSlop={size.hitSlop}
      testOnly_pressed={testOnly_pressed}
      style={({ pressed }) => [
        styles.center,
        size.box,
        look.variant === "outlined" && t.outlined,
        tone[stateOf(disabled, pressed)],
      ]}
    >
      <Icon name={icon} size={size.icon} color={disabled ? t.disabledFg : tone.fg} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 피그마 auto layout 의 가로 배치와 가운데 정렬
  center: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  // 글자가 아주 짧아도 터치 폭을 지킨다
  labelBox: { minWidth: LAYOUT["touch-min"] },
  // Text 는 글자만큼 자리를 차지하고 누를 때 깔리는 면이 양옆 8 씩 번진다 (피그마 Interaction 이 absolute)
  text: { paddingHorizontal: SPACING["8"], marginHorizontal: -SPACING["8"], gap: SPACING["4"] },
});
