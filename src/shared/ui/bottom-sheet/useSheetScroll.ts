import { useRef, useState } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";

import { sheetTakesDrag } from "./sheetDrag";

// 한 프레임 (60Hz) 마다 목록 자리를 받는다. 맨 위에 닿은 순간을 놓치지 않는다
const SCROLL_EVENT_THROTTLE = 16;

// 시트 끌기와 안 목록 스크롤을 나눈다. Bottom Sheet 와 Quiz Sheet 가 같이 쓴다.
// 시트의 pan 과 목록의 스크롤은 동시에 돈다 (simultaneousWith). 시트가 끌기를 가져가면 그 끌기가 끝날 때까지 목록을 멈춘다
export function useSheetScroll() {
  const touch = useRef({ inScroll: false, atTop: true });
  const [locked, setLocked] = useState(false);
  // pan 콜백은 한 번 만들어 쥐고 있어서 여기 함수도 한 번만 만든다
  const [api] = useState(() => ({
    takes: (dy: number, canGrow: boolean) => sheetTakesDrag({ ...touch.current, canGrow, dy }),
    lock: setLocked,
    sheet: {
      onTouchStartCapture: () => {
        touch.current.inScroll = false;
      },
    },
    scroll: {
      // 새로 그린 목록은 맨 위에서 시작한다
      ref: (node: unknown) => {
        if (node) touch.current.atTop = true;
      },
      onTouchStart: () => {
        touch.current.inScroll = true;
      },
      onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        touch.current.atTop = e.nativeEvent.contentOffset.y <= 0;
      },
      scrollEventThrottle: SCROLL_EVENT_THROTTLE,
      // 맨 위에서 내리는 끌기는 시트가 움직인다. 목록이 같이 늘어나면 두 번 움직인다 (iOS bounce, Android stretch)
      bounces: false,
      overScrollMode: "never" as const,
    },
  }));
  return { ...api, scroll: { ...api.scroll, scrollEnabled: !locked } };
}
