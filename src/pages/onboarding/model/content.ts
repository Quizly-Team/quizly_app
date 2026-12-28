// 체험 자료와 문제. 앱에 들어 있어 불러오는 중이나 오류가 없다 (피그마 F-1)

export type MaterialId = "photosynthesis" | "solar" | "hangul";

// 근거 문장. highlight 가 형광펜 부분이다
export interface Evidence {
  page: number;
  before: string;
  highlight: string;
  after: string;
}

export type OXAnswer = "O" | "X";

export type TrialQuestion =
  | { kind: "ox"; text: string; answer: OXAnswer; evidence: Evidence }
  // answer 는 1부터 센 보기 번호다 (ChoiceOption number)
  | {
      kind: "choice";
      text: string;
      choices: readonly string[];
      answer: number;
      evidence: Evidence;
    };

// 문제 번호. 체험은 OX 하나, 객관식 하나다
export type QuestionNumber = 1 | 2;
export const QUESTION_COUNT = 2;

export interface Material {
  title: string;
  description: string;
  pageCount: number;
  questions: readonly [TrialQuestion, TrialQuestion];
}

// 키 차례가 F-1 카드 차례다
export const MATERIALS: Record<MaterialId, Material> = {
  photosynthesis: {
    title: "광합성",
    description: "식물이 빛으로 양분을 만드는 과정",
    pageCount: 3,
    questions: [
      {
        kind: "ox",
        text: "광합성은 뿌리에서 일어난다.",
        answer: "X",
        evidence: { page: 1, before: "광합성은 ", highlight: "엽록체", after: "에서 일어난다" },
      },
      {
        kind: "choice",
        text: "광합성으로 식물은 무엇을 만들까요?",
        choices: ["햇빛", "양분", "흙", "바람"],
        answer: 2,
        evidence: { page: 2, before: "식물은 빛으로 ", highlight: "양분", after: "을 만든다" },
      },
    ],
  },
  solar: {
    title: "태양계",
    description: "태양과 여덟 개의 행성",
    pageCount: 3,
    // shortcut: 피그마에 문제가 없어 광합성과 같은 모양으로 지은 임시 문제, 기획 내용이 오면 바꾼다
    questions: [
      {
        kind: "ox",
        text: "태양계의 행성은 여덟 개다.",
        answer: "O",
        evidence: {
          page: 1,
          before: "태양 둘레를 ",
          highlight: "여덟 개의 행성",
          after: "이 돈다",
        },
      },
      {
        kind: "choice",
        text: "태양에서 가장 가까운 행성은 무엇일까요?",
        choices: ["금성", "지구", "수성", "화성"],
        answer: 3,
        evidence: {
          page: 2,
          before: "태양에서 가장 가까운 행성은 ",
          highlight: "수성",
          after: "이다",
        },
      },
    ],
  },
  hangul: {
    title: "훈민정음",
    description: "세종대왕이 만든 우리 글자",
    pageCount: 3,
    // shortcut: 피그마에 문제가 없어 광합성과 같은 모양으로 지은 임시 문제, 기획 내용이 오면 바꾼다
    questions: [
      {
        kind: "ox",
        text: "훈민정음은 세종대왕이 만들었다.",
        answer: "O",
        evidence: { page: 1, before: "훈민정음은 ", highlight: "세종대왕", after: "이 만들었다" },
      },
      {
        kind: "choice",
        text: "훈민정음을 처음 펴낸 해는 언제일까요?",
        choices: ["1392년", "1446년", "1592년", "1910년"],
        answer: 2,
        evidence: { page: 2, before: "훈민정음은 ", highlight: "1446년", after: "에 반포되었다" },
      },
    ],
  },
};

export const MATERIAL_IDS = Object.keys(MATERIALS) as MaterialId[];

// 경로 파라미터처럼 밖에서 온 글자를 자료로 읽는다
export const isMaterialId = (value: unknown): value is MaterialId =>
  typeof value === "string" && Object.hasOwn(MATERIALS, value);

// 근거 카드와 뷰어가 쓰는 자료 이름
export const pdfName = (material: Material) => `${material.title} 예시 PDF`;
