import type { NativeStackHeaderProps, NativeStackNavigationOptions } from "expo-router";
import { DynamicColorIOS, Platform, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLOR_SCHEMES, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import type { GlassItems } from "../glass/GlassGroup";
import { Header, type HeaderProps } from "./Header";
import { type HeaderItems, toBarItems } from "./headerItems";

// 피그마 쓰는 규칙: Safe Area 바로 아래에 두고, Safe Area 가 없는 화면 (휴대폰 가로) 은 12 띄운다
const NO_INSET_GAP = SPACING["12"];
const TITLE_FONT = TYPOGRAPHY["text-1md"].semibold;

// 화면 바탕이 background/alternative 인 화면 (온보딩 자료 고르기) 은 머리줄도 그 색이다. 아니면 흰 띠가 생긴다
type HeaderBackground = "normal" | "alternative";

type HeaderOptionsInput = HeaderProps & {
  left?: HeaderItems;
  right?: HeaderItems;
  background?: HeaderBackground;
};

type AndroidHeaderProps = Pick<NativeStackHeaderProps, "back" | "navigation" | "options"> & {
  header: HeaderOptionsInput;
};

// Android 머리줄. 뒤로 갈 곳이 있고 왼쪽 버튼을 따로 안 주면 피그마 Android 예시대로 arrow-left 를 놓는다
function AndroidHeader({ back, navigation, options, header }: AndroidHeaderProps) {
  const t = useStyles();
  const insets = useSafeAreaInsets();
  const top = Math.max(insets.top, NO_INSET_GAP);
  // 가로에서 카메라 구멍과 둥근 모서리를 피한다. Header 의 좌우 20 은 그 안쪽에 더해진다
  const { background = "normal", ...props } = header;
  const inset = [
    !header.transparent && t.inset[background],
    { paddingTop: top, paddingLeft: insets.left, paddingRight: insets.right },
  ];
  // 모달은 iOS 처럼 뒤로 버튼이 없다. 닫기는 화면이 준다 (예: 자료 뷰어의 X)
  const isModal = options.presentation === "modal" || options.presentation === "fullScreenModal";
  const backItems: GlassItems | undefined =
    back && !isModal
      ? [{ icon: "arrow-left", accessibilityLabel: "뒤로", onPress: () => navigation.goBack() }]
      : undefined;
  return (
    <View style={inset}>
      <Header
        {...props}
        transparent={header.transparent || background !== "normal"}
        left={header.left ?? backItems}
      />
    </View>
  );
}

// 화면이 쓰는 머리줄 옵션. 화면 파일에서 <Stack.Screen options={headerOptions({ title, left, right })} /> 로 쓴다.
// iOS 는 native Stack 이 그린다. 버튼도 시스템 바 버튼 (Lucide 그림) 이라 시스템이 유리 판과 뒤로 버튼, 스크롤 흐림을 그리고 iPhone Duo 에서 버튼을 옆 세로 바로 옮긴다.
// Android 는 피그마 모양을 Header 로 그린다 (피그마 Glass 와 Header 쓰는 규칙, docs/ai/plan/85.md, 96.md)
export function headerOptions(header: HeaderOptionsInput): NativeStackNavigationOptions {
  if (Platform.OS !== "ios") {
    return {
      headerShown: true,
      // 내용이 머리줄 밑에서 시작한다. 화면이 위 여백을 직접 둔다
      headerTransparent: header.transparent,
      header: ({ back, navigation, options }) => (
        <AndroidHeader back={back} navigation={navigation} options={options} header={header} />
      ),
    };
  }
  const { title, titleAlign = "center", left, right, background } = header;
  // 옵션은 훅 밖이라 themed 를 못 부른다. 같은 토큰 두 값을 UIKit 이 모드 (useColorScheme 이 읽는 trait) 에 맞춰 고른다. Android Glass 와 같은 gray/normal
  const barColor = DynamicColorIOS({
    light: COLOR_SCHEMES.light.gray.normal,
    dark: COLOR_SCHEMES.dark.gray.normal,
  });
  return {
    headerShown: true,
    headerTransparent: header.transparent,
    headerStyle:
      background === "alternative"
        ? {
            backgroundColor: DynamicColorIOS({
              light: COLOR_SCHEMES.light.background.alternative,
              dark: COLOR_SCHEMES.dark.background.alternative,
            }),
          }
        : undefined,
    title: title ?? "",
    // iOS 는 작은 제목을 늘 가운데에 둔다. 탭 첫 화면의 왼쪽 제목은 iOS 의 큰 제목이고, 스크롤하면 시스템이 가운데 작은 제목으로 접는다
    headerLargeTitle: titleAlign === "leading",
    headerTitleStyle: {
      fontFamily: TITLE_FONT.fontFamily,
      fontSize: TITLE_FONT.fontSize,
      fontWeight: TITLE_FONT.fontWeight,
    },
    headerLargeTitleStyle: { fontFamily: TITLE_FONT.fontFamily },
    headerShadowVisible: false,
    headerLargeTitleShadowVisible: false,
    // 피그마 Scroll Edge 는 soft 하나다
    scrollEdgeEffects: { top: "soft" },
    // 없으면 시스템 뒤로 버튼이 남는다. 키를 늘 두어 옵션을 바꿀 때 이전 버튼이 남지 않는다
    unstable_headerLeftItems: left ? () => toBarItems(left, barColor) : undefined,
    unstable_headerRightItems: right ? () => toBarItems(right, barColor) : undefined,
  };
}

// 상태 막대 자리도 바탕색으로 덮는다. 위로 올라간 내용이 비치지 않는다
const useStyles = themed((c) => ({
  inset: StyleSheet.create({
    normal: { backgroundColor: c.background.normal },
    alternative: { backgroundColor: c.background.alternative },
  }),
}));
