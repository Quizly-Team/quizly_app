import { type ReactElement, useRef, useState } from "react";
import { Animated, type LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { EXPAND_SPRING, expandContent, expandStyle } from "../../lib/expand";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { Icon, type IconName } from "../icon/Icon";

export type AccordionVariant = "inline" | "separated";
export type AccordionSize = "medium" | "large";

// 제목 앞이나 뒤의 번호와 아이콘 (피그마 Show Leading, Show Trailing)
export interface AccordionSide {
  number?: number;
  icon?: IconName;
  iconColor?: string;
}

export interface AccordionProps {
  title: string;
  // 펼친 내용 (피그마 Content 슬롯). 글 하나면 크기에 맞는 본문 글자로 그리고, 컴포넌트는 그대로 넣는다
  children: string | ReactElement;
  // Inline 은 구분선 목록 (FAQ, 설정), Separated 는 테두리 카드 (결과 화면 문항)
  variant?: AccordionVariant;
  size?: AccordionSize;
  leading?: AccordionSide;
  trailing?: AccordionSide;
  // Inline 의 줄 아래 선. 목록의 마지막 줄은 끈다. Separated 에는 없다
  divider?: boolean;
  disabled?: boolean;
  defaultOpen?: boolean;
  // story 가 누른 모양을 그릴 때만 쓴다. RN Pressable 의 같은 이름 prop 을 그대로 넘긴다
  testOnly_pressed?: boolean;
}

// 같은 hex 의 토큰이 여럿이면 다크 값까지 맞는 것 중 뜻이 맞는 이름을 골랐다 (docs/ai/plan/20.md Step 0-2)
const useTones = themed((c) => ({
  chevron: c.gray.alternative,
  chevronDisabled: c.gray.disable,
  tone: StyleSheet.create({
    // 누름 면이 둥근 모서리 밖으로 나가지 않게 자른다
    card: { borderRadius: RADIUS.md, overflow: "hidden", backgroundColor: c.background.normal },
    pressed: { backgroundColor: c.interaction.neutral.pressed },
    title: { flex: 1, color: c.gray.normal },
    titleDisabled: { color: c.gray.disable },
    // 번호는 두 크기 모두 15 다 (피그마)
    number: { ...TYPOGRAPHY["text-3sm"].semibold, color: c.gray.alternative },
    content: { color: c.gray.neutral },
    // 피그마 선 두께 1. 선이 자리를 차지하지 않아 덮개로 그린다 (docs/ai/plan/20.md Step 0-3)
    divider: { borderBottomWidth: 1, borderColor: c.line.normal },
    outline: { borderWidth: 1, borderRadius: RADIUS.md, borderColor: c.line.normal },
  }),
}));

// 피그마 Header 는 hug 라 높이는 위아래 패딩과 가장 높은 자식의 합이다. 누르는 줄이라 그 값을 minHeight 로 둔다
const SIZES = {
  // 56 = 위아래 16 + 화살표 24 (제목 줄 22 보다 크다)
  medium: StyleSheet.create({
    header: { minHeight: SPACING["48"] + SPACING["8"], paddingVertical: SPACING["16"] },
    title: TYPOGRAPHY["text-3sm"].semibold,
    body: { paddingBottom: SPACING["16"] },
    content: TYPOGRAPHY["text-3sm"].regular,
  }),
  // 66 = 위아래 20 + 제목 줄 26
  large: StyleSheet.create({
    header: { minHeight: SPACING["64"] + SPACING["2"], paddingVertical: SPACING["20"] },
    title: TYPOGRAPHY["text-1md"].semibold,
    body: { paddingBottom: SPACING["20"] },
    content: TYPOGRAPHY["text-1md"].regular,
  }),
};

// 앞뒤 아이콘 크기. 화살표는 두 크기 모두 Icon 기본값 24 다
const SIDE_ICON_SIZE = { medium: 20, large: 24 } as const;

// Android 는 aria-expanded 를 보고 펼치기, 접기 동작을 단다. 그 동작은 이 목록에 있어야 JS 로 온다 (docs/ai/plan/20.md Step 0-5)
const TOGGLE_ACTIONS = {
  expand: [{ name: "expand", label: "펼치기" }],
  collapse: [{ name: "collapse", label: "접기" }],
};

export function Accordion({
  title,
  children,
  variant = "inline",
  size = "medium",
  leading,
  trailing,
  divider = true,
  disabled = false,
  defaultOpen = false,
  testOnly_pressed,
}: AccordionProps) {
  const { chevron, chevronDisabled, tone } = useTones();
  const [isOpen, setIsOpen] = useState(defaultOpen);
  // 내용이 그려져 있는가. 접는 움직임이 끝나야 거짓이 된다
  const [isShown, setIsShown] = useState(defaultOpen);
  // 움직이는 동안만 높이를 묶는다. 처음부터 펼친 줄은 묶지 않아 첫 프레임부터 다 보인다
  const [isMoving, setIsMoving] = useState(false);
  const [height, setHeight] = useState(0);
  const [progress] = useState(() => new Animated.Value(defaultOpen ? 1 : 0));
  // 접힌 줄을 펼칠 때는 내용을 그려 높이를 잰 뒤에 움직인다
  const waitsForHeight = useRef(false);
  const reduceMotion = useReduceMotion();
  const sized = SIZES[size];
  const isCard = variant === "separated";

  const move = (open: boolean) =>
    Animated.spring(progress, {
      toValue: open ? 1 : 0,
      ...EXPAND_SPRING,
      useNativeDriver: false,
    }).start(({ finished }) => {
      // 도중에 반대로 누르면 멈춘 쪽은 finished 가 거짓이고 새 움직임이 이어 간다
      if (!finished) return;
      setIsMoving(false);
      if (!open) setIsShown(false);
    });

  const handleToggle = (open: boolean) => {
    setIsOpen(open);
    waitsForHeight.current = false;
    if (reduceMotion) {
      progress.setValue(open ? 1 : 0);
      setIsMoving(false);
      setIsShown(open);
      return;
    }
    setIsMoving(true);
    if (open && !isShown) {
      setIsShown(true);
      waitsForHeight.current = true;
      return;
    }
    move(open);
  };

  const handleLayout = (e: LayoutChangeEvent) => {
    setHeight(e.nativeEvent.layout.height);
    if (!waitsForHeight.current) return;
    waitsForHeight.current = false;
    move(true);
  };
  return (
    <View style={isCard && tone.card}>
      <Pressable
        accessibilityRole="button"
        // 비활성 줄에는 펼침 상태, 동작, 받는 쪽을 달지 않는다. 달면 Android 가 눌리지 않는 줄에 펼치기 동작을 낸다
        aria-expanded={disabled ? undefined : isOpen}
        accessibilityActions={disabled ? undefined : TOGGLE_ACTIONS[isOpen ? "collapse" : "expand"]}
        onAccessibilityAction={
          disabled ? undefined : (e) => handleToggle(e.nativeEvent.actionName === "expand")
        }
        disabled={disabled}
        testOnly_pressed={testOnly_pressed}
        onPress={() => handleToggle(!isOpen)}
        style={({ pressed }) => [styles.header, sized.header, pressed && tone.pressed]}
      >
        {leading && <Side {...leading} size={size} />}
        <Text style={[sized.title, tone.title, disabled && tone.titleDisabled]}>{title}</Text>
        {trailing && <Side {...trailing} size={size} />}
        <Icon
          name={isOpen ? "chevron-up" : "chevron-down"}
          color={disabled ? chevronDisabled : chevron}
        />
      </Pressable>
      {isShown && (
        <Animated.View style={isMoving && expandStyle(progress, height)}>
          <View
            style={[styles.body, sized.body, isMoving && expandContent]}
            onLayout={handleLayout}
          >
            {typeof children === "string" ? (
              <Text style={[sized.content, tone.content]}>{children}</Text>
            ) : (
              children
            )}
          </View>
        </Animated.View>
      )}
      {(isCard || divider) && <View style={[styles.line, isCard ? tone.outline : tone.divider]} />}
    </View>
  );
}

function Side({ number, icon, iconColor, size }: AccordionSide & { size: AccordionSize }) {
  const { tone } = useTones();
  return (
    <View style={styles.side}>
      {number !== undefined && <Text style={tone.number}>{number}</Text>}
      {icon && <Icon name={icon} size={SIDE_ICON_SIZE[size]} color={iconColor} />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING["12"],
    paddingLeft: SPACING["20"],
    paddingRight: SPACING["16"],
  },
  side: { flexDirection: "row", alignItems: "center", gap: SPACING["8"] },
  body: { gap: SPACING["8"], paddingLeft: SPACING["20"], paddingRight: SPACING["16"] },
  // 맨 위에 덮고 터치는 밑으로 흘린다
  line: { ...StyleSheet.absoluteFill, pointerEvents: "none" },
});
