import { describe, expect, it } from "vitest";

import { isPressable, optionState, type Round } from "./optionState";

const states = (round: Round<number>) => [1, 2, 3, 4].map((n) => optionState(n, round));

describe("optionState", () => {
  it("고르기 전에는 모두 기본이다", () => {
    expect(states({ status: "answering", selected: null })).toEqual([
      "default",
      "default",
      "default",
      "default",
    ]);
  });

  it("고른 보기 하나만 Selected 다", () => {
    expect(states({ status: "answering", selected: 3 })).toEqual([
      "default",
      "default",
      "selected",
      "default",
    ]);
  });

  it("맞히면 고른 보기가 Correct 이고 나머지는 Dimmed 다", () => {
    expect(states({ status: "graded", selected: 2, answer: 2 })).toEqual([
      "dimmed",
      "correct",
      "dimmed",
      "dimmed",
    ]);
  });

  it("틀리면 정답이 Correct, 고른 보기가 Wrong, 나머지가 Dimmed 다", () => {
    expect(states({ status: "graded", selected: 3, answer: 1 })).toEqual([
      "correct",
      "dimmed",
      "wrong",
      "dimmed",
    ]);
  });

  it("안 고르고 채점하면 정답만 Correct 다", () => {
    expect(states({ status: "graded", selected: null, answer: 4 })).toEqual([
      "dimmed",
      "dimmed",
      "dimmed",
      "correct",
    ]);
  });

  it("OX 처럼 글자 키도 같다", () => {
    const round: Round<"O" | "X"> = { status: "graded", selected: "X", answer: "O" };
    expect(optionState("O", round)).toBe("correct");
    expect(optionState("X", round)).toBe("wrong");
  });
});

describe("isPressable", () => {
  it("채점 전 두 상태만 누를 수 있다", () => {
    expect(isPressable("default")).toBe(true);
    expect(isPressable("selected")).toBe(true);
    expect(isPressable("correct")).toBe(false);
    expect(isPressable("wrong")).toBe(false);
    expect(isPressable("dimmed")).toBe(false);
    expect(isPressable("disabled")).toBe(false);
  });
});
