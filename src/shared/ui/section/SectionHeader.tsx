import { StyleSheet, Text, View } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Button } from "../button/Button";

export type SectionHeaderSize = "large" | "medium" | "label";

export interface SectionHeaderProps {
  title: string;
  size?: SectionHeaderSize;
  // 피그마 Trailing Text. 제목 오른쪽의 개수나 기준
  trailingText?: string;
  // 피그마 Description
  description?: string;
  // 피그마 More. 주면 "전체보기" 버튼이 붙는다. 글자는 세트 속성이 아니다
  onMorePress?: () => void;
}

// 같은 hex 의 토큰이 여럿이면 다크 값까지 보고 골랐다 (docs/ai/plan/60.md Step 0-2)
const useTones = themed((c) =>
  StyleSheet.create({
    title: { color: c.gray.normal },
    sub: { color: c.gray.alternative },
  }),
);

// 피그마 Large 143:863, Medium 143:878, Label 143:893. more 는 전체보기 Button/Text 의 크기다
const SIZES = {
  large: {
    more: "medium",
    ...StyleSheet.create({
      box: { paddingBottom: SPACING["12"] },
      title: TYPOGRAPHY["text-1lg"].bold,
      trailing: TYPOGRAPHY["text-1rg"].regular,
      description: TYPOGRAPHY["text-1rg"].regular,
    }),
  },
  medium: {
    more: "medium",
    ...StyleSheet.create({
      box: { paddingBottom: SPACING["8"] },
      title: TYPOGRAPHY["text-1md"].semibold,
      trailing: TYPOGRAPHY["text-1rg"].regular,
      description: TYPOGRAPHY["text-2sm"].regular,
    }),
  },
  label: {
    more: "small",
    ...StyleSheet.create({
      box: { paddingBottom: SPACING["8"] },
      title: TYPOGRAPHY["text-2sm"].medium,
      trailing: TYPOGRAPHY["text-2sm"].regular,
      description: TYPOGRAPHY["text-2xs"].regular,
    }),
  },
} as const;

export function SectionHeader({
  title,
  size = "large",
  trailingText,
  description,
  onMorePress,
}: SectionHeaderProps) {
  const t = useTones();
  const sized = SIZES[size];
  return (
    // 상자를 펴지 않아야 줄의 zIndex 가 이 상자 안의 차례만 바꾼다 (docs/ai/plan/60.md Step 0-4)
    <View collapsable={false} style={[styles.box, sized.box]}>
      <View style={styles.row}>
        {/* Label 의 제목만 옅다 (피그마) */}
        <Text
          accessibilityRole="header"
          style={[styles.title, sized.title, size === "label" ? t.sub : t.title]}
        >
          {title}
        </Text>
        {trailingText !== undefined && <Text style={[sized.trailing, t.sub]}>{trailingText}</Text>}
        {onMorePress && (
          <Button
            variant="text"
            color="assistive"
            size={sized.more}
            label="전체보기"
            iconRight="chevron-right"
            onPress={onMorePress}
          />
        )}
      </View>
      {description !== undefined && <Text style={[sized.description, t.sub]}>{description}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  // 폭은 놓이는 자리를 채운다. 피그마 세트의 640 은 그림의 폭이다
  box: { gap: SPACING["4"] },
  // 뒤 형제인 설명보다 먼저 터치를 찾는다. Label 의 전체보기 아래 번짐이 설명에 가려지지 않는다 (docs/ai/plan/60.md Step 0-4)
  row: { flexDirection: "row", alignItems: "center", gap: SPACING["12"], zIndex: 1 },
  title: { flex: 1 },
});
