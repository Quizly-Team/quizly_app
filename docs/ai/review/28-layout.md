---
id: 28
verdict: pass
---

## 감사 범위

브랜치 `feat/#28`, 기준 `origin/dev` 0fc9e4d. 정의는 워킹트리의 `.claude/skills/quizly-app-conventions/SKILL.md` 123행, 159행과 `.claude/agents/layout-auditor.md` 55행, 85행을 따랐다.

본 파일.

- `src/shared/ui/checkbox/Checkbox.tsx` (신규)
- `src/shared/ui/checkbox/Checkbox.stories.tsx` (신규)
- `src/shared/layout/touchSlop.ts`, `touchSlop.test.ts` (옮김. 옛 경로 `src/shared/ui/button/` 두 파일은 삭제)
- `src/shared/ui/button/Button.tsx` (import 경로 한 줄)
- `src/shared/ui/icon/Icon.tsx` (`ICON_SIZE` 에 12 와 주석 한 줄)
- `.claude/skills/quizly-app-conventions/SKILL.md` 123행, `.claude/agents/layout-auditor.md` 55행 (번짐 목록에 Checkbox 추가)

화면(`src/app/`)에 Checkbox 를 놓은 곳이 없다. `grep -rln Checkbox src` 결과가 Checkbox 두 파일, `Icon.tsx` 주석, `touchSlop.ts` 주석뿐이다. 그래서 "번진 터치 영역을 놓는 쪽" 검사(자르는 조상, 덮는 형제, 네이티브 부모)는 걸릴 대상이 없다.

## 1. 고정 px

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Checkbox.tsx:22` | `STROKE = 1.5` | 예외. 피그마 stroke 1.5 이고 두께 토큰이 없다. 상수로 이름을 달고 이유를 주석에 적었다 |
| `Checkbox.tsx:49` | `boxSize(..., 16)` | 통과. 아이콘 크기이고 `ICON_SIZE` 타입(`(typeof ICON_SIZE)[number]`)이 값을 막는다. 16 은 목록에 있다 |
| `Checkbox.tsx:51` | `boxSize(..., 12)` | 통과. 이 PR 이 `ICON_SIZE` 에 12 를 더했다 (Q1 (a)). 타입이 목록 밖 값을 막으므로 리터럴이 아니다 |
| `Checkbox.tsx:49, 51` | `SPACING["16"] + SPACING["2"]`, `SPACING["12"] + SPACING["2"]` | 통과. 네모 18, 14 를 토큰 합으로 만들고 주석에 피그마 값이 있다. `SPACING` 의 `2, 12, 16, 20, 24` 키 존재 확인 |
| `Checkbox.tsx` 색 | `c.static.white`, `c.gray.disable`, `c.line.strong`, `c.line.normal`, `c.fill.disable`, `c.primary.normal` | 통과. 전부 `themed` 를 거친다. hex 리터럴 없음 |
| `Checkbox.tsx` 라운딩 | `RADIUS.xs` (4) | 통과 |
| `Checkbox.stories.tsx` | `gap`, `padding` 은 `SPACING` | 통과 |
| `touchSlop.ts:5` | `Math.max(0, ...)` 의 `0`, `/ 2` | 예외. 하한 0 과 양쪽 반분이다 |

## 2. 화면 두 벌

없다. `checkbox` 폴더에 `Tablet`, `Phone`, `Mobile`, `Desktop`, `useBreakpoint` 가 없다. `src/` 에 `.ios.tsx`, `.android.tsx` 가 없다. 태블릿과 폰에서 같은 dp 로 그린다.

## 3. 터치 타겟

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| Checkbox Medium `Pressable` | `Checkbox.tsx:65` (`hitSlop` 은 71행), 크기 `:49` | 24x24 (`SPACING["24"]`) | `touchSlop(24)` = 8, 사방 | 놓은 화면이 없어 해당 없음 | 40x40 | 통과. 토큰 40 과 같다 |
| Checkbox Small `Pressable` | `Checkbox.tsx:65` (`hitSlop` 은 71행), 크기 `:51` | 20x20 (`SPACING["20"]`) | `touchSlop(20)` = 10, 사방 | 놓은 화면이 없어 해당 없음 | 40x40 | 통과. 토큰 40 과 같다 |

- `hitSlop` 이 숫자 리터럴이 아니라 `touchSlop(frame)` 에서 나온다. 숫자 하나라 네 변이 같다.
- `touchSlop` 이동은 import 한 줄과 주석 한 줄(출처에 Checkbox)만 바뀌었다. 함수 본문과 테스트 기대값은 옛 파일과 같다 (`diff` 로 확인). 테스트 수가 그대로다.
- `theme.ts`, `theme.test.ts` 는 이 diff 에 없다. 현재값 고정 테스트는 약화되거나 삭제되지 않았다.
- 터치 최소값이 40 이라 44(HIG), 48(Material) 미만인 미결은 그대로다. 이 PR 이 키우거나 악화시키지 않는다.
- story 는 터치를 재지 않으므로 이 검사에서 뺐다. 참고로 story 의 칸 간격 40 은 번짐 합(Medium 16, Small 20)보다 커서 겹치지 않는다.
- SKILL 123행의 번짐 문구는 Medium 사방 8, Small 사방 10 으로 위 계산과 일치한다. auditor 55행에도 Checkbox 가 들어갔다.

## 4. theme 생성물

`src/shared/constants/theme.ts` 가 diff 에 없다 (`git diff origin/dev --stat -- src/shared/constants scripts` 출력 없음). 해당 없음.

## Critical

없다.

## 사람이 눈으로 볼 것

1. 태블릿 AVD 와 폰 AVD 에서 Checkbox Medium 과 Small 의 보이는 크기가 24, 20 이고 터치가 40x40 로 잡히는지. 칸 바깥 8, 10 지점을 눌러 `onPress` 가 도는지 (폰 AVD 는 아직 없어 생성이 선행이다).
2. 이 PR 은 Checkbox 를 화면에 놓지 않는다. 이후 화면 PR 이 줄 간격 14 로 쌓으면 위아래 번짐 2 겹침 띠를 뒤 줄이 가져간다. 그 PR 의 auditor 가 본다 (`docs/ai/plan/28.md` §6-5).
3. 이후 화면 PR 이 `ScrollView` 의 가장자리나 `overflow: "hidden"` 카드의 안쪽 모서리에 Checkbox 를 붙이면 번진 8, 10 이 잘린다. 네이티브 헤더의 `headerLeft`, `headerRight` 자리에 바로 놓으면 번짐만큼 패딩을 준 `View` 가 필요하다.
4. Chromatic 의 light, dark 스냅샷에서 비활성 세 칸(면, 선, 표시)과 `Foundations/Icons` 의 12 열을 피그마와 나란히 본다 (색 바인딩은 코드로 못 거른다).
