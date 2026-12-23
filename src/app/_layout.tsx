import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      {/* 탭 묶음은 머리줄 없이 둔다. 들어간 화면 (문제 풀이 등) 은 이 Stack 에 더해져 탭바를 덮는다 */}
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      {/* 개발 전용 갤러리는 자기 Stack 이 머리줄을 그린다 */}
      <Stack.Screen name="gallery" options={{ headerShown: false }} />
    </Stack>
  );
}
