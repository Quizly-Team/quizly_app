import type { Preview } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { COLOR_SCHEMES } from "../src/shared/constants/theme";
import { ColorSchemeOverride, type ColorScheme } from "../src/shared/theme/themed";

// 웹에는 expo-font config plugin 이 없다. app.json 의 expo-font 정의와 같은 4개를 여기서 싣는다
const PRETENDARD = [
  ["400", new URL("../assets/fonts/Pretendard-Regular.otf", import.meta.url)],
  ["500", new URL("../assets/fonts/Pretendard-Medium.otf", import.meta.url)],
  ["600", new URL("../assets/fonts/Pretendard-SemiBold.otf", import.meta.url)],
  ["700", new URL("../assets/fonts/Pretendard-Bold.otf", import.meta.url)],
] as const;

// 하나라도 못 받으면 reject 한다. loader 가 그걸 던져 story 가 에러로 끝나고, 폴백 글꼴로 baseline 을 찍지 않는다
const fontsLoaded = Promise.all(
  PRETENDARD.map(([weight, url]) =>
    new FontFace("Pretendard", `url(${url.href})`, { weight }).load(),
  ),
).then((faces) => {
  for (const face of faces) document.fonts.add(face);
});

const CANVAS = StyleSheet.create({
  light: { backgroundColor: COLOR_SCHEMES.light.background.normal },
  dark: { backgroundColor: COLOR_SCHEMES.dark.background.normal },
});

const isColorScheme = (v: unknown): v is ColorScheme =>
  typeof v === "string" && Object.hasOwn(COLOR_SCHEMES, v);

const preview: Preview = {
  loaders: [() => fontsLoaded],
  // 웹의 useColorScheme 은 prefers-color-scheme 만 읽고 Chromatic 은 그것을 흉내 내지 않는다. 그래서 전역 값으로 덮는다
  globalTypes: {
    scheme: {
      description: "시스템 색 모드",
      toolbar: { title: "Scheme", items: ["light", "dark"] },
    },
  },
  initialGlobals: { scheme: "light" },
  parameters: {
    // padded 의 바깥 여백은 캔버스 밖이라 다크 스냅샷이 흰 테두리를 두른다
    layout: "fullscreen",
    chromatic: { modes: { light: { scheme: "light" }, dark: { scheme: "dark" } } },
  },
  decorators: [
    (Story, { globals }) => {
      // 오타 난 mode 가 조용히 라이트로 찍히지 않게 멈춘다
      if (!isColorScheme(globals.scheme))
        throw new Error(`모르는 scheme: ${String(globals.scheme)}`);
      return (
        <ColorSchemeOverride value={globals.scheme}>
          <View style={CANVAS[globals.scheme]}>
            <Story />
          </View>
        </ColorSchemeOverride>
      );
    },
  ],
};

export default preview;
