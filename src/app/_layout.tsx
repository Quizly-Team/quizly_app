import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { useNavigationTheme } from "../shared/theme/navigationTheme";

export default function RootLayout() {
  const theme = useNavigationTheme();
  return (
    // 시트의 끌기 (react-native-gesture-handler) 가 이 아래에서 돈다
    <GestureHandlerRootView>
      <ThemeProvider value={theme}>
        {/* auto 는 모드마다 상태 표시줄 글자색을 고른다. Android 는 RN edge-to-edge 가 이 색을 정하지 않는다 */}
        <StatusBar style="auto" />
        <Stack>
          {/* 탭 묶음은 머리줄 없이 둔다. 들어간 화면 (문제 풀이 등) 은 이 Stack 에 더해져 탭바를 덮는다 */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* 개발 전용 갤러리는 자기 Stack 이 머리줄을 그린다 */}
          <Stack.Screen name="gallery" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
