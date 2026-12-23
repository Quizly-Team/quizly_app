import { describe, expect, it } from "vitest";

import { ANCHOR_GAP, ARROW, placeMenu, placeTooltip, type Bounds } from "./placement";

// 폰 세로 크기의 칸과 피그마 Menu 240 x 152 (항목 셋)
const bounds: Bounds = { left: 8, top: 8, right: 382, bottom: 836 };
const menu = { width: 240, height: 152 };
const gap = 4;

describe("placeMenu", () => {
  it("자리가 있으면 버튼 아래 4 띄워 버튼 왼쪽에 맞춘다", () => {
    const anchor = { x: 20, y: 100, width: 40, height: 40 };
    expect(placeMenu({ anchor, menu, bounds, gap })).toEqual({
      left: 20,
      top: 144,
      origin: "top left",
    });
  });

  it("오른쪽이 넘치면 버튼 오른쪽에 맞춘다", () => {
    const anchor = { x: 330, y: 100, width: 40, height: 40 };
    expect(placeMenu({ anchor, menu, bounds, gap })).toEqual({
      left: 130,
      top: 144,
      origin: "top right",
    });
  });

  it("아래가 넘치면 버튼 위로 뒤집는다", () => {
    const anchor = { x: 20, y: 700, width: 40, height: 40 };
    expect(placeMenu({ anchor, menu, bounds, gap })).toEqual({
      left: 20,
      top: 544,
      origin: "bottom left",
    });
  });

  it("위로 뒤집어도 넘치면 칸 위 끝에 붙인다", () => {
    const anchor = { x: 20, y: 60, width: 40, height: 40 };
    const tall = { width: 240, height: 800 };
    expect(placeMenu({ anchor, menu: tall, bounds, gap }).top).toBe(8);
  });

  it("버튼이 메뉴보다 넓어 오른쪽에 맞춰도 넘치면 칸 안으로 민다", () => {
    const anchor = { x: 200, y: 100, width: 300, height: 40 };
    expect(placeMenu({ anchor, menu, bounds, gap }).left).toBe(142);
  });
});

const BOUNDS: Bounds = { left: 8, top: 8, right: 792, bottom: 1192 };
const SIZE = { width: 120, height: 42 };
// 화면 가운데의 40 x 40 대상. 가운데는 (400, 600)
const MIDDLE = { x: 380, y: 580, width: 40, height: 40 };
const EDGE = ARROW.inset + ARROW.base / 2;

describe("placeTooltip", () => {
  it("위에 뜨면 화살표 끝이 대상 위 4 에 오고 화살표가 대상 가운데를 가리킨다", () => {
    const p = placeTooltip(MIDDLE, SIZE, BOUNDS, "top", "center");
    expect(p).toEqual({ placement: "top", left: 340, top: 580 - ANCHOR_GAP - 42, arrow: 60 });
  });

  it("Start 는 말풍선이 대상에서 끝 쪽으로, End 는 시작 쪽으로 뻗는다", () => {
    expect(placeTooltip(MIDDLE, SIZE, BOUNDS, "bottom", "start")).toMatchObject({
      left: 400 - EDGE,
      top: 620 + ANCHOR_GAP,
      arrow: EDGE,
    });
    expect(placeTooltip(MIDDLE, SIZE, BOUNDS, "bottom", "end")).toMatchObject({
      left: 400 - (120 - EDGE),
      arrow: 120 - EDGE,
    });
  });

  it("위가 모자라면 아래로 뒤집는다", () => {
    const top = { ...MIDDLE, y: 20 };
    expect(placeTooltip(top, SIZE, BOUNDS, "top", "center")).toMatchObject({
      placement: "bottom",
      top: 60 + ANCHOR_GAP,
    });
  });

  it("양쪽 다 모자라면 원하는 쪽에 둔다", () => {
    const tall = { width: 120, height: 700 };
    expect(placeTooltip(MIDDLE, tall, BOUNDS, "bottom", "center").placement).toBe("bottom");
  });

  it("왼쪽이 모자라면 오른쪽으로 뒤집는다", () => {
    const left = { ...MIDDLE, x: 10 };
    expect(placeTooltip(left, SIZE, BOUNDS, "left", "center")).toMatchObject({
      placement: "right",
      left: 50 + ANCHOR_GAP,
      top: 600 - 21,
      arrow: 21,
    });
  });

  it("오른쪽 끝을 넘으면 안으로 밀고 화살표는 대상을 따라간다", () => {
    const right = { ...MIDDLE, x: 740 };
    const p = placeTooltip(right, SIZE, BOUNDS, "top", "center");
    expect(p.left).toBe(792 - 120);
    expect(p.arrow).toBe(760 - (792 - 120));
  });

  it("대상이 말풍선 끝보다 바깥이면 화살표는 둥근 모서리 앞에서 멈춘다", () => {
    const corner = { x: 0, y: 580, width: 8, height: 40 };
    const p = placeTooltip(corner, SIZE, BOUNDS, "top", "center");
    expect(p.left).toBe(8);
    expect(p.arrow).toBe(EDGE);
  });

  it("경계보다 넓은 말풍선은 시작 끝을 맞춘다", () => {
    const wide = { width: 900, height: 42 };
    expect(placeTooltip(MIDDLE, wide, BOUNDS, "top", "center").left).toBe(8);
  });
});
