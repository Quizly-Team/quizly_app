// react-native 를 import 하지 않는다. vitest 가 이 파일을 본다

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface MenuPlacement {
  left: number;
  top: number;
  // 커지는 기준점. 앵커에 붙은 모서리다 (RN transformOrigin 값 그대로)
  origin: `${"top" | "bottom"} ${"left" | "right"}`;
}

interface PlaceMenuInput {
  // 누른 버튼. measureInWindow 값이다
  anchor: Rect;
  menu: { width: number; height: number };
  // 메뉴가 들어가도 되는 칸. 창에서 안전 영역과 여백을 뺀 값이다
  bounds: Rect;
  // 버튼과 메뉴 사이
  gap: number;
}

// 피그마 Menu 사용 "누른 버튼 바로 아래 4만큼 띄워 뜹니다. 화면 끝에 닿으면 위로 뜹니다."
// 가로는 Material DropdownMenu 처럼 버튼 왼쪽에 맞추고 넘치면 오른쪽에 맞춘다. 그래도 넘치면 칸 안으로 민다
export function placeMenu({ anchor, menu, bounds, gap }: PlaceMenuInput): MenuPlacement {
  const right = bounds.x + bounds.width;
  const bottom = bounds.y + bounds.height;

  const fitsRight = anchor.x + menu.width <= right;
  const startX = fitsRight ? anchor.x : anchor.x + anchor.width - menu.width;
  const left = Math.max(bounds.x, Math.min(startX, right - menu.width));

  const below = anchor.y + anchor.height + gap;
  const fitsBelow = below + menu.height <= bottom;
  const top = fitsBelow ? below : Math.max(bounds.y, anchor.y - gap - menu.height);

  return {
    left,
    top,
    origin: `${fitsBelow ? "top" : "bottom"} ${fitsRight ? "left" : "right"}`,
  };
}
