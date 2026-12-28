import { Redirect, Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";

import { headerOptions } from "../../../shared/ui/header/headerOptions";
import { isMaterialId, MATERIALS, type QuestionNumber } from "../model/content";
import { questionOf } from "../model/trial";
import { saveFinished } from "../model/trialStorage";
import { MaterialPickScreen } from "./MaterialPickScreen";
import { useTrial } from "./OnboardingLayout";
import { QuestionScreen } from "./QuestionScreen";
import { ViewerScreen } from "./ViewerScreen";

// 경로와 화면을 잇는다. 화면 (Screen) 은 상태와 콜백을 props 로만 받아 Storybook 에서 라우터 없이 그린다

const FIRST_QUESTION = { pathname: "/onboarding/question", params: { n: "1" } } as const;

// 체험 끝냄 저장. 실패는 렌더에서 던져 오류 화면으로 올린다 (삼키지 않는다)
function useFinishTrial() {
  const [error, setError] = useState<unknown>(null);
  if (error !== null) throw error;
  return (then?: () => void) => {
    saveFinished().then(then, setError);
  };
}

// 건너뛰기 → 끝냄 저장 뒤 메인 탭. 뒤로 가기는 Stack 이 둔다 (iOS 시스템 버튼, Android arrow-left)
// shortcut: 로그인 화면이 없어 메인 탭으로 보낸다, 로그인 화면이 생기면 그리로 (#138)
function useSkipHeader(background?: "alternative") {
  const router = useRouter();
  const finish = useFinishTrial();
  return headerOptions({
    background,
    right: [{ label: "건너뛰기", onPress: () => finish(() => router.replace("/")) }],
  });
}

// F-1
export function MaterialPickPage() {
  const router = useRouter();
  const { dispatch } = useTrial();
  // 자료 고르기는 바탕이 회색이라 머리줄도 같은 색 (피그마 F-1)
  const header = useSkipHeader("alternative");
  return (
    <>
      <Stack.Screen options={header} />
      <MaterialPickScreen
        onPick={(material) => {
          dispatch({ type: "pick", material });
          router.push(FIRST_QUESTION);
        }}
        onPreview={(material) =>
          router.push({ pathname: "/onboarding/viewer", params: { material } })
        }
      />
    </>
  );
}

// F-2 ~ F-5. 둘째 문제에서 뒤로 → 첫 문제의 답한 화면, 첫 문제에서 뒤로 → 자료 고르기 (Stack 의 뒤로 가기)
export function QuestionPage() {
  const router = useRouter();
  const params = useLocalSearchParams<{ n?: string }>();
  const n: QuestionNumber = params.n === "2" ? 2 : 1;
  const { state, dispatch } = useTrial();
  const header = useSkipHeader();
  const finish = useFinishTrial();
  const answer = state.answers[n];
  // 마지막 문제에 답하면 체험 끝냄 (피그마 F-5). 시작 때 한 번만 읽어 이 화면에서 쫓겨나지 않는다
  const isLast = n === 2 && answer !== null;
  // finish 는 렌더마다 새로 만들어져 의존성에 넣지 않는다. 넣으면 렌더마다 다시 저장한다
  useEffect(() => {
    if (isLast) finish();
  }, [isLast]);

  // 고른 자료 없이 들어오면 (앱 밖 링크) 자료 고르기로
  const { material } = state;
  if (material === null) return <Redirect href="/onboarding" />;
  const question = questionOf(material, n);
  return (
    <>
      <Stack.Screen options={header} />
      <QuestionScreen
        material={material}
        n={n}
        answer={answer}
        onAnswer={(value) => dispatch({ type: "answer", n, value })}
        onNext={() => {
          if (n === 1) router.push({ pathname: "/onboarding/question", params: { n: "2" } });
          // shortcut: 내 자료로 문제 만들기는 로그인 화면이 없어 동작이 없다, 로그인 화면이 생기면 잇는다 (#138)
        }}
        onEvidence={() =>
          router.push({
            pathname: "/onboarding/viewer",
            params: { material, page: String(question.evidence.page) },
          })
        }
      />
    </>
  );
}

// F-1b (page 없음, 고르기 전), F-3c (page 있음, 근거 쪽)
export function ViewerPage() {
  const router = useRouter();
  const { dispatch } = useTrial();
  const params = useLocalSearchParams<{ material?: string; page?: string }>();
  if (!isMaterialId(params.material)) return <Redirect href="/onboarding" />;
  const material = params.material;
  const page = Number(params.page);
  const evidencePage =
    Number.isInteger(page) && page >= 1 && page <= MATERIALS[material].pageCount ? page : undefined;
  return (
    <>
      <Stack.Screen
        options={headerOptions({
          transparent: true,
          right: [{ icon: "x", accessibilityLabel: "닫기", onPress: () => router.back() }],
        })}
      />
      <ViewerScreen
        material={material}
        evidencePage={evidencePage}
        onStart={
          evidencePage === undefined
            ? () => {
                dispatch({ type: "pick", material });
                // 뷰어 자리를 첫 문제로 바꾼다. 첫 문제에서 뒤로 가면 자료 고르기다
                router.replace(FIRST_QUESTION);
              }
            : undefined
        }
      />
    </>
  );
}
