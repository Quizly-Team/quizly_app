---
id: 29
verdict: pass
---

## 감사 범위

기준 `origin/dev` 0fc9e4d, 브랜치 `feat/#29`, 승인된 계획 `docs/ai/plan/29.md`.

- `src/shared/ui/callout/Callout.tsx` (미추적)
- `src/shared/ui/callout/Callout.stories.tsx` (미추적)
- `src/shared/ui/icon/Icon.tsx` (아이콘 다섯 줄 추가, 레이아웃 없음)

`theme.ts`, `theme.test.ts`, `scripts/` 는 diff 에 없다. 터치 타겟은 워킹트리 SKILL 123행, 159행과 auditor 55행, 85행으로 판정했다.

## 1. 고정 px

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Callout.tsx:61` | `size={20}` | 예외. `Icon` 의 `size` 타입이 `ICON_SIZE` (`Icon.tsx:45`, 14 16 20 24 28 32 40) 의 값만 받는다. 20 은 그 안의 값이고 SKILL 159행이 아이콘 크기를 `ICON_SIZE` 에서 꺼내라고 한 규칙을 지킨다 |
| `Callout.tsx:92-107` | `SPACING`, `RADIUS`, `TYPOGRAPHY` 토큰만 | 통과 |
| `Callout.tsx:30-48` 색 | `themed` 의 `c.*` 토큰만, hex 없음 | 통과 |
| `Callout.stories.tsx` | `SPACING["16"]`, `SPACING["32"]`, `LAYOUT["readable-max"]` | 통과 |

두 grep (px 숫자, hex) 의 결과는 주석 한 줄(91행 "overflow" 설명)뿐이고 값은 0건이다. `height`, `minHeight`, `width` 를 박은 곳이 없다. 높이는 패딩과 줄 높이 토큰의 합이다.

## 2. 화면 두 벌

없다. `Tablet`, `Phone`, `Mobile`, `Desktop` 이름 없음. `.ios.tsx`, `.android.tsx` 없음. `useBreakpoint`, `useWindowDimensions` 를 쓰지 않는다. 폭을 주지 않고 부모가 정하며 배치가 갈리는 지점이 없다. 그래서 SKILL 의 "배치가 갈리는 컴포넌트는 tablet, phone 두 mode" 규칙도 적용되지 않는다.

## 3. 터치 타겟

수치는 토큰 `touch-min` 40 기준이다. story 는 터치를 재지 않아 뺐다. 이 diff 에서 Callout 을 놓는 화면은 없다.

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| 링크 (`Button` text, small) | `Callout.tsx:67` | 높이 32 (`minHeight`), 폭은 글자와 chevron, 최소 40 (`labelBox`) | `touchSlop(32)` = 4, 숫자 박은 것 없음. 양옆 8 은 Button 의 `marginHorizontal: -8` | 조상 `overflow` 없음, 스크롤 상자 없음. 위 형제(제목, 설명)는 앞이라 덮지 않는다. 번짐 도달 거리는 아래 4 (패딩 16), 왼쪽 52 에서 44 (상자 안, 아이콘 칸 끝 40 에 닿지 않음), 오른쪽은 Texts 안 | 높이 40, 폭 99 + 8 = 107 (Button 폭 99 는 계획 실측) | 통과 |
| 닫기 (`IconButton` ghost medium) | `Callout.tsx:77` | 원 32x32, 자리는 20x20 (`margin` -6) | `touchSlop(32)` = 4 | 조상 `overflow` 없음. 형제 중 뒤에 놓인 것 없음 (마지막 자식). 번짐 도달 거리는 위 10 + 4 = 상자 위 경계에서 6 안쪽, 오른쪽 경계에서 6 안쪽 | 40x40 | 통과 |

네이티브 부모: 이 컴포넌트의 부모는 모두 RN `View` 다. `headerLeft`, `headerRight` 에 놓이지 않는다.

링크와 닫기 터치가 겹치는 조건은 상자 폭이 약 200 이하일 때뿐이다. 폰 폭에서는 일어나지 않고 계획 §6-6 이 같은 값을 적었다. 겹치면 뒤 형제인 닫기가 이긴다.

## 4. theme 생성물

`theme.ts`, `theme.test.ts`, `scripts/build-tokens.mjs` 모두 diff 에 없다. 현재값 고정 테스트 약화나 삭제 없음.

## Critical

없다.

## 사람이 눈으로 볼 것

1. 폰 AVD (없으면 만들어야 한다) 에서 `Examples` 의 두 상자. 폭 약 300 에서 링크 줄과 닫기가 겹치지 않는지. 긴 설명이 `texts` 폭에서 줄바꿈되고 닫기가 오른쪽 위 구석에 남는지.
2. 태블릿과 폰에서 제목이 있고 없는 상자의 아이콘이 첫 줄 가운데에 서는지. 시스템 글자 크기를 키우면 아이콘 칸이 줄 높이 토큰 고정이라 첫 줄보다 위에 남는다 (계획 §6-3 이 알고 있는 한계).
3. 링크의 왼쪽 번짐 (44) 과 닫기 원이 상자 경계 안에서 실제로 눌리는지. 계획 §5 기기 2, 3 의 탭 블록이 다룬다.
4. Chromatic 에서 `Variants`, `Examples` 의 dark 스냅샷을 피그마 Dark 와 나란히 본다 (색 토큰 바인딩 확인, 계획 서문).

## 범위 밖 메모 (layout 판정에 넣지 않음)

`Callout.tsx:64` 의 `{title && <Text>...}` 는 `title=""` 일 때 빈 문자열이 `View` 안에 그대로 놓여 RN 이 "Text strings must be rendered within a <Text>" 로 죽을 수 있다. 사이즈와 무관한 로직 건이라 code-critic 소관이다. 고치려면 `title ? ... : null`.
