import { Redirect, Stack } from "expo-router";

import { GALLERY_PAGES } from "./index";

// 개발 전용. 출시 빌드에서 quizly://gallery 로 들어오면 홈으로 보낸다
export default function GalleryLayout() {
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <Stack
      screenOptions={({ route }) => ({
        title: GALLERY_PAGES.find((page) => page.slug === route.name)?.title ?? "갤러리",
      })}
    />
  );
}
