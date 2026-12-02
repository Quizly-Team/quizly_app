import { createContext, useContext } from "react";
import { useColorScheme } from "react-native";

import { COLOR_SCHEMES } from "../constants/theme";

export type ColorScheme = keyof typeof COLOR_SCHEMES;
type Colors = (typeof COLOR_SCHEMES)[ColorScheme];

// Storybook 이 다크 스냅샷을 찍으려고 시스템 값을 덮는다. 앱은 Provider 를 두지 않는다
export const ColorSchemeOverride = createContext<ColorScheme | null>(null);

// 모드마다 한 번씩 만들어 두고 렌더에서는 고르기만 한다. 반환값은 훅이라 use 로 시작하는 이름에 담는다
export function themed<T>(make: (colors: Colors) => T): () => T {
  const byScheme = { light: make(COLOR_SCHEMES.light), dark: make(COLOR_SCHEMES.dark) };
  return function useThemed() {
    const forced = useContext(ColorSchemeOverride);
    // null 은 네이티브 Appearance 가 없는 플랫폼뿐이다 (RN useColorScheme 주석)
    const system = useColorScheme();
    return byScheme[forced ?? system ?? "light"];
  };
}
