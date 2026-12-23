import { describe, expect, it } from "vitest";

import { toBarItems } from "./headerItems";

const onPress = () => {};
const color = "#222222";

describe("toBarItems", () => {
  it("아이콘 버튼은 짝 SF Symbol 과 읽을 이름을 준다", () => {
    expect(
      toBarItems(
        [{ icon: "panel-right", accessibilityLabel: "해설 패널", onPress, selected: true }],
        color,
      ),
    ).toEqual([
      {
        type: "button",
        label: "해설 패널",
        accessibilityLabel: "해설 패널",
        icon: { type: "sfSymbol", name: "sidebar.right" },
        tintColor: color,
        onPress,
        selected: true,
      },
    ]);
  });

  it("글자 버튼은 기호 없이 타이포 토큰 글자로 준다", () => {
    expect(toBarItems([{ label: "완료", onPress }], color)).toEqual([
      {
        type: "button",
        label: "완료",
        labelStyle: { fontFamily: "Pretendard", fontSize: 16, fontWeight: "600", color },
        onPress,
        selected: undefined,
      },
    ]);
  });

  it("짝이 없는 아이콘은 타입이 막는다", () => {
    // @ts-expect-error arrow-left 는 Android 뒤로 아이콘이라 헤더 SF Symbol 표에 없다
    toBarItems([{ icon: "arrow-left", accessibilityLabel: "뒤로", onPress }], color);
  });
});
