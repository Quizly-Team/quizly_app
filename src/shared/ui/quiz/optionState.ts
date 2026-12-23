// 객관식 보기와 OX 칸의 피그마 State. Hover, 눌림은 누르는 동안의 모양이라 여기 없다
export type OptionState = "default" | "selected" | "correct" | "wrong" | "dimmed" | "disabled";

// 문제 하나를 푸는 동안. 답안 보기를 누르기 전에는 고른 것만, 누른 뒤에는 정답도 안다. 안 고르고 답안 보기를 누를 수도 있다
export type Round<K> =
  | { status: "answering"; selected: K | null }
  | { status: "graded"; selected: K | null; answer: K };

// 보기 하나가 어떤 모양인지. Disabled (예: 시간 종료) 는 문제 진행과 따로 쓰는 쪽이 정한다
export function optionState<K>(option: K, round: Round<K>): Exclude<OptionState, "disabled"> {
  if (round.status === "answering") return option === round.selected ? "selected" : "default";
  if (option === round.answer) return "correct";
  return option === round.selected ? "wrong" : "dimmed";
}

// 채점 뒤와 비활성은 누를 수 없다. 고른 보기는 다른 보기를 누르면 옮겨 간다 (피그마 Selected)
export const isPressable = (state: OptionState) => state === "default" || state === "selected";
