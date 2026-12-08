// 루트 "lucide-react-native" 에서 가져오지 않는다. 아이콘 전부가 번들에 실린다 (.oxlintrc.json)
import Check from "lucide-react-native/icons/check";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import ChevronUp from "lucide-react-native/icons/chevron-up";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import CircleCheck from "lucide-react-native/icons/circle-check";
import CircleX from "lucide-react-native/icons/circle-x";
import Info from "lucide-react-native/icons/info";
import Lightbulb from "lucide-react-native/icons/lightbulb";
import Menu from "lucide-react-native/icons/menu";
import Minus from "lucide-react-native/icons/minus";
import PanelRight from "lucide-react-native/icons/panel-right";
import Search from "lucide-react-native/icons/search";
import TriangleAlert from "lucide-react-native/icons/triangle-alert";
import X from "lucide-react-native/icons/x";

import { themed } from "../../theme/themed";

// 지금 컴포넌트가 쓰는 것만 등록한다. 키는 피그마 Icon/<name> 의 <name> 이고 lucide 이름과 같다
export const ICONS = {
  check: Check,
  "chevron-down": ChevronDown,
  "chevron-right": ChevronRight,
  "chevron-up": ChevronUp,
  "circle-alert": CircleAlert,
  "circle-check": CircleCheck,
  "circle-x": CircleX,
  info: Info,
  lightbulb: Lightbulb,
  menu: Menu,
  minus: Minus,
  "panel-right": PanelRight,
  search: Search,
  "triangle-alert": TriangleAlert,
  x: X,
} as const;

export type IconName = keyof typeof ICONS;

// 피그마 Icon 페이지(62:2)의 Weight. lucide 기본값 2 를 두면 전부 Bold 가 된다
export const ICON_STROKE = { regular: 1.5, bold: 2 } as const;

// 피그마 Icon / Size (62:857) 와 Control/Checkbox Small 의 표시 12. 토큰에 아이콘 크기가 없어 여기 둔다
export const ICON_SIZE = [12, 14, 16, 20, 24, 28, 32, 40] as const;

interface IconProps {
  name: IconName;
  size?: (typeof ICON_SIZE)[number];
  color?: string;
  weight?: keyof typeof ICON_STROKE;
  // 선을 끊어 그릴 때만 준다 (Checkbox 의 체크가 그려지는 움직임). react-native-svg 가 Svg 에서 안의 선으로 물려준다
  strokeDasharray?: number[];
  strokeDashoffset?: number;
}

const useDefaultColor = themed((c) => c.gray.normal);

// 기본값은 피그마 Icon 의 기본 인스턴스와 같다. 24, gray/normal, Regular
export function Icon({
  name,
  size = 24,
  color,
  weight = "regular",
  strokeDasharray,
  strokeDashoffset,
}: IconProps) {
  const defaultColor = useDefaultColor();
  const Glyph = ICONS[name];
  return (
    <Glyph
      size={size}
      color={color ?? defaultColor}
      strokeWidth={ICON_STROKE[weight]}
      strokeDasharray={strokeDasharray}
      strokeDashoffset={strokeDashoffset}
    />
  );
}
