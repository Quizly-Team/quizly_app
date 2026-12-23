import { useEffect, useState } from "react";
import type { Animated } from "react-native";

// 루트 "lucide-react-native" 에서 가져오지 않는다. 아이콘 전부가 번들에 실린다 (.oxlintrc.json)
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import Check from "lucide-react-native/icons/check";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import ChevronUp from "lucide-react-native/icons/chevron-up";
import Circle from "lucide-react-native/icons/circle";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import CircleCheck from "lucide-react-native/icons/circle-check";
import CircleX from "lucide-react-native/icons/circle-x";
import Copy from "lucide-react-native/icons/copy";
import Info from "lucide-react-native/icons/info";
import Lightbulb from "lucide-react-native/icons/lightbulb";
import Menu from "lucide-react-native/icons/menu";
import Minus from "lucide-react-native/icons/minus";
import PanelRight from "lucide-react-native/icons/panel-right";
import Pencil from "lucide-react-native/icons/pencil";
import Search from "lucide-react-native/icons/search";
// 피그마 Icon/trash-2 는 lucide 1.x 에서 trash 로 이름이 바뀌었다 (선 두 줄 있는 휴지통)
import Trash2 from "lucide-react-native/icons/trash";
import TriangleAlert from "lucide-react-native/icons/triangle-alert";
import X from "lucide-react-native/icons/x";

import { themed } from "../../theme/themed";

// 지금 컴포넌트가 쓰는 것만 등록한다. 키는 피그마 Icon/<name> 의 <name> 이고 lucide 이름과 같다
export const ICONS = {
  "arrow-left": ArrowLeft,
  check: Check,
  "chevron-down": ChevronDown,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  "chevron-up": ChevronUp,
  circle: Circle,
  "circle-alert": CircleAlert,
  "circle-check": CircleCheck,
  "circle-x": CircleX,
  copy: Copy,
  info: Info,
  lightbulb: Lightbulb,
  menu: Menu,
  minus: Minus,
  "panel-right": PanelRight,
  pencil: Pencil,
  search: Search,
  "trash-2": Trash2,
  "triangle-alert": TriangleAlert,
  x: X,
} as const;

export type IconName = keyof typeof ICONS;

// 피그마 Icon 페이지(62:2)의 Weight. lucide 기본값 2 를 두면 전부 Bold 가 된다
export const ICON_STROKE = { regular: 1.5, bold: 2 } as const;

// 피그마 Icon / Size (62:857) 와 Control/Checkbox Small 의 표시 12, Quiz/OX Option 의 기호 48, 64. 토큰에 아이콘 크기가 없어 여기 둔다
export const ICON_SIZE = [12, 14, 16, 20, 24, 28, 32, 40, 48, 64] as const;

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

// lucide check "M20 6 9 17l-5-5" 의 길이 (11√2 + 5√2)
const CHECK_LENGTH = 16 * Math.SQRT2;
const CHECK_DASH = [CHECK_LENGTH, CHECK_LENGTH];

// 체크는 MaterialCheckBox 의 trimPathEnd 처럼 그려진다. 선 속성은 Animated 가 lucide 안의 선까지 넣지 못해 값을 따라 다시 그린다 (docs/ai/plan/36.md Step 0-2)
export function DrawnCheck({
  grow,
  size,
  color,
  isShown,
}: {
  grow: Animated.Value;
  size: (typeof ICON_SIZE)[number];
  color: string;
  isShown: boolean;
}) {
  // 처음은 다 그린 체크다. 꺼진 칸이면 면이 투명해 보이지 않는다
  const [drawn, setDrawn] = useState(1);
  // grow 가 다른 값으로 바뀌면 (동작 줄이기, docs/ai/plan/46.md Step 8) 처음처럼 다 그린 체크다. listener 를 기다리면 칸보다 한 커밋 늦다
  const [lastGrow, setLastGrow] = useState(grow);
  if (lastGrow !== grow) {
    setLastGrow(grow);
    setDrawn(1);
  }
  useEffect(() => {
    const id = grow.addListener(({ value }) => setDrawn(value));
    return () => grow.removeListener(id);
  }, [grow]);
  if (!isShown) return null;
  const isDrawing = drawn < 1;
  return (
    <Icon
      name="check"
      size={size}
      weight="bold"
      color={color}
      strokeDasharray={isDrawing ? CHECK_DASH : undefined}
      strokeDashoffset={isDrawing ? CHECK_LENGTH * (1 + drawn) : undefined}
    />
  );
}
