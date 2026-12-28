import { describe, expect, it } from "vitest";

import { INITIAL_TRIAL, isCorrect, OX_HEIGHT, oxSize, questionOf, trialReducer } from "./trial";

const picked = trialReducer(INITIAL_TRIAL, { type: "pick", material: "photosynthesis" });
const answered = trialReducer(picked, { type: "answer", n: 1, value: "O" });

describe("trialReducer", () => {
  it("고른 자료를 기억하고 답은 비어 있다", () => {
    expect(picked).toEqual({ material: "photosynthesis", answers: { 1: null, 2: null } });
  });

  it("채점한 답은 다시 눌러도 바뀌지 않는다", () => {
    const again = trialReducer(answered, { type: "answer", n: 1, value: "X" });
    expect(again.answers[1]).toBe("O");
  });

  it("두 문제의 답은 따로 남는다", () => {
    const both = trialReducer(answered, { type: "answer", n: 2, value: 2 });
    expect(both.answers).toEqual({ 1: "O", 2: 2 });
  });

  it("같은 자료를 다시 고르면 답이 남는다", () => {
    const same = trialReducer(answered, { type: "pick", material: "photosynthesis" });
    expect(same.answers[1]).toBe("O");
  });

  it("다른 자료를 고르면 답이 사라진다", () => {
    const other = trialReducer(answered, { type: "pick", material: "solar" });
    expect(other).toEqual({ material: "solar", answers: { 1: null, 2: null } });
  });
});

describe("isCorrect", () => {
  it("문제의 정답과 같을 때만 맞다", () => {
    const ox = questionOf("photosynthesis", 1);
    const choice = questionOf("photosynthesis", 2);
    expect([isCorrect(ox, "X"), isCorrect(ox, "O")]).toEqual([true, false]);
    expect([isCorrect(choice, 2), isCorrect(choice, 1)]).toEqual([true, false]);
  });
});

describe("oxSize", () => {
  it.each([
    [600, 720, OX_HEIGHT.large],
    [599, 720, OX_HEIGHT.small],
    [600, 719, OX_HEIGHT.small],
    [820, 1180, OX_HEIGHT.large],
    [1180, 820, OX_HEIGHT.large],
    [951, 669, OX_HEIGHT.small],
    [375, 812, OX_HEIGHT.small],
  ])("%i x %i 는 %i", (width, height, expected) => {
    expect(oxSize(width, height)).toBe(expected);
  });
});
