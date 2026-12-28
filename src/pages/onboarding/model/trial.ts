import { MATERIALS, type MaterialId, type QuestionNumber, type TrialQuestion } from "./content";

// OX 는 "O" | "X", 객관식은 1부터 센 보기 번호
export type Answer = TrialQuestion["answer"];

export interface TrialState {
  material: MaterialId | null;
  answers: Readonly<Record<QuestionNumber, Answer | null>>;
}

export type TrialAction =
  | { type: "pick"; material: MaterialId }
  | { type: "answer"; n: QuestionNumber; value: Answer };

const NO_ANSWERS = { 1: null, 2: null } as const;

export const INITIAL_TRIAL: TrialState = { material: null, answers: NO_ANSWERS };

// 피그마 뒤로 가기 규칙: 채점한 답은 못 바꾸고, 다른 자료를 고르면 앞 자료의 답은 사라진다
export function trialReducer(state: TrialState, action: TrialAction): TrialState {
  switch (action.type) {
    case "pick":
      if (action.material === state.material) return state;
      return { material: action.material, answers: NO_ANSWERS };
    case "answer":
      if (state.answers[action.n] !== null) return state;
      return { ...state, answers: { ...state.answers, [action.n]: action.value } };
  }
}

export const questionOf = (material: MaterialId, n: QuestionNumber): TrialQuestion =>
  MATERIALS[material].questions[n - 1];

export const isCorrect = (question: TrialQuestion, value: Answer) => value === question.answer;

// 피그마 이 섹션 규칙: 폭 600 이상이고 높이 720 이상이면 큰 OX 칸. 이 섹션에서만 쓰는 기준이라 shared 가 아니라 여기 둔다
const OX_LARGE_MIN = { width: 600, height: 720 } as const;
export const OX_HEIGHT = { large: 240, small: 128 } as const;

export function oxSize(width: number, height: number): number {
  return width >= OX_LARGE_MIN.width && height >= OX_LARGE_MIN.height
    ? OX_HEIGHT.large
    : OX_HEIGHT.small;
}
