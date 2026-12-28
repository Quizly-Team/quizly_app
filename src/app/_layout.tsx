import { SplashScreen, Stack, ThemeProvider, usePathname, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { readFinished } from "../pages/onboarding/model/trialStorage";
import { useNavigationTheme } from "../shared/theme/navigationTheme";

// 체험을 끝냈는지 읽을 때까지 스플래시가 홈을 가린다
SplashScreen.preventAutoHideAsync();

// 체험을 안 끝냈으면 홈 대신 체험으로 보낸다. 시작 때 한 번만 본다. 체험 마지막 화면에서 끝냄을 저장해도 그 화면에 남는다.
// 홈으로 열 때만 보낸다. quizly://gallery 같은 링크로 연 개발 화면은 그대로 둔다
function useOnboardingGate() {
  const router = useRouter();
  const pathname = usePathname();
  const [startPath] = useState(pathname);
  const [error, setError] = useState<unknown>(null);
  if (error !== null) throw error;
  useEffect(() => {
    readFinished()
      .then((finished) => {
        if (!finished && startPath === "/") router.replace("/onboarding");
      })
      .catch(setError)
      .finally(() => SplashScreen.hide());
  }, [router, startPath]);
}

export default function RootLayout() {
  const theme = useNavigationTheme();
  useOnboardingGate();
  return (
    // 시트의 끌기 (react-native-gesture-handler) 가 이 아래에서 돈다
    <GestureHandlerRootView>
      <ThemeProvider value={theme}>
        {/* auto 는 모드마다 상태 표시줄 글자색을 고른다. Android 는 RN edge-to-edge 가 이 색을 정하지 않는다 */}
        <StatusBar style="auto" />
        <Stack>
          {/* 탭 묶음은 머리줄 없이 둔다. 들어간 화면 (문제 풀이 등) 은 이 Stack 에 더해져 탭바를 덮는다 */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          {/* 가입 전 체험. 자기 Stack 이 머리줄을 그린다 */}
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          {/* 개발 전용 갤러리는 자기 Stack 이 머리줄을 그린다 */}
          <Stack.Screen name="gallery" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
