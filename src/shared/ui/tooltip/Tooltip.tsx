import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { OPACITY, RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { touchSlop } from "../../layout/touchSlop";
import { themed } from "../../theme/themed";
import { Icon } from "../icon/Icon";
import { ARROW, type TooltipAlign, type TooltipPlacement } from "./placement";

export interface TooltipProps {
  label: string;
  // 대상 기준으로 말풍선이 뜨는 쪽. 화살표는 대상 쪽에 붙는다
  placement?: TooltipPlacement;
  // 화살표 자리. 숫자면 화살표 가운데가 말풍선 시작 끝 (위 아래에 뜨면 왼쪽, 옆에 뜨면 위) 에서 떨어진 거리다. AnchoredTooltip 이 대상에 맞춰 준다
  align?: TooltipAlign | number;
  // 주면 닫기 버튼이 붙는다 (피그마 Close)
  onClose?: () => void;
}

// 피그마 세트 설명의 최대 폭 280. 토큰에 없다
const MAX_WIDTH = 280;
const CLOSE_ICON = 16;

// 피그마 Arrow SVG (179:1165) 를 쪽마다 돌린 꼴. 화살표는 말풍선에서 대상 쪽으로 뾰족하다
const ARROW_SHAPE = {
  top: { width: ARROW.base, height: ARROW.depth, d: "M0 0H12L6 6Z" },
  bottom: { width: ARROW.base, height: ARROW.depth, d: "M0 6H12L6 0Z" },
  left: { width: ARROW.depth, height: ARROW.base, d: "M0 0V12L6 6Z" },
  right: { width: ARROW.depth, height: ARROW.base, d: "M6 0V12L0 6Z" },
};

// 말풍선과 화살표를 늘어놓는 방향. 자식 순서는 늘 말풍선, 화살표다
const DIRECTION = StyleSheet.create({
  top: { flexDirection: "column" },
  bottom: { flexDirection: "column-reverse" },
  left: { flexDirection: "row" },
  right: { flexDirection: "row-reverse" },
});

// 피그마 Arrow Area. Start, End 는 끝에서 12 들어오고 Center 는 양쪽 여백이 같아 가운데 그대로다
const ALIGN_SELF = { start: "flex-start", center: "center", end: "flex-end" } as const;

// 면은 반전 색이다 (세트 설명 inverse/normal). 글자는 그 반대인 바탕색이라 라이트 흰색, 다크 #1a1a1a 다
const useTones = themed((c) => ({
  surface: c.inverse.normal,
  content: c.background.normal,
  ...StyleSheet.create({
    bubble: { backgroundColor: c.inverse.normal },
    label: { ...TYPOGRAPHY["text-2sm"].medium, color: c.background.normal },
  }),
}));

function arrowStyle(placement: TooltipPlacement, align: TooltipAlign | number) {
  const vertical = placement === "top" || placement === "bottom";
  if (typeof align === "number") {
    const offset = align - ARROW.base / 2;
    return { alignSelf: "flex-start" as const, [vertical ? "marginLeft" : "marginTop"]: offset };
  }
  return {
    alignSelf: ALIGN_SELF[align],
    [vertical ? "marginHorizontal" : "marginVertical"]: ARROW.inset,
  };
}

export function Tooltip({ label, placement = "top", align = "center", onClose }: TooltipProps) {
  const t = useTones();
  const arrow = ARROW_SHAPE[placement];
  return (
    <View style={[styles.box, DIRECTION[placement]]}>
      <View style={[styles.bubble, t.bubble]}>
        <Text style={[styles.label, t.label]}>{label}</Text>
        {onClose && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="닫기"
            onPress={onClose}
            hitSlop={touchSlop(CLOSE_ICON)}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Icon name="x" size={CLOSE_ICON} color={t.content} />
          </Pressable>
        )}
      </View>
      <Svg
        width={arrow.width}
        height={arrow.height}
        viewBox={`0 0 ${arrow.width} ${arrow.height}`}
        style={arrowStyle(placement, align)}
      >
        <Path d={arrow.d} fill={t.surface} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  // 피그마 hug. 놓이는 자리에서 늘어나지 않는다
  box: { alignSelf: "flex-start" },
  bubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING["4"],
    paddingVertical: SPACING["8"],
    paddingHorizontal: SPACING["12"],
    borderRadius: RADIUS.sm,
    maxWidth: MAX_WIDTH,
  },
  // 최대 폭에서 글이 줄바꿈된다
  label: { flexShrink: 1 },
  // 반전 면이라 interaction 색이 안 보인다. 아이콘을 옅게 해 눌림을 보인다
  pressed: { opacity: OPACITY["60"] },
});
