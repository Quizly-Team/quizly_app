import { Pressable, StyleSheet, Text, View } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../../shared/constants/theme";
import { themed } from "../../../shared/theme/themed";
import { Icon } from "../../../shared/ui/icon/Icon";
import type { Evidence } from "../model/content";

export interface EvidenceCardProps {
  // 자료 이름 (예: 광합성 예시 PDF)
  source: string;
  evidence: Evidence;
  // 그 자료의 그 쪽을 연다
  onPress: () => void;
}

const useStyles = themed((c) => ({
  chevron: c.gray.normal,
  ...StyleSheet.create({
    card: {
      gap: SPACING["8"],
      padding: SPACING["16"],
      borderRadius: RADIUS.lg,
      backgroundColor: c.fill.assistive,
    },
    head: { flexDirection: "row", alignItems: "center", gap: SPACING["8"] },
    source: { ...TYPOGRAPHY["text-2xs"].semibold, flex: 1, color: c.gray.alternative },
    sentence: { ...TYPOGRAPHY["text-1rg"].regular, color: c.gray.normal },
    highlight: { backgroundColor: c.highlight.yellow },
  }),
}));

// 피그마 Local/Evidence Card. 이 파일에만 있는 부품이라 shared 가 아니라 여기 둔다.
// 피그마의 오른쪽 chevron 은 Ghost 버튼이지만 카드 전체를 누르게 했다. 카드 안에 버튼을 겹치면 누르는 자리가 둘로 갈린다
export function EvidenceCard({ source, evidence, onPress }: EvidenceCardProps) {
  const styles = useStyles();
  // 피그마 글 그대로 (가운뎃점 포함)
  const label = `자료 속 근거 · ${source} ${evidence.page}쪽`;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityHint="자료에서 이 쪽을 엽니다"
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.head}>
        <Text style={styles.source}>{label}</Text>
        <Icon name="chevron-right" size={16} color={styles.chevron} />
      </View>
      <Text style={styles.sentence}>
        {evidence.before}
        <Text style={styles.highlight}>{evidence.highlight}</Text>
        {evidence.after}
      </Text>
    </Pressable>
  );
}
