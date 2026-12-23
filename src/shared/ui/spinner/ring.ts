// 피그마 Spinner 의 고리. 선은 원 둘레 가운데에 놓여 (strokeAlign CENTER) 반지름이 굵기 반만큼 안으로 든다
export function ring(size: number, stroke: number) {
  const c = size / 2;
  const r = (size - stroke) / 2;
  // 피그마 Arc 는 12시에서 3시까지 4분의 1 호다
  return { size, stroke, c, r, arc: `M ${c} ${c - r} A ${r} ${r} 0 0 1 ${c + r} ${c}` };
}
