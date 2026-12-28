import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../../shared/constants/theme";
import { themed } from "../../../shared/theme/themed";
// shortcut: 피그마에서 내려받은 PNG, 디자인 시스템 아이콘 Icon/Color/pdf 가 생기면 그것으로 바꾼다
import pdfIcon from "./icons/pdf.png";

export interface MaterialCardProps {
  title: string;
  description: string;
  // 카드 → 그 자료의 첫 문제
  onPress: () => void;
  // 왼쪽 미리보기 → 자료 뷰어
  onPreview: () => void;
}

// 피그마 Icon/Color/pdf 40 x 45
const PDF_RATIO = 40 / 45;
// 미리보기 띠 높이 22
const STRIP_HEIGHT = SPACING["20"] + SPACING["2"];

const useStyles = themed((c) =>
  StyleSheet.create({
    card: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING["16"],
      padding: SPACING["16"],
      borderRadius: RADIUS.lg,
      backgroundColor: c.background.elevated,
    },
    thumb: {
      width: SPACING["64"],
      height: SPACING["64"],
      borderRadius: RADIUS.sm,
      overflow: "hidden",
      alignItems: "center",
      // 피그마는 위 9. 간격 토큰이 짝수라 8
      paddingTop: SPACING["8"],
      backgroundColor: c.fill.alternative,
    },
    strip: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: STRIP_HEIGHT,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: c.dimmer.normal,
    },
    stripLabel: { ...TYPOGRAPHY["text-2xs"].semibold, color: c.static.white },
    text: { flex: 1, gap: SPACING["4"], pointerEvents: "none" },
    title: { ...TYPOGRAPHY["text-1md"].semibold, color: c.gray.normal },
    description: { ...TYPOGRAPHY["text-2sm"].regular, color: c.gray.alternative },
  }),
);

// 피그마 F-1 의 자료 카드. 카드 전체와 왼쪽 미리보기가 따로 눌린다. 둘을 겹치지 않고 나란히 두어 스크린 리더가 둘 다 읽는다
export function MaterialCard({ title, description, onPress, onPreview }: MaterialCardProps) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${description}`}
        onPress={onPress}
        style={StyleSheet.absoluteFill}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title} 미리보기`}
        onPress={onPreview}
        style={styles.thumb}
      >
        <Image source={pdfIcon} style={pdf.icon} />
        <View style={styles.strip}>
          <Text style={styles.stripLabel}>미리보기</Text>
        </View>
      </Pressable>
      {/* 글은 뒤의 카드 버튼이 받는다. 버튼 이름에 이미 들어 있어 두 번 읽지 않는다 */}
      <View aria-hidden style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </View>
  );
}

const pdf = StyleSheet.create({ icon: { width: SPACING["40"], aspectRatio: PDF_RATIO } });
