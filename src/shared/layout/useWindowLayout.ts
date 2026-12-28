import { useWindowDimensions } from "react-native";

import { resolveWindowLayout, type WindowLayout } from "./windowLayout";

// react-native 를 import 하는 쪽은 이 파일 하나다. windowLayout.ts 를 순수하게 두어 vitest 가 경계값을 본다
export function useWindowLayout(): WindowLayout {
  const { width, height } = useWindowDimensions();
  return resolveWindowLayout(width, height);
}
