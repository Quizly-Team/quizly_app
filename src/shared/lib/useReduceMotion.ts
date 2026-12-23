import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

// 시스템 "동작 줄이기" (iOS 동작 줄이기, Android 애니메이션 삭제). 켜고 끄면 따라간다
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}
