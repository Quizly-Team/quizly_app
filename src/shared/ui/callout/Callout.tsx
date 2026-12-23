import { useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { EXPAND_SPRING, expandContent, expandStyle } from "../../lib/expand";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { Button, IconButton } from "../button/Button";
import { Icon, type IconName } from "../icon/Icon";

export type CalloutColor = "neutral" | "primary" | "informative" | "cautionary" | "negative";

export interface CalloutProps {
  description: string;
  title?: string;
  color?: CalloutColor;
  // 주면 "자세히 보기" 링크가 붙는다. 피그마 Link 는 켜고 끄기만 있고 글자는 세트 속성이 아니다
  onLinkPress?: () => void;
  // 주면 닫기 버튼이 붙는다. 닫기를 누르면 상자가 접힌 뒤에 부른다. 상자를 치우는 것은 쓰는 쪽이다
  onClose?: () => void;
}

// 색마다 피그마 세트가 정한 아이콘
const ICON: Record<CalloutColor, IconName> = {
  neutral: "info",
  primary: "lightbulb",
  informative: "info",
  cautionary: "triangle-alert",
  negative: "circle-alert",
};

const tone = (surface: string, icon: string) => ({
  icon,
  ...StyleSheet.create({ surface: { backgroundColor: surface } }),
});

// 같은 hex 의 토큰이 여럿이면 다크 값까지 맞는 것 중 뜻이 맞는 이름을 골랐다 (docs/ai/plan/29.md Step 0-2)
const useTones = themed((c) => ({
  color: {
    neutral: tone(c.fill.alternative, c.gray.neutral),
    primary: tone(c.primary.subtle, c.primary.normal),
    informative: tone(c.status.informative.subtle, c.status.informative.normal),
    cautionary: tone(c.status.cautionary.subtle, c.status.cautionary.strong),
    negative: tone(c.status.negative.subtle, c.status.negative.normal),
  },
  ...StyleSheet.create({
    title: { ...TYPOGRAPHY["text-1rg"].semibold, color: c.gray.normal },
    description: { ...TYPOGRAPHY["text-2sm"].regular, color: c.gray.neutral },
  }),
}));

export function Callout({
  description,
  title,
  color = "neutral",
  onLinkPress,
  onClose,
}: CalloutProps) {
  const t = useTones();
  const { icon, surface } = t.color[color];
  const [isClosing, setIsClosing] = useState(false);
  const [height, setHeight] = useState(0);
  const [progress] = useState(() => new Animated.Value(1));
  const reduceMotion = useReduceMotion();

  // 상자가 흐려지며 접히고 아래 내용이 올라온다. 다 접힌 뒤에 알린다. 동작 줄이기면 바로 알린다
  const handleClose = (close: () => void) => {
    // 접는 중에 다시 눌러도 처음 누름대로 간다
    if (isClosing) return;
    if (reduceMotion) {
      close();
      return;
    }
    setIsClosing(true);
    Animated.spring(progress, { toValue: 0, ...EXPAND_SPRING, useNativeDriver: false }).start(
      ({ finished }) => {
        if (finished) close();
      },
    );
  };

  return (
    <Animated.View style={isClosing && expandStyle(progress, height)}>
      <View
        style={[styles.box, surface, isClosing && expandContent]}
        onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      >
        <View style={title ? styles.iconOnTitle : styles.iconOnDescription}>
          <Icon name={ICON[color]} size={20} color={icon} />
        </View>
        <View style={styles.texts}>
          {title && <Text style={t.title}>{title}</Text>}
          <Text style={t.description}>{description}</Text>
          {onLinkPress && (
            <Button
              variant="text"
              color="assistive"
              label="자세히 보기"
              iconRight="chevron-right"
              onPress={onLinkPress}
            />
          )}
        </View>
        {onClose && (
          <IconButton
            variant="ghost"
            size="medium"
            color="assistive"
            icon="x"
            accessibilityLabel="닫기"
            onPress={() => handleClose(onClose)}
          />
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // overflow 를 주지 않는다. 둥근 면은 borderRadius 가 그리고, 링크와 닫기의 번진 터치는 패딩 안에 든다 (docs/ai/plan/29.md Step 0-4)
  box: {
    flexDirection: "row",
    gap: SPACING["12"],
    paddingVertical: SPACING["16"],
    paddingLeft: SPACING["20"],
    paddingRight: SPACING["16"],
    borderRadius: RADIUS.md,
  },
  // 아이콘은 첫 줄의 세로 가운데에 놓인다 (피그마). 아이콘 칸 높이가 첫 줄의 줄 높이다
  iconOnTitle: { height: TYPOGRAPHY["text-1rg"].semibold.lineHeight, justifyContent: "center" },
  iconOnDescription: {
    height: TYPOGRAPHY["text-2sm"].regular.lineHeight,
    justifyContent: "center",
  },
  // stretch 면 링크가 줄 끝까지 늘어나 빈 자리까지 눌린다. 글은 이 폭에서 줄바꿈된다
  texts: { flex: 1, gap: SPACING["4"], alignItems: "flex-start" },
});
