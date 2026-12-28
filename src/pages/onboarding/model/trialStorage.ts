import AsyncStorage from "@react-native-async-storage/async-storage";

// 체험을 끝냈는지 (건너뛰기 또는 마지막 문제 도착). 실패는 부르는 쪽으로 그대로 던진다
const FINISHED_KEY = "onboarding.finished";
const FINISHED = "1";

export async function readFinished(): Promise<boolean> {
  return (await AsyncStorage.getItem(FINISHED_KEY)) === FINISHED;
}

export function saveFinished(): Promise<void> {
  return AsyncStorage.setItem(FINISHED_KEY, FINISHED);
}
