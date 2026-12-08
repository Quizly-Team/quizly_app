import { Animated } from "react-native";

// 펼치고 접는 용수철. Jetpack Compose AnimatedVisibility 의 기본 fadeIn, expandVertically, fadeOut, shrinkVertically 가 모두 spring(stiffness = 400, dampingRatio = 1) 이다 (docs/ai/plan/36.md Step 0-5). RN 은 감쇠 계수로 받는다. 40 = 2 x 1 x √(400 x 1)
export const EXPAND_SPRING = { stiffness: 400, damping: 40, mass: 1 };

// 넷이 같은 용수철이라 값 하나 (0 접힘, 1 펼침) 로 높이와 불투명도를 함께 움직인다. 높이는 재어 둔 내용 높이까지다
export const expandStyle = (progress: Animated.Value, height: number) => ({
  height: progress.interpolate({ inputRange: [0, 1], outputRange: [0, height] }),
  opacity: progress,
  overflow: "hidden" as const,
});

// 움직이는 동안 내용은 바닥에 붙인 절대 위치다. 아래 끝부터 드러나 아래 끝 쪽으로 접히고 (expandFrom, shrinkTowards 기본 Bottom) 묶인 높이와 상관없이 제 높이로 재진다.
// 보통 자식이면 Yoga 가 묶인 높이 이하로 재서 기기에서 높이 0 일 때 패딩만 잰다 (CalculateLayout.cpp 의 FitContent, docs/ai/plan/36.md 9회차)
export const expandContent = { position: "absolute", left: 0, right: 0, bottom: 0 } as const;
