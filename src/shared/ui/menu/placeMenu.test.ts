import { describe, expect, it } from "vitest";

import { placeMenu } from "./placeMenu";

// 폰 세로 크기의 칸과 피그마 Menu 240 x 152 (항목 셋)
const bounds = { x: 8, y: 8, width: 374, height: 828 };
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
