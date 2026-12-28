import { Stack } from "expo-router";
import { createContext, type Dispatch, useContext, useMemo, useReducer } from "react";

import { INITIAL_TRIAL, type TrialAction, trialReducer, type TrialState } from "../model/trial";

interface Trial {
  state: TrialState;
  dispatch: Dispatch<TrialAction>;
}

const TrialContext = createContext<Trial | null>(null);

export function useTrial(): Trial {
  const trial = useContext(TrialContext);
  if (!trial) throw new Error("useTrial 은 OnboardingLayout 안에서만 쓴다");
  return trial;
}

// 체험 상태는 체험 안에서만 산다. 나가면 (건너뛰기, 앱 종료) 사라진다
export function OnboardingLayout() {
  const [state, dispatch] = useReducer(trialReducer, INITIAL_TRIAL);
  const trial = useMemo(() => ({ state, dispatch }), [state]);
  return (
    <TrialContext value={trial}>
      <Stack>
        {/* 아래로 쓸어 닫지 않는다. X 로만 닫는다 (피그마 F-1b, F-3c) */}
        <Stack.Screen name="viewer" options={{ presentation: "fullScreenModal" }} />
      </Stack>
    </TrialContext>
  );
}
