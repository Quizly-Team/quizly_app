import type { Decorator } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

// 화면 story 셋이 같이 쓰는 틀. Storybook 에는 expo-router 가 없어 머리줄 (뒤로, 건너뛰기, X) 은 그리지 않고 Safe Area 는 0 이다

const NO_INSETS = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

// 피그마 휴대폰 세로 프레임 높이. 시트와 아래 버튼이 화면 바닥에 붙는 것을 본다
export const SCREEN_HEIGHT = 812;

const styles = StyleSheet.create({ screen: { height: SCREEN_HEIGHT } });

export const screenFrame: Decorator = (Story) => (
  <SafeAreaProvider initialMetrics={NO_INSETS}>
    <View style={styles.screen}>
      <Story />
    </View>
  </SafeAreaProvider>
);

// useWindowLayout 으로 배치가 바뀌어 피그마 세로 프레임 두 폭으로 찍는다 (BottomBar story 와 같다). 기본 폭 1200 의 두 mode 는 끈다
const TABLET_WIDTH = 820;
const PHONE_WIDTH = 375;

export const SCREEN_MODES = {
  light: { disable: true },
  dark: { disable: true },
  "tablet light": { viewport: TABLET_WIDTH, scheme: "light" },
  "tablet dark": { viewport: TABLET_WIDTH, scheme: "dark" },
  "phone light": { viewport: PHONE_WIDTH, scheme: "light" },
  "phone dark": { viewport: PHONE_WIDTH, scheme: "dark" },
};
