import { StyleSheet, Text } from "react-native";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { Divider } from "../../shared/ui/divider/Divider";

// Divider 는 누르는 것이 없어 페이지 state 가 없다. 선이 놓이는 자리를 보이려고 글자 사이에 둔다
export default function DividerGallery() {
  const styles = useStyles();
  return (
    <GalleryPage>
      <GallerySection title="horizontal" column>
        <Text style={styles.text}>위 줄</Text>
        <Divider />
        <Text style={styles.text}>아래 줄</Text>
      </GallerySection>
      <GallerySection title="vertical">
        <Text style={styles.text}>왼쪽</Text>
        <Divider type="vertical" />
        <Text style={styles.text}>오른쪽</Text>
      </GallerySection>
      <GallerySection title="section" column>
        <Text style={styles.text}>위 덩어리</Text>
        <Divider type="section" />
        <Text style={styles.text}>아래 덩어리</Text>
      </GallerySection>
    </GalleryPage>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    text: {
      ...TYPOGRAPHY["text-1rg"].regular,
      color: c.gray.normal,
      paddingVertical: SPACING["4"],
    },
  }),
);
