import { describe, expect, it } from "vitest";

import { toBarItems } from "./headerItems";
import panelRight from "./icons/panel-right.png";

const onPress = () => {};
const color = "#222222";

describe("toBarItems", () => {
  it("아이콘 버튼은 그 Lucide 그림과 읽을 이름을 준다", () => {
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
        icon: { type: "image", source: panelRight },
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

  it("구운 그림이 없는 아이콘은 타입이 막는다", () => {
    // @ts-expect-error arrow-left 는 Android 뒤로 아이콘이라 헤더 그림 표에 없다
    toBarItems([{ icon: "arrow-left", accessibilityLabel: "뒤로", onPress }], color);
  });
});
