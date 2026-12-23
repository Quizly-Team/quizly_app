// 탭 줄 안에서 잰 탭 한 칸의 자리
export interface TabRect {
  x: number;
  width: number;
}

// 넘치는 탭 줄에서 고른 탭을 보이는 폭 가운데에 두는 스크롤 위치. 양 끝에서는 넘쳐 비지 않게 멈춘다 (Material TabLayout 의 calculateScrollXForTab)
export function centeredScrollX(tab: TabRect, viewport: number, content: number): number {
  const centered = tab.x + tab.width / 2 - viewport / 2;
  return Math.max(0, Math.min(centered, content - viewport));
}
