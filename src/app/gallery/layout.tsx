import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { BottomBar } from "../../shared/ui/layout/BottomBar";
import { Panel } from "../../shared/ui/layout/Panel";

// 긴 해설이 패널 안에서 스크롤되는지 보려고 피그마 640 보다 낮게 잡았다 (80 * 4)
const TWO_COLUMN_HEIGHT = SPACING["80"] * 4;

const EXPLANATION = Array.from(
  { length: 6 },
  (_, i) => `${i + 1}. 해설 문단입니다. 채점 후에는 여기에 정답의 근거와 오답의 이유가 나옵니다.`,
).join("\n\n");

export default function LayoutGallery() {
  const styles = useStyles();
  const [isGraded, setIsGraded] = useState(false);
  const [saveCount, setSaveCount] = useState(0);
  const content = (
    <Text style={styles.body}>
      {isGraded ? EXPLANATION : "문제를 풀고 채점하면 여기에 해설이 나와요."}
    </Text>
  );
  return (
    <View style={styles.screen}>
      <GalleryPage>
        <GallerySection title="Panel 가로" column>
          <View style={styles.twoColumn}>
            <Text style={[styles.body, styles.main]}>왼쪽 내용 (문제)</Text>
            <Panel
              orientation="landscape"
              action={{
                label: isGraded ? "다시 풀기" : "채점하기",
                onPress: () => setIsGraded(!isGraded),
              }}
            >
              {content}
            </Panel>
          </View>
        </GallerySection>
        <GallerySection title="Panel 세로" column>
          <Panel orientation="portrait">{content}</Panel>
        </GallerySection>
        <GallerySection title="Bottom Bar" column>
          <Text style={styles.body}>아래 저장을 {saveCount}번 눌렀어요.</Text>
        </GallerySection>
      </GalleryPage>
      <BottomBar label="저장" onPress={() => setSaveCount(saveCount + 1)} />
    </View>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background.normal },
    // 피그마 형태 가로: 왼쪽 내용과 32 띄운다
    twoColumn: { flexDirection: "row", gap: SPACING["32"], height: TWO_COLUMN_HEIGHT },
    main: { flex: 1 },
    body: { ...TYPOGRAPHY["text-2sm"].regular, color: c.gray.normal },
  }),
);
