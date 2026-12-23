import type { NativeStackHeaderItemButton } from "expo-router";
import type { ColorValue } from "react-native";

import { TYPOGRAPHY } from "../../constants/theme";
import type { GlassItemProps, GlassItems } from "../glass/GlassGroup";
import type { IconName } from "../icon/Icon";

type SFSymbol = Extract<
  NonNullable<NativeStackHeaderItemButton["icon"]>,
  { type: "sfSymbol" }
>["name"];

// 헤더 아이콘의 Lucide 이름과 iOS SF Symbol 짝. 판과 디자이너 확인은 docs/ai/plan/96.md
const SF_SYMBOLS = {
  search: "magnifyingglass",
  menu: "line.3.horizontal",
  "panel-right": "sidebar.right",
  x: "xmark",
  "chevron-left": "chevron.left",
} as const satisfies Partial<Record<IconName, SFSymbol>>;

// headerOptions 가 받는 버튼 묶음. 표에 짝이 없는 아이콘은 iOS 에 그릴 기호가 없어 타입으로 막는다
export type HeaderItems = GlassItems<GlassItemProps & { icon?: keyof typeof SF_SYMBOLS }>;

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
          icon: { type: "sfSymbol", name: SF_SYMBOLS[item.icon] },
          tintColor: color,
          onPress: item.onPress,
          selected: item.selected,
        },
  );
}
