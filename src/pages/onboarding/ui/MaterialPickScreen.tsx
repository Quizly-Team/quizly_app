import { ScrollView, StyleSheet, Text, View } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../../shared/constants/theme";
import { themed } from "../../../shared/theme/themed";
import { MATERIAL_IDS, MATERIALS, type MaterialId } from "../model/content";
import { MaterialCard } from "./MaterialCard";
import { useBodyFrame } from "./useBodyFrame";

export interface MaterialPickScreenProps {
  onPick: (material: MaterialId) => void;
  onPreview: (material: MaterialId) => void;
}

const useStyles = themed((c) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background.alternative },
    heading: { gap: SPACING["8"] },
    title: { ...TYPOGRAPHY["text-2lg"].bold, color: c.gray.normal },
    subtitle: { ...TYPOGRAPHY["text-1rg"].regular, color: c.gray.alternative },
    cards: { gap: SPACING["12"] },
  }),
);

// 피그마 F-1 자료 고르기
export function MaterialPickScreen({ onPick, onPreview }: MaterialPickScreenProps) {
  const styles = useStyles();
  const frame = useBodyFrame();
  // 좁은 화면에서만 제목을 두 줄로 끊는다 (피그마 휴대폰 세로와 가로)
  const title = `어떤 자료로${frame.layout.breakpoint === "phone" ? "\n" : " "}문제를 풀어 볼까요?`;
  return (
    <ScrollView
      // iOS 유리 머리줄 밑에서 시작하는 내용을 머리줄 높이만큼 내린다 (갤러리 화면과 같다)
      contentInsetAdjustmentBehavior="automatic"
      style={styles.screen}
      contentContainerStyle={frame.styles.body}
    >
      <View style={frame.styles.column}>
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <Text style={styles.subtitle}>예시 자료를 고르면 바로 문제가 나와요</Text>
        </View>
        <View style={styles.cards}>
          {MATERIAL_IDS.map((id) => (
            <MaterialCard
              key={id}
              title={MATERIALS[id].title}
              description={MATERIALS[id].description}
              onPress={() => onPick(id)}
              onPreview={() => onPreview(id)}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
