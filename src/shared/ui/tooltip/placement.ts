import { SPACING } from "../../constants/theme";

// 피그마 Placement 는 대상 기준 위치, Align 은 말풍선 위 화살표 자리다 (세트 179:1243)
export type TooltipPlacement = "top" | "bottom" | "left" | "right";
export type TooltipAlign = "start" | "center" | "end";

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

// 말풍선이 들어가도 되는 창 안쪽 경계. 창 좌표다
export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

// 피그마 Arrow 는 밑변 12, 높이 6 이고 Start, End 에서 말풍선 끝으로부터 12 들어와 있다 (Arrow Area 의 안쪽 여백)
export const ARROW = { base: 12, depth: 6, inset: SPACING["12"] } as const;

// 화살표 끝과 대상 사이. Compose Material3 Tooltip 의 SpacingBetweenTooltipAndAnchor 4dp
export const ANCHOR_GAP = SPACING["4"];

// 화살표 가운데가 말풍선 끝에서 가장 가까이 올 수 있는 거리 (Start 의 자리)
const ARROW_EDGE = ARROW.inset + ARROW.base / 2;

const OPPOSITE = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;

export interface TooltipPosition {
  // 화면 끝에 닿아 뒤집혔으면 반대쪽이다
  placement: TooltipPlacement;
  // 화살표까지 포함한 상자의 왼쪽 위
  left: number;
  top: number;
  // 화살표 가운데가 말풍선 시작 끝 (위 아래에 뜨면 왼쪽, 옆에 뜨면 위) 에서 떨어진 거리
  arrow: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const isVertical = (side: TooltipPlacement) => side === "top" || side === "bottom";

// 대상 쪽 축에서 상자가 시작하는 자리
function mainStart(side: TooltipPlacement, anchor: Rect, size: Size): number {
  switch (side) {
    case "top":
      return anchor.y - ANCHOR_GAP - size.height;
    case "bottom":
      return anchor.y + anchor.height + ANCHOR_GAP;
    case "left":
      return anchor.x - ANCHOR_GAP - size.width;
    case "right":
      return anchor.x + anchor.width + ANCHOR_GAP;
  }
}

function fits(side: TooltipPlacement, anchor: Rect, size: Size, bounds: Bounds): boolean {
  const start = mainStart(side, anchor, size);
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
  placement: TooltipPlacement,
  align: TooltipAlign,
): TooltipPosition {
  const opposite = OPPOSITE[placement];
  const side =
    !fits(placement, anchor, size, bounds) && fits(opposite, anchor, size, bounds)
      ? opposite
      : placement;
  const main = mainStart(side, anchor, size);

  const vertical = isVertical(side);
  const length = vertical ? size.width : size.height;
  const center = vertical ? anchor.x + anchor.width / 2 : anchor.y + anchor.height / 2;
  const [low, high] = vertical ? [bounds.left, bounds.right] : [bounds.top, bounds.bottom];
  // 경계보다 큰 상자는 시작 끝을 맞춘다
  const cross = clamp(center - arrowAt(align, length), low, Math.max(low, high - length));
  const arrow = clamp(center - cross, ARROW_EDGE, length - ARROW_EDGE);

  return vertical
    ? { placement: side, left: cross, top: main, arrow }
    : { placement: side, left: main, top: cross, arrow };
}
