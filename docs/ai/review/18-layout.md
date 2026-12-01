---
id: 18
verdict: pass
---

## 감사 범위

기준은 `docs/ai/plan/18.md` (approved, 2026-12-01) 와 이번 변경이 `.claude/skills/quizly-app-conventions/SKILL.md` 에 더한 높이 규칙 둘이다. 워킹트리의 UI diff 전부를 봤다.

| 파일 | 상태 |
| --- | --- |
| `src/shared/ui/badge/Badge.tsx` | 신규 |
| `src/shared/ui/badge/NotificationBadge.tsx` | 신규 |
| `src/shared/ui/badge/Badge.stories.tsx` | 신규 |
| `src/shared/ui/badge/notificationCount.ts`, `notificationCount.test.ts` | 신규. 순수 로직이라 화면 요소 없음 |
| `.claude/skills/quizly-app-conventions/SKILL.md` | 수정. 규칙 문서라 감사 대상 아님, 기준으로만 읽음 |

`src/shared/constants/theme.ts` 와 `scripts/build-tokens.mjs` 는 diff 에 없다. `npm run typecheck` 는 오류 0건이다. 코드는 고치지 않았다.

## 1. 고정 px

색과 숫자 리터럴을 두 방식으로 잡았다.

- `(padding|margin|gap|width|height|minWidth|minHeight|borderRadius|fontSize|lineHeight)[A-Za-z]*: [0-9]` 로 `src/shared/ui/badge/*.tsx` 를 훑으면 0줄이다.
- `#hex`, `rgb(` 로 `src/shared/ui/badge/*` 를 훑으면 0줄이다.

grep 에 안 걸리는 값도 눈으로 읽었다.

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Badge.tsx:23-35` | 색 전부 `COLORS.*` | pass |
| `Badge.tsx:42` | Large `SPACING["12"]`, `SPACING["4"]`, 글자 `TYPOGRAPHY["text-2sm"].semibold` (줄 높이 20). 28 = 20 + 4 + 4 | pass. `height` 를 쓰지 않아 글자 확대 때 안 잘린다 |
| `Badge.tsx:47-51` | Small `SPACING["8"]`, `SPACING["2"]`, `minHeight: SPACING["20"] + SPACING["2"]`. 줄 높이 16 + 2 + 2 = 20 이 22 로 채워진다 | pass. 규칙의 "SPACING 값의 합으로 쓰고 주석에 피그마 값" 을 지켰다 (45행 주석에 22). 리터럴 22 아님 |
| `Badge.tsx:69` | `RADIUS.sm`, 정렬 `"center"` | pass. 문자열 `"center"` 는 값이 아니라 정렬 키워드다 |
| `NotificationBadge.tsx:19-20` | Dot `width`, `height` 모두 `SPACING["8"]` | pass. 글자 없는 요소의 규칙에 해당한다. `height` 를 쓴 곳은 이 둘뿐이다 |
| `NotificationBadge.tsx:26-31` | Count `minWidth: SPACING["20"]`, 좌우 `SPACING["4"]`, 위아래 `SPACING["2"]`, `RADIUS.full` | pass. `height` 없이 16 + 2 + 2 = 20 이라 글자 확대에 따라 자란다 |
| `Badge.stories.tsx:25-32` | `gap`, `padding` 이 `SPACING["16"]` | pass |

예외로 본 항목은 없다. 모든 값이 `theme.ts` 를 거친다.

## 2. 화면 두 벌

없다.

- `Tablet`, `Phone`, `Mobile`, `Desktop` 이 붙은 파일명이나 컴포넌트명은 없다.
- `.ios.tsx`, `.android.tsx` 는 없다.
- `useBreakpoint`, `useWindowDimensions` 는 `src/shared/ui` 어디에도 없다. 태블릿과 폰이 같은 dp 로 그려진다. 폰 축소에서 바뀌는 배치가 없어서 갈릴 곳이 없다.
- 크기 `large`, `small` 은 기기가 아니라 놓이는 자리로 고르는 props 다. 컴포넌트 통째 교체 분기가 아니다.

## 3. 터치 타겟

해당 요소가 없다.

| 요소 | 파일:행 | minHeight/minWidth | 판정 |
| --- | --- | --- | --- |
| `Badge` | `Badge.tsx:56-65` | `View` 와 `Text` 뿐. `onPress` 없음 | 해당 없음 (누를 수 없는 요소, 계획 §0-6) |
| `NotificationBadge` | `NotificationBadge.tsx:8-15` | 같음 | 해당 없음 |

`Pressable`, `Touchable*`, `onPress` 를 `src/shared/ui` 에서 grep 한 결과가 0줄이다. 이번 diff 에 `theme.test.ts` 변경이 없어서 현재값 40 고정 테스트는 건드려지지 않았다.

신규 SKILL 규칙 "누를 수 있는 요소의 `minHeight` 는 피그마 높이와 터치 최소값 중 큰 쪽" 은 Badge 에 적용되지 않는다. 다음 Button(#19) 감사에서 처음 걸린다.

## 4. theme 생성물

`git diff -- src/shared/constants scripts` 가 0줄이다. `theme.ts` 는 손대지 않았다.

## Critical

없다.

참고로 Critical 은 아니지만 알려둘 것이 둘 있다.

1. `Badge.tsx:60` 의 `Text` 는 `numberOfLines={1}` 이고 바탕 `View` 에 `flexShrink` 가 없다. 부모가 가로 `row` 이고 라벨이 길면(예: 폰 360dp 폭에서 긴 문구) 배지가 줄지 않고 부모 밖으로 밀릴 수 있다. 이번 story 의 라벨은 "배지" 두 글자라 안 드러난다. 첫 소비처 화면에서 확인할 일이고 이 PR 의 결함은 아니다.
2. `NotificationBadge.tsx:25-32` 의 Count 는 글자 확대 시 `minWidth` 20 이 그대로라 한 자리 수가 세로로 긴 캡슐이 된다. 계획 §6-9 가 받아들인 모양이다.

## 사람이 눈으로 볼 것

코드로 못 거른 것이다. 태블릿 AVD `ifent_tab_a15` 와 폰 AVD 에서 본다. 폰 AVD 는 아직 없어서 생성이 선행이다 (CLAUDE.md 검증 환경). 계획 §5 의 기기 절과 같은 화면을 쓴다.

1. 태블릿과 폰 둘 다에서 Large 높이가 28, Small 이 22, Dot 이 8x8, Count "3" 이 20x20 인지. 허용 오차는 물리 픽셀 1개다.
2. Small 의 글자가 세로 가운데인지(위아래 3 씩). `minHeight` 와 `justifyContent: "center"` 가 기기에서도 같은 결과를 내는지는 웹 실측뿐이고 기기는 미실측이다.
3. 폰에서 `adb shell settings put system font_scale 1.3` 로 글자를 키웠을 때 Large, Small, Count 가 글자를 자르지 않고 한 줄로 자라는지. Count "3" 이 세로 캡슐이 되는 것은 받아들인 모양이다. 끝나면 `font_scale` 을 `1.0` 으로 되돌린다.
4. 폰 폭에서 Variants story 한 행(5개 배지, gap 16)이 화면 가로에 들어오는지. 계산상 대략 Large 48 x 5 + 16 x 4 + 패딩 32 = 336 이라 360dp 폰에서 여유가 작다. 이 story 는 Chromatic 1200 폭 한 장만 찍으므로 폰 폭은 스냅샷에 없다.
5. Solid Cautionary 의 글자색이 `COLORS.static.black` 인 것을 피그마와 나란히 본다. 시각 판단이라 이 감사의 판정이 아니다.
