import { Link } from "expo-router";
import { StyleSheet, View } from "react-native";

import { GalleryPage } from "../../features/gallery/GallerySection";
import { SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";

// 페이지 하나에 한 줄, 알파벳 순. slug 는 이 폴더의 파일 이름이고 title 은 목록과 머리줄에 쓴다
export const GALLERY_PAGES = [
  { slug: "accordion", title: "Accordion" },
  { slug: "badge", title: "Badge" },
  { slug: "bottom-sheet", title: "Bottom Sheet" },
  { slug: "button", title: "Button" },
  { slug: "callout", title: "Callout" },
  { slug: "cell", title: "Cell" },
  { slug: "check-mark", title: "Check Mark" },
  { slug: "checkbox", title: "Checkbox" },
  { slug: "chip", title: "Chip" },
  { slug: "divider", title: "Divider" },
  { slug: "feedback", title: "Feedback" },
  { slug: "glass", title: "Glass" },
  { slug: "header", title: "Header" },
  { slug: "icon", title: "Icon" },
  { slug: "input", title: "Input" },
  { slug: "layout", title: "Layout" },
  { slug: "menu", title: "Menu" },
  { slug: "quiz", title: "Quiz" },
  { slug: "quiz-sheet", title: "Quiz Sheet" },
  { slug: "radio", title: "Radio" },
  { slug: "section", title: "Section" },
  { slug: "segmented", title: "Segmented" },
  { slug: "spinner", title: "Spinner" },
  { slug: "switch", title: "Switch" },
  { slug: "tab", title: "Tab" },
  { slug: "tooltip", title: "Tooltip" },
] as const;

export default function GalleryIndex() {
  const styles = useStyles();
  return (
    <GalleryPage>
      <View>
        {GALLERY_PAGES.map(({ slug, title }) => (
          <Link key={slug} href={`/gallery/${slug}`} style={styles.link}>
            {title}
          </Link>
        ))}
      </View>
    </GalleryPage>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    // 줄 높이 26 과 위아래 12 로 누르는 높이가 터치 최소값 (iOS 44, Android 48) 을 넘는다
    link: {
      ...TYPOGRAPHY["text-1md"].semibold,
      color: c.gray.normal,
      paddingVertical: SPACING["12"],
    },
  }),
);
