import { useEffect, useState } from "react";
import { AccessibilityInfo, Platform } from "react-native";

// 시스템 "투명도 줄이기". iOS 에만 있는 설정이다. RN Web 에는 이 함수가 없어 Storybook 에서 던지므로 iOS 에서만 묻는다
export function useReduceTransparency(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    if (Platform.OS !== "ios") return;
    AccessibilityInfo.isReduceTransparencyEnabled().then(setReduce);
    const sub = AccessibilityInfo.addEventListener("reduceTransparencyChanged", setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}
