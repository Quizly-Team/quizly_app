---
id: 60
verdict: pass
---

## 감사 범위

미추적 새 파일 두 개. 추적 파일 diff 는 없다 (`git status --short` 에 `??` 만 있다).

- `src/shared/ui/section/SectionHeader.tsx` (102행)
- `src/shared/ui/section/SectionHeader.stories.tsx` (78행)

기준은 승인된 `docs/ai/plan/60.md` (4회차) 이고 두 파일은 계획 Step 1, 2 의 글자와 같다. 코드를 고치지 않았고 커밋하지 않았다.

## 1. 고정 px

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `SectionHeader.tsx:33,42,51` | `SPACING["12"]`, `SPACING["8"]` | 토큰. 통과 |
| `SectionHeader.tsx:98,100` | `SPACING["4"]`, `SPACING["12"]` | 토큰. 통과 |
| `SectionHeader.tsx:34-54` | `TYPOGRAPHY[...]` 묶음 | 토큰. 통과 |
| `SectionHeader.tsx:22-25` | `c.gray.normal`, `c.gray.alternative` | `themed` 로 토큰 색. hex 없음. 통과 |
| `SectionHeader.tsx:100` | `zIndex: 1` | 예외로 인정한다. 길이나 색이 아니라 형제 사이 쌓임 차례다. 이유 주석이 있다 (255행 계획 글자와 같다) |
| `SectionHeader.tsx:101` | `flex: 1` | 예외. 제목이 남은 폭을 갖는다 |
| `SectionHeader.stories.tsx:31` | `SPACING["32"]`, `LAYOUT["readable-max"]` | 토큰. 통과 |

스타일 키 뒤 숫자 리터럴 grep 과 hex grep 은 두 파일 모두 0줄이다. 고정 `width`, `height`, `minHeight` 도 없다. 높이는 줄 높이와 패딩의 합이라 글자가 커져도 버튼과 제목이 같이 커진다.

## 2. 화면 두 벌

없다. 파일명과 컴포넌트명에 `Tablet`, `Phone`, `Mobile`, `Desktop` 이 없고 `.ios.tsx`, `.android.tsx` 도 없다. `useBreakpoint()` 를 쓰지 않는다. 한 컴포넌트가 부모 폭을 채우고 제목이 `flex: 1` 로 남은 폭을 가진다. 태블릿과 폰의 차이는 놓는 쪽의 폭뿐이다.

## 3. 터치 타겟

누를 수 있는 요소는 전체보기 `Button` (variant `text`) 하나다. 크기와 `hitSlop` 은 `Button.tsx` 98-99행의 `touchSlop(box.minHeight)` 로 `TOUCH_MIN` 에서 계산한다. 이 diff 는 숫자 `hitSlop` 이나 `LAYOUT["touch-min"]` 을 쓰지 않는다. `theme.test.ts` 와 `theme.ts` 는 건드리지 않았다.

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| 전체보기 (Large, Medium) | `SectionHeader.tsx:81-88` | 높이 40 (`minHeight` `SPACING["40"]`), 폭 `minWidth: TOUCH_MIN` 이상 + 좌우 패딩 8 | 위아래 2 (iOS), 4 (Android) | 자르는 조상 없음 (`overflow` 없는 `View` 둘). 설명은 뒤 형제이나 아래 번짐 2, 4 가 간격 4 안이라 겹치지 않는다 | 세로 44 (iOS), 48 (Android). 가로 `TOUCH_MIN` 이상 | 통과 |
| 전체보기 (Label) | `SectionHeader.tsx:81-88` | 높이 32 (`minHeight` `SPACING["32"]`) | 위아래 6 (iOS), 8 (Android) | 설명이 뒤 형제로 아래 번짐 위에 놓이나 줄에 `zIndex: 1` (100행) 과 상자에 `collapsable={false}` (70행) 을 주어 줄이 먼저 터치를 찾는다. 자르는 조상 없음 | 세로 44 (iOS), 48 (Android) | 통과 (코드 근거). 기기 확인은 아래 1 |

바깥 번짐. 머리말 상자 밖으로 위 번짐 (Medium 2, 4 / Label 6, 8) 과 오른쪽 눌림 면 8 이 나간다. 상자는 `overflow` 를 주지 않은 RN `View` 라 밖에서도 눌린다. 네이티브 헤더 (`headerLeft`, `headerRight`) 에 직접 놓는 쓰임은 이 diff 에 없다. 이 컴포넌트를 놓는 화면이 위쪽 형제나 `overflow: hidden` 조상, 스크롤 상자 경계에 붙이는지는 그 화면 PR 의 감사 몫이다 (계획 §6-3).

story 는 터치를 재지 않아 이 검사에서 뺐다.

## 4. theme 생성물

`src/shared/constants/theme.ts` 는 diff 에 없다 (`git diff --stat -- src/shared/constants` 가 빈 출력). `scripts/build-tokens.mjs` 도 그대로다. 통과.

## Critical

없다.

## 사람이 눈으로 볼 것

1. 폰 AVD (`quizly_phone_a15`) 에서 Label 크기 (제목, 오른쪽 글자, 전체보기, 설명을 모두 켠 것) 의 전체보기 버튼 바로 아래 (글자 아래 끝과 설명 윗 끝 사이) 를 눌러 `onMorePress` 가 불리는지. 설명 `Text` 가 뒤 형제로 아래 번짐 위에 놓이는 유일한 경우이고, 이를 `zIndex: 1` 로 푼 것은 소스로 따라간 근거이지 기기에서 잰 값이 아니다.
2. 태블릿 AVD (`quizly_tab_a15`) 에서 Large 의 전체보기 위쪽 번짐 (버튼 위 2 에서 4dp) 이 놓인 화면의 윗 형제에 가려지지 않는지. 컴포넌트 문제가 아니라 놓는 화면 몫이다.
3. 폰 폭 (약 390) 에서 긴 제목과 긴 오른쪽 글자를 넣었을 때 제목이 줄바꿈되고 오른쪽 글자와 전체보기는 줄지 않아 한 줄이 깨지지 않는지. 말줄임은 피그마가 정하지 않아 계획 §6-4 의 디자이너 확인 D1 이 남아 있다. 이 화면은 코드로 걸러지지 않아 눈으로 본다.
4. 다크 모드에서 제목과 설명 색이 바탕에 묻히지 않는지 (Chromatic 이 light, dark 둘 다 찍는다).
5. TalkBack 에서 제목이 머리글로 읽히고, 설명을 쓸어 넘기기와 짚기로 둘 다 읽히는지 (계획 사람 단계 4, 7).
