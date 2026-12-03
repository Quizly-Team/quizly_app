---
id: 30
verdict: pass
---

## 감사 범위

기준은 `origin/dev` 4d5cc2f 와 워킹트리 (브랜치 `feat/#30`). 터치 타겟은 워킹트리의 `.claude/skills/quizly-app-conventions/SKILL.md` 123행, 159행과 `.claude/agents/layout-auditor.md` 55행, 85행을 정본으로 판정했다.

| 파일 | 상태 | 비고 |
| --- | --- | --- |
| `src/shared/ui/switch/Switch.tsx` | 미추적, 신규 | 화면 변경 본체 |
| `src/shared/ui/switch/Switch.stories.tsx` | 미추적, 신규 | 터치 검사에서 제외 (story) |
| `.claude/skills/quizly-app-conventions/SKILL.md` | 수정 | 123행 번짐 목록에 Switch 추가. 지시문 변경이라 화면 아님 |
| `.claude/agents/layout-auditor.md` | 수정 | 55행 번짐 목록에 Switch 추가. 지시문 변경이라 화면 아님 |

`src/`, `scripts/` 의 tracked diff 는 없다 (`git diff origin/dev --stat -- src scripts` 가 비어 있다). `docs/ai/plan/30.md`, `docs/ai/plan-critique/30.md` 는 문서라 범위 밖이다. `docs/ai/plan/31.md`, `docs/ai/plan-critique/31.md` 는 다른 작업이라 보지 않았다.

## 1. 고정 px

`Switch.tsx` 와 `Switch.stories.tsx` 에서 숫자 리터럴과 hex, rgba 를 전부 훑었다.

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Switch.tsx:21` | `THUMB_SHADOW` offsetX 0, offsetY 1, blurRadius 3 | 예외. 사람 결정 Q1 (a) 로 정한 피그마 그림자 모양이고 간격, 크기 토큰의 대상이 아니다 (`plan/30.md` Step 0-2). 색은 `c.shadow.key` 로 토큰에서 꺼낸다 (`theme.ts` 라이트 `#1a1a1a1a`, 다크 투명) |
| `Switch.tsx:55-57` | 트랙 52 = `SPACING["48"] + SPACING["4"]`, 높이 `SPACING["32"]`, 손잡이 `SPACING["24"]`. Small 40, 24, 18 = `SPACING["16"] + SPACING["2"]` | 통과. 전부 `SPACING` 토큰 합이고 합의 피그마 값을 주석에 적었다. `SPACING` 의 2, 4, 16, 24, 32, 40, 48 키가 `theme.ts` 187-196행에 있다 |
| `Switch.tsx:20-37` 색 | `c.fill.strong`, `c.primary.normal`, `c.fill.disable`, `c.static.white`, `c.gray.disable`, `c.shadow.key` | 통과. 전부 `themed` 로 꺼낸 토큰이고 `theme.ts` 라이트, 다크에 있다. hex 직접 사용 없음 |
| `Switch.tsx:92,96` | `RADIUS.full` | 통과 (9999 토큰) |
| `Switch.stories.tsx:26-31` | `SPACING["24"]`, `["16"]`, `["40"]` | 통과 |

손잡이 여백 4, 3 은 숫자로 쓰지 않았다. 트랙 높이의 정사각 칸 (`slot`, 폭 = 높이) 에 손잡이를 가운데 두어 레이아웃이 낸다. Medium (32 - 24) / 2 = 4, Small (24 - 18) / 2 = 3 이고 홀수 3 을 리터럴 없이 만든다. 켬 상태는 `justifyContent: "flex-end"` 로 칸을 오른쪽 끝에 둔다 (`Switch.tsx:94`).

## 2. 화면 두 벌

없다. `Tablet`, `Phone`, `Mobile`, `Desktop` 이 붙은 파일, `.ios.tsx`, `.android.tsx` 는 `src/` 에 없다. `useBreakpoint` 도 쓰지 않는다. 한 컴포넌트 하나의 배치이고 폰, 태블릿에서 같은 크기로 그려진다. 크기 분기는 `size` prop (`medium`, `small`) 뿐이라 화면 폭과 무관하다.

## 3. 터치 타겟

`LAYOUT["touch-min"]` 은 40 (`theme.ts:556`). `touchSlop(size)` = `max(0, (40 - size) / 2)` (`src/shared/layout/touchSlop.ts`).

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| Switch Medium (`Pressable`) | `Switch.tsx:70-77`, `40-51`, `55` | 52 x 32 | 위아래 `touchSlop(32)` = 4, 양옆 `touchSlop(52)` = 0. 숫자를 박지 않고 `touchSlop` 으로 계산 | 없음 (아래 참고) | 52 x 40 | 통과 |
| Switch Small (`Pressable`) | `Switch.tsx:70-77`, `40-51`, `57` | 40 x 24 | 위아래 `touchSlop(24)` = 8, 양옆 `touchSlop(40)` = 0 | 없음 | 40 x 40 | 통과 |

- `hitSlop` 은 `{ top: v, bottom: v, left: h, right: h }` 로 양쪽에 반씩 더한다. 두 크기 모두 가로 세로가 40 이상이다.
- 보이는 크기는 피그마 값 그대로이고 `minHeight` 로 키우지 않았다. `width`, `height` 는 글자가 없는 요소라 토큰으로 준다는 규칙대로다 (SKILL 159행).
- 번짐은 Medium 위아래 4, Small 위아래 8 로 SKILL 123행에 더한 값과 같다. 가로 번짐은 0 이다.
- 자르는 조상, 덮는 형제: 이 PR 의 코드에서 Switch 를 놓은 곳은 story 뿐이다 (`grep` 으로 `ui/switch` 를 import 하는 곳이 이 폴더 밖에 없음을 확인). story 는 터치 검사에서 제외한다. 참고로 story 의 `row` 는 `overflow: "hidden"` 이 없고 `ScrollView` 도 아니며, 행 사이 gap 24 가 두 행의 번짐 합 (Medium 아래 4 와 Small 위 8 = 12) 보다 커서 겹치지 않는다. 앞으로 Switch 를 화면에 놓는 PR 이 세 가지 (`overflow: "hidden"` 조상, 스크롤 상자 경계, 뒤 형제, 네이티브 헤더 부모) 를 다시 본다.
- 현재값 고정 테스트: `theme.test.ts` 는 diff 에 없다. 약화, 삭제 없음.

## 4. theme 생성물

`src/shared/constants/theme.ts` 는 diff 에 없다. `scripts/build-tokens.mjs` 도 그대로다. 해당 없음.

## Critical

없다.

## 사람이 눈으로 볼 것

코드로는 못 거른 항목이다. 둘 다 터치 영역 계산은 아니고 시각 확인이다.

1. 태블릿 AVD 와 폰 AVD 양쪽에서 Switch Medium, Small 의 끔, 켬 손잡이 위치가 트랙 안에서 좌우 대칭 여백 (Medium 4, Small 3) 으로 보이는지. 켬은 오른쪽 끝, 끔은 왼쪽 끝이다.
2. 폰 AVD 에서 Switch 를 놓는 첫 화면이 생기면 (이 PR 에는 없다) 번진 터치 영역 (Medium 위아래 4, Small 위아래 8) 이 `overflow: "hidden"` 조상, 스크롤 상자 경계, 뒤 형제에 가려지지 않는지 다시 확인한다.
3. 손잡이 그림자 (`THUMB_SHADOW`, 색 `shadow.key`) 가 Chromatic `light` 스냅샷에서 피그마와 맞는지, `dark` 에서 그림자가 투명이라 손잡이 `static.white` 가 트랙 위에서 구분되는지. 이 항목은 계획 `plan/30.md` §6-2 의 사람 절차와 같다.
