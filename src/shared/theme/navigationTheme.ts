import { DarkTheme, DefaultTheme, type Theme } from "expo-router";

import { COLOR_SCHEMES } from "../constants/theme";
import { themed } from "./themed";

// 내비게이션 테마. dark 는 iOS 머리줄의 userInterfaceStyle 이 되어 제목과 바 버튼 (DynamicColorIOS) 색을 고른다.
// primary (iOS 뒤로 버튼 tint) 와 notification 은 시스템 기본 그대로 둔다
export const useNavigationTheme = themed((c): Theme => {
  const base = c === COLOR_SCHEMES.dark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      background: c.background.normal,
      // Android Header 바탕과 같은 값. iOS Liquid Glass 머리줄은 시스템 바를 쓴다
      card: c.background.normal,
      text: c.gray.normal,
      border: c.line.normal,
    },
  };
});
