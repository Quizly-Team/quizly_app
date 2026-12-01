import type { Preview } from "@storybook/react-native-web-vite";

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

const preview: Preview = {
  loaders: [() => fontsLoaded],
};

export default preview;
