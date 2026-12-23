import { useMemo } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View, type TextStyle } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { TOUCH_MIN, touchSlop } from "../../layout/touchSlop";
import { useProgress } from "../../lib/useProgress";
import { themed } from "../../theme/themed";
import { ICON_SIZE, Icon, type IconName } from "../icon/Icon";

export type ChipSize = "small" | "medium" | "large";

// 피그마 세트는 크기, 선택, 상태의 모든 조합이 있어 막을 조합이 없다
export interface ChipProps {
  label: string;
  // 피그마 Selected. 다음 값은 쓰는 쪽이 정한다. 여러 개 고르기와 하나 고르기는 화면의 뜻이다
  selected: boolean;
  onPress: () => void;
  size?: ChipSize;
  disabled?: boolean;
  iconLeft?: IconName;
  iconRight?: IconName;
}

type IconSize = (typeof ICON_SIZE)[number];
type Tone = "normal" | "pressed" | "disabled";

// 피그마 stroke 1. 두께 토큰이 없다. 선택된 칩은 같은 두께의 투명 테두리를 두어 크기가 같다
const BORDER = 1;

// 선택이 바뀌면 선택 면이 페이드로 덮이고 걷힌다. Material Chip 은 면 색을 바로 바꾼다. 페이드는 우리 선택이고 곡선은 AOSP DrawableContainer 의 선형 섞기, 시간은 framework config_shortAnimTime 200ms 다 (docs/ai/plan/66.md 출처 재확인)
const MOTION = { duration: 200, easing: Easing.linear };

// 피그마 Chip 세트 (95:389). 다크 값은 문서 프레임의 다크 예시 (95:519) 와 맞췄다. Hover 는 터치 기기에 없어 옮기지 않았다
const face = (fg: string, disabledFg: string) => ({
  fg: { normal: fg, pressed: fg, disabled: disabledFg },
  label: StyleSheet.create({
    normal: { color: fg },
    pressed: { color: fg },
    disabled: { color: disabledFg },
  }),
});

const useTones = themed((c) => ({
  off: {
    ...face(c.gray.normal, c.gray.disable),
    box: StyleSheet.create({
      normal: { borderColor: c.line.normal },
      pressed: { borderColor: c.line.normal, backgroundColor: c.interaction.neutral.pressed },
      disabled: { borderColor: c.line.normal },
    }),
  },
  // 라이트 검정 면에 흰 글자, 다크 흰 면에 검은 글자 (피그마 세트 설명). 그래서 static.white 가 아니라 background.normal 이다
  on: {
    ...face(c.background.normal, c.gray.disable),
    box: StyleSheet.create({
      normal: { backgroundColor: c.inverse.normal },
      pressed: { backgroundColor: c.inverse.heavy },
      disabled: { backgroundColor: c.fill.disable },
    }),
  },
}));

// 피그마 높이를 minHeight 로 둔다. 세로 패딩 0 에 가운데 정렬이라 글자를 키우면 칩이 같이 커진다
const chipSize = (
  minHeight: number,
  paddingHorizontal: number,
  label: TextStyle,
  icon: IconSize,
) => {
  const slop = touchSlop(minHeight);
  return {
    icon,
    hitSlop: { top: slop, bottom: slop },
    ...StyleSheet.create({
      box: { minHeight, paddingHorizontal },
      // 덮는 겹 글자는 아래 겹 너비에서 패딩을 뺀 float 폭을 AT_MOST 로 받고, Android TextLayoutManager 가 그 폭을 floor 해 1px 모자라면 말줄임이 붙는다 (#93). 가운데 정렬이라 1px 여유는 보이지 않는다
      cover: { paddingHorizontal: paddingHorizontal - StyleSheet.hairlineWidth },
      label,
    }),
  };
};

const SIZES = {
  small: chipSize(SPACING["24"], SPACING["8"], TYPOGRAPHY["text-2xs"].medium, 14),
  medium: chipSize(SPACING["32"], SPACING["12"], TYPOGRAPHY["text-2sm"].medium, 16),
  large: chipSize(SPACING["40"], SPACING["16"], TYPOGRAPHY["text-3sm"].medium, 20),
};

const stateOf = (disabled: boolean, pressed: boolean): Tone =>
  disabled ? "disabled" : pressed ? "pressed" : "normal";

interface FaceProps extends Pick<ChipProps, "label" | "iconLeft" | "iconRight"> {
  size: ChipSize;
  layer: "off" | "on";
  tone: Tone;
}

// 선택 안 됨과 선택됨 두 겹이 같은 내용을 그린다. 색만 다르다. 아이콘 색은 글자 색을 따른다
function Face({ label, iconLeft, iconRight, size, layer, tone }: FaceProps) {
  const t = useTones()[layer];
  const sized = SIZES[size];
  const fg = t.fg[tone];
  return (
    <>
      {iconLeft && <Icon name={iconLeft} size={sized.icon} color={fg} />}
      <Text numberOfLines={1} style={[sized.label, t.label[tone]]}>
        {label}
      </Text>
      {iconRight && <Icon name={iconRight} size={sized.icon} color={fg} />}
    </>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  size = "small",
  disabled = false,
  iconLeft,
  iconRight,
}: ChipProps) {
  const t = useTones();
  const sized = SIZES[size];
  // 글자와 아이콘 색은 Animated 로 넘기지 못해 (lucide 의 Svg) 색을 섞지 않고 선택 면을 통째로 겹쳐 opacity 로 덮는다
  const progress = useProgress(selected, MOTION);
  const cover = useMemo(() => ({ opacity: progress }), [progress]);
  const face = { label, iconLeft, iconRight, size };
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={selected}
      // 두 겹이 같은 글자를 그려 스크린 리더가 두 번 읽지 않게 이름을 하나로 준다
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      hitSlop={sized.hitSlop}
    >
      {({ pressed }) => {
        const tone = stateOf(disabled, pressed);
        return (
          <>
            {/* 자리를 정하는 아래 겹. 선택 면이 불투명이라 덮이지만, 비활성 선택 면은 옅어서 아래 테두리가 비치지 않게 숨긴다 */}
            <View
              style={[
                styles.box,
                sized.box,
                t.off.box[tone],
                disabled && selected && styles.hidden,
              ]}
            >
              <Face {...face} layer="off" tone={tone} />
            </View>
            <Animated.View
              style={[styles.box, styles.cover, sized.box, sized.cover, t.on.box[tone], cover]}
            >
              <Face {...face} layer="on" tone={tone} />
            </Animated.View>
          </>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 피그마 auto layout 의 가로 배치, 가운데 정렬, 간격 4. 글자가 아주 짧아도 터치 폭을 지킨다
  box: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING["4"],
    borderWidth: BORDER,
    borderColor: "transparent",
    borderRadius: RADIUS.full,
    minWidth: TOUCH_MIN,
  },
  // 아래 겹과 같은 상자에 겹친다
  cover: StyleSheet.absoluteFill,
  hidden: { opacity: 0 },
});
