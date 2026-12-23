import type { NativeStackHeaderItemButton } from "expo-router";
import type { ColorValue } from "react-native";

import { TYPOGRAPHY } from "../../constants/theme";
import type { GlassItemProps, GlassItems } from "../glass/GlassGroup";
import type { IconName } from "../icon/Icon";
import chevronLeft from "./icons/chevron-left.png";
import menu from "./icons/menu.png";
import panelRight from "./icons/panel-right.png";
import search from "./icons/search.png";
import x from "./icons/x.png";

// iOS 바 버튼에 그릴 Lucide 그림. 바 버튼은 React 뷰를 못 받아 scripts/build-header-icons.mjs 로 구운 PNG 다 (docs/ai/plan/120.md)
const HEADER_ICONS = {
  search,
  menu,
  "panel-right": panelRight,
  x,
  "chevron-left": chevronLeft,
} as const satisfies Partial<Record<IconName, number>>;

// headerOptions 가 받는 버튼 묶음. 구운 그림이 없는 아이콘은 iOS 에 그릴 것이 없어 타입으로 막는다
export type HeaderItems = GlassItems<GlassItemProps & { icon?: keyof typeof HEADER_ICONS }>;

// 피그마 Glass/Item Text 글자. Android GlassGroup 의 글자와 같은 토큰이다. 바 버튼은 letterSpacing 을 받지 않는다
const LABEL_FONT = TYPOGRAPHY["text-1rg"].semibold;

// iOS 시스템 바 버튼. 시스템이 그려서 iPhone Duo 에서 옆 세로 바로 옮긴다. color 는 글자와 기호 색이다
export function toBarItems(items: HeaderItems, color: ColorValue): NativeStackHeaderItemButton[] {
  return items.map((item) =>
    item.icon === undefined
      ? {
          type: "button",
          label: item.label,
          labelStyle: {
            fontFamily: LABEL_FONT.fontFamily,
            fontSize: LABEL_FONT.fontSize,
            fontWeight: LABEL_FONT.fontWeight,
            color,
          },
          onPress: item.onPress,
          selected: item.selected,
        }
      : {
          type: "button",
          // 아이콘이 있으면 바에는 기호만 보인다. 글자는 넘침 메뉴와 큰 글자 보기에 쓰인다
          label: item.accessibilityLabel,
          accessibilityLabel: item.accessibilityLabel,
          // tinted 기본값이라 template 그림이 되어 tintColor 로 칠해진다
          icon: { type: "image", source: HEADER_ICONS[item.icon] },
          tintColor: color,
          onPress: item.onPress,
          selected: item.selected,
        },
  );
}
