import { Redirect, Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GALLERY_PAGES } from "./index";

// 개발 전용. 출시 빌드에서 quizly://gallery 로 들어오면 홈으로 보낸다
export default function GalleryLayout() {
  const insets = useSafeAreaInsets();
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <Stack
      screenOptions={({ route }) => ({
        title: GALLERY_PAGES.find((page) => page.slug === route.name)?.title ?? "갤러리",
        // 가로에서 카메라 구멍과 둥근 모서리를 피한다. 페이지의 좌우 여백은 그 안쪽에 더해진다
        contentStyle: { paddingLeft: insets.left, paddingRight: insets.right },
      })}
    />
  );
}
