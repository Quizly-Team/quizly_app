// 누른 대상 옆에 뜨는 Menu 와 Tooltip 의 자리 계산. react-native 를 import 하지 않는다. vitest 가 이 파일을 본다
import { SPACING } from "../constants/theme";

// 대상. measureInWindow 값이다
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

// 뜨는 상자가 들어가도 되는 창 안쪽 경계. 창에서 안전 영역과 여백을 뺀 창 좌표다
export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// 대상 기준 어느 쪽에 뜨는지
export type Side = "top" | "bottom" | "left" | "right";

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

// 길이 length 인 상자를 [low, high] 안으로 민다. 경계보다 길면 시작 끝을 맞춘다
const fitInto = (start: number, length: number, low: number, high: number) =>
  clamp(start, low, Math.max(low, high - length));

const isVertical = (side: Side) => side === "top" || side === "bottom";

// 대상 쪽 축에서 상자가 시작하는 자리
function sideStart(side: Side, anchor: Rect, size: Size, gap: number): number {
  switch (side) {
    case "top":
      return anchor.y - gap - size.height;
    case "bottom":
      return anchor.y + anchor.height + gap;
    case "left":
      return anchor.x - gap - size.width;
    case "right":
      return anchor.x + anchor.width + gap;
  }
}

function fits(side: Side, anchor: Rect, size: Size, bounds: Bounds, gap: number): boolean {
  const start = sideStart(side, anchor, size, gap);
  switch (side) {
    case "top":
      return start >= bounds.top;
    case "bottom":
      return start + size.height <= bounds.bottom;
    case "left":
      return start >= bounds.left;
    case "right":
      return start + size.width <= bounds.right;
  }
}

export interface MenuPlacement {
  left: number;
  top: number;
  // 커지는 기준점. 앵커에 붙은 모서리다 (RN transformOrigin 값 그대로)
  origin: `${"top" | "bottom"} ${"left" | "right"}`;
}

interface PlaceMenuInput {
  anchor: Rect;
  menu: Size;
  bounds: Bounds;
  // 버튼과 메뉴 사이
  gap: number;
}

// 피그마 Menu 사용 "누른 버튼 바로 아래 4만큼 띄워 뜹니다. 화면 끝에 닿으면 위로 뜹니다."
// 가로는 Material DropdownMenu 처럼 버튼 왼쪽에 맞추고 넘치면 오른쪽에 맞춘다. 그래도 넘치면 칸 안으로 민다
export function placeMenu({ anchor, menu, bounds, gap }: PlaceMenuInput): MenuPlacement {
  const fitsRight = anchor.x + menu.width <= bounds.right;
  const startX = fitsRight ? anchor.x : anchor.x + anchor.width - menu.width;

  const fitsBelow = fits("bottom", anchor, menu, bounds, gap);
  const top = fitsBelow
    ? sideStart("bottom", anchor, menu, gap)
    : Math.max(bounds.top, sideStart("top", anchor, menu, gap));

  return {
    left: fitInto(startX, menu.width, bounds.left, bounds.right),
    top,
    origin: `${fitsBelow ? "top" : "bottom"} ${fitsRight ? "left" : "right"}`,
  };
}

// 피그마 Tooltip Align 은 말풍선 위 화살표 자리다 (세트 179:1243)
export type TooltipAlign = "start" | "center" | "end";

// 피그마 Arrow 는 밑변 12, 높이 6 이고 Start, End 에서 말풍선 끝으로부터 12 들어와 있다 (Arrow Area 의 안쪽 여백)
export const ARROW = { base: 12, depth: 6, inset: SPACING["12"] } as const;

// 화살표 끝과 대상 사이. Compose Material3 Tooltip 의 SpacingBetweenTooltipAndAnchor 4dp
export const ANCHOR_GAP = SPACING["4"];

// 화살표 가운데가 말풍선 끝에서 가장 가까이 올 수 있는 거리 (Start 의 자리)
const ARROW_EDGE = ARROW.inset + ARROW.base / 2;

export interface TooltipPosition {
  // 화면 끝에 닿아 뒤집혔으면 반대쪽이다
  placement: Side;
  // 화살표까지 포함한 상자의 왼쪽 위
  left: number;
  top: number;
  // 화살표 가운데가 말풍선 시작 끝 (위 아래에 뜨면 왼쪽, 옆에 뜨면 위) 에서 떨어진 거리
  arrow: number;
}

function arrowAt(align: TooltipAlign, length: number): number {
  if (align === "start") return ARROW_EDGE;
  if (align === "end") return length - ARROW_EDGE;
  return length / 2;
}

// 원하는 쪽에 안 들어가고 반대쪽엔 들어가면 뒤집는다. 둘 다 안 들어가면 원하는 쪽에 둔다.
// 옆 방향은 화살표가 대상 가운데를 가리키게 놓고, 화면 밖으로 나가면 안으로 밀고 화살표를 대상 쪽으로 옮긴다
export function placeTooltip(
  anchor: Rect,
  size: Size,
  bounds: Bounds,
  placement: Side,
  align: TooltipAlign,
): TooltipPosition {
  const opposite = OPPOSITE[placement];
  const side =
    !fits(placement, anchor, size, bounds, ANCHOR_GAP) &&
    fits(opposite, anchor, size, bounds, ANCHOR_GAP)
      ? opposite
      : placement;
  const main = sideStart(side, anchor, size, ANCHOR_GAP);

  const vertical = isVertical(side);
  const length = vertical ? size.width : size.height;
  const center = vertical ? anchor.x + anchor.width / 2 : anchor.y + anchor.height / 2;
  const [low, high] = vertical ? [bounds.left, bounds.right] : [bounds.top, bounds.bottom];
  const cross = fitInto(center - arrowAt(align, length), length, low, high);
  const arrow = clamp(center - cross, ARROW_EDGE, length - ARROW_EDGE);

  return vertical
    ? { placement: side, left: cross, top: main, arrow }
    : { placement: side, left: main, top: cross, arrow };
}
