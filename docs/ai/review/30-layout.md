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

---

# 개정 3 감사

기준은 `git diff HEAD` (브랜치 `feat/#30`, 머지 `b51f4ff` 위의 워킹트리) 와 `docs/ai/plan/30.md` 개정 3 (2307행부터). 터치 타겟은 워킹트리의 `CLAUDE.md` 77행, `.claude/skills/quizly-app-conventions/SKILL.md` 75행, 123행, 159행, `.claude/agents/layout-auditor.md` 55행, 57행으로 판정했다. 위 "감사 범위" 에서 말한 40 기준 (`LAYOUT["touch-min"]`) 은 #37 머지로 낡았고 아래가 정본이다. 위 1회차 절의 터치 값 (4, 8) 은 이 절의 값으로 대체된다.

## 감사 범위 (개정 3)

| 파일 | 상태 | 비고 |
| --- | --- | --- |
| `src/shared/ui/switch/Switch.tsx` | 수정 (+69 -19) | 화면 변경 본체. 움직임, 트랙 색 섞기, `direction: "ltr"` |
| `src/shared/ui/switch/Switch.stories.tsx` | 수정 | story 라 터치 검사 제외. 고정 px 만 봤다 |
| `.storybook/main.ts`, `package.json`, `package-lock.json` | 수정 | `@storybook/addon-docs` 추가. 화면 아님 |
| `.claude/skills/quizly-app-conventions/SKILL.md`, `.claude/agents/layout-auditor.md` | 수정 | 번짐 목록에 Switch 추가. 지시문 변경 |

`src/shared/constants/theme.ts`, `theme.test.ts`, `src/shared/layout/`, `scripts/` 는 diff 에 없다. `docs/ai/plan/31.md`, `36.md`, `plan-critique/31.md`, `36.md` 는 다른 작업이라 보지 않았다.

## 1. 고정 px (개정 3)

diff 의 추가 줄에서 숫자 리터럴, hex, rgba 를 훑었다.

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Switch.tsx:25` | `MOTION` duration 250, `Easing.inOut(Easing.sin)` | 예외. 간격, 크기, 색이 아니라 시간과 곡선이고 Android 기본 스위치 소스 값을 옮겼다. 출처를 주석에 적었다 (`plan/30.md` V-1) |
| `Switch.tsx:22` | `THUMB_SHADOW` 0, 1, 3 | 예외. 1회차와 같고 사람 결정 Q1 (a) |
| `Switch.tsx:50` | `travel: width - height` | 통과. 토큰 합에서 나온 값의 차이이고 리터럴이 없다 |
| `Switch.tsx:112-120` | `inputRange: [0, 1]`, `outputRange: [0, sized.travel]` | 예외. 진행 값의 끝점 0, 1 이다 |
| `Switch.tsx:30-33` | `c.fill.strong`, `c.primary.normal`, `c.fill.disable` | 통과. `themed` 로 꺼낸 토큰이고 hex 직접 사용 없음 |
| `Switch.tsx:61-63` | `SPACING["48"] + ["4"]`, `["32"]`, `["24"]`, `["40"]`, `["16"] + ["2"]` | 통과. 1회차 그대로다 |
| `Switch.tsx:144` | `direction: "ltr"` | 통과. 숫자나 색이 아니다. RTL 에서 `translateX` 가 뒤집히지 않아 손잡이가 트랙 밖으로 나가는 것을 막는 고정이다 |
| `Switch.stories.tsx:73-78` | `args`, `argTypes` | 통과. 숫자 리터럴 없음. 간격은 기존 `styles` 의 `SPACING` |

hex, rgba, `padding`, `margin`, `gap`, `fontSize`, `width`, `height` 에 숫자를 직접 쓴 추가 줄은 없다.

## 2. 화면 두 벌 (개정 3)

없다. 이름에 `Tablet`, `Phone`, `Mobile`, `Desktop` 이 붙은 것과 `.ios.tsx`, `.android.tsx` 가 없다. `useBreakpoint` 를 쓰지 않는다. 움직임 코드 하나가 두 OS 에서 같다 (`Platform.OS` 분기 없음). 크기 분기는 `size` prop 뿐이다.

## 3. 터치 타겟 (개정 3)

`touchSlop(size)` = `max(0, (TOUCH_MIN - size) / 2)`, `TOUCH_MIN` 은 `Platform.OS` 가 `android` 면 48, 아니면 44 (`slop.ts`, `touchSlop.ts`). `theme.ts` 의 `PLATFORM` 은 iOS 44, Android 48 이고 `theme.test.ts` 는 diff 에 없다 (단언 약화, 삭제 없음). `LAYOUT["touch-min"]` 40 을 쓰는 코드는 Switch 에 없다.

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| Switch Medium (`AnimatedPressable`) | `Switch.tsx:44-50`, `126-138`, `61` | 52 x 32 | iOS 위아래 6, 양옆 0. Android 위아래 8, 양옆 0. 전부 `touchSlop` 계산 | 없음 (아래) | iOS 52 x 44, Android 52 x 48 | 통과 |
| Switch Small (`AnimatedPressable`) | `Switch.tsx:44-50`, `126-138`, `63` | 40 x 24 | iOS 위아래 10, 양옆 2. Android 위아래 12, 양옆 4. 전부 `touchSlop` 계산 | 없음 (아래) | iOS 44 x 44, Android 48 x 48 | 통과 |

- 번짐 값은 계획 V-7 표와 SKILL 123행, auditor 55행에 더한 구절 (Medium 위아래 6, 8, Small 위아래 10, 12 와 양옆 2, 4) 과 일치한다. 숫자를 박은 `hitSlop` 은 없다 (`Switch.tsx:48`).
- `hitSlop` 은 움직이지 않는 트랙 (`AnimatedPressable`) 에 있다. 움직이는 것은 안쪽 칸의 `transform` 이라 터치 영역이 손잡이를 따라 움직이지 않는다.
- 트랙에 `overflow: "hidden"` 이 없다 (`styles.track` 은 `flexDirection`, `borderRadius`, `direction` 뿐). 번짐이 트랙 안쪽에서 잘리지 않는다.
- 자르는 조상, 덮는 형제: `ui/switch` 를 import 하는 곳은 `Switch.stories.tsx` 뿐이다 (`grep` 확인). 화면이나 다른 컴포넌트에 놓이지 않았다. story 는 터치 검사에서 제외한다. 참고로 `Interactive` 는 Switch 하나를 `padding` 16 의 `stack` 에 둔다. 가장 큰 번짐 12 (Small, Android) 보다 커서 둘러싼 상자 밖으로 번지지 않는다. `Variants` 는 1회차와 같고 행 간 gap 24 가 번짐 합 (Medium 아래 8 과 Small 위 12 = 20, Android) 보다 커서 겹치지 않는다.
- 앞으로 Switch 를 화면에 놓는 PR 이 `overflow: "hidden"` 조상, 스크롤 상자 경계, 뒤 형제, 네이티브 헤더 부모를 다시 본다. 네이티브 헤더 부모에 바로 놓으면 번짐이 잘려 Medium 은 52 x 32, Small 은 40 x 24 로 줄어든다.

## 4. theme 생성물 (개정 3)

`src/shared/constants/theme.ts`, `scripts/build-tokens.mjs` 는 diff 에 없다. 해당 없음.

## Critical (개정 3)

없다.

## 사람이 눈으로 볼 것 (개정 3)

1. 태블릿 AVD 와 폰 AVD 에서 Medium, Small 을 눌러 손잡이가 오른쪽 끝, 왼쪽 끝으로 가는지, 트랙 색이 끔에서 켬으로 섞이는지 본다. 끝 자리 여백은 Medium 4, Small 3 으로 좌우 대칭이어야 한다. 폰 AVD 는 아직 없다 (`CLAUDE.md` 검증 환경).
2. 계획 V-5 (§5 기기 6). Android 에서 움직이는 중에 같은 뷰가 다시 커밋되면 트랙 색이 한 프레임 시작 색으로 튈 수 있다. 빠르게 두 번 누른 녹화에서 트랙 한 점의 색을 프레임마다 읽는다. 튀면 코드로 못 거른 것이라 영상과 함께 올린다.
3. 터치 영역 실측. Android 는 Medium 위아래 8 (52 x 48), Small 사방 12, 4 (48 x 48). iOS 는 Medium 위아래 6 (52 x 44), Small 10, 2 (44 x 44) 가 되는지 기기에서 번진 자리를 눌러 확인한다. 번진 자리에서 토글되고 바로 밖에서는 안 된다.
4. 시스템 동작 줄이기를 켜고 눌러 움직임 없이 바로 바뀌는지 본다 (iOS 동작 줄이기, Android 애니메이션 삭제).
5. 문서 방향이 RTL 일 때 손잡이가 트랙 밖으로 나가지 않는지 본다 (`direction: "ltr"` 의 효과). 앱 글자가 한국어뿐이라 우선순위는 낮다.
6. Storybook 에서 `Interactive` 를 눌러 보고 Controls (`size`, `disabled`) 와 Docs 페이지의 설명이 나오는지, Chromatic `Variants` 라이트, 다크 스냅샷이 1회차와 같은지 본다 (계획 V-4 는 PNG 바이트까지 같다고 적었다).

---

# 개정 3 추가 감사 (story 구조)

기준은 `git diff HEAD` 의 워킹트리와 `docs/ai/plan/30.md` "개정 3 추가: story 구조" (3339행부터, 사람 결정 Q6 (a), Q7 (b)). story 는 터치를 재지 않으므로 터치 검사에서 뺐고 고정 px, 화면 두 벌, theme 우회만 봤다.

## 감사 범위 (개정 3 추가)

| 파일 | 비고 |
| --- | --- |
| `src/shared/ui/switch/Switch.stories.tsx` | 본체. meta 에 `component`, args, decorator. 상태 story 여덟 (`Default`, `Active`, `Small`, `Disabled`, `DisabledActive`, `SmallActive`, `SmallDisabled`, `SmallDisabledActive`), 마지막 `Interactive`, 격자 `Variants` 삭제 |
| `.claude/skills/quizly-app-conventions/SKILL.md` | story 규칙 글. 지시문 변경이라 화면 아님 |

`src/app/index.tsx` 는 QA 의 임시 견본이라 범위 밖이다 (지시). `Switch.tsx` 는 앞 절 이후 달라지지 않았다 (`hitSlop` 48행, `direction: "ltr"` 144행, `touchSlop` 호출 45, 46행이 같다). `theme.ts`, `theme.test.ts`, `src/shared/layout/`, `scripts/` 는 diff 에 없다.

## 1. 고정 px (개정 3 추가)

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Switch.stories.tsx:29-31` | `canvas: { padding: SPACING["16"] }` | 통과. 토큰이다. 옛 `stack` 의 `gap`, `row` 는 격자와 함께 사라졌다 |
| `Switch.stories.tsx:38-46` | args `checked`, `size`, `disabled`, `accessibilityLabel`, `onPress: fn()`, `options: ["medium", "small"]` | 통과. 숫자, hex, rgba 없음. 문자열 `"medium"`, `"small"` 은 `SwitchSize` 의 값이고 크기 수치가 아니다 |

`padding`, `margin`, `gap`, `width`, `height`, `fontSize` 에 숫자를 직접 쓴 줄과 hex, rgba 는 이 파일에 없다. 숫자 리터럴은 설명 글 속 `iOS 44, Android 48` 뿐이고 산문이다.

## 2. 화면 두 벌 (개정 3 추가)

없다. 이름에 `Tablet`, `Phone`, `Mobile`, `Desktop` 이 붙은 것과 `.ios.tsx`, `.android.tsx` 가 없다. `useBreakpoint` 도 `Platform.OS` 분기도 없다. story 는 크기와 상태를 args 로만 가르고 같은 `Switch` 하나를 그린다. story 이름 `Small` 은 피그마 Size 값이지 폰 화면이 아니다.

## 3. theme 우회 (개정 3 추가)

색, 간격, 라운딩, 글자 크기를 `theme.ts` 밖에서 만든 곳이 없다. story 의 유일한 스타일이 `SPACING["16"]` 이다. `fn` 은 `storybook/test` 에서 가져오고 (새 의존성 없음, `storybook` 이 내보낸다) `onPress` 만 Actions 에 찍는다. `theme.ts` 는 diff 에 없어 생성물 직접 수정도 없다.

## 4. 터치 타겟 (참고)

story 라 재지 않았다. 다만 상태 story 는 args 가 고정이라 눌러도 모양이 안 바뀌고 `Interactive` 만 바뀐다. decorator `canvas` 의 padding 16 이 가장 큰 번짐 12 (Small, Android) 보다 커서 둘러싼 상자 밖으로 번지는 일이 없다. 앞 절의 Switch 터치 판정 (Medium iOS 52 x 44, Android 52 x 48. Small iOS 44 x 44, Android 48 x 48) 은 그대로다. `src/app/index.tsx` 가 Switch 를 import 하지만 임시 견본이라 보지 않았다. 실제 화면에 놓는 PR 이 `overflow: "hidden"` 조상, 스크롤 상자 경계, 뒤 형제, 네이티브 헤더 부모를 다시 본다.

## Critical (개정 3 추가)

없다.

## 사람이 눈으로 볼 것 (개정 3 추가)

1. Chromatic 에서 상태 story 여덟 (`Default` 에서 `SmallDisabledActive`) 의 라이트, 다크 스냅샷이 피그마 variant 여덟과 모양이 같은지 본다. 격자와 달리 story 마다 `canvas` padding 16 안에 하나만 그려지므로 스냅샷 크기가 달라진다. 이것은 기준선 변경이라 의도한 변경으로 Accept 하는 대상이다. 다크에서 비활성 손잡이와 그림자 투명 쪽 구분은 앞 절 3번과 같다.
2. Storybook 에서 `Interactive` 가 `Default` 와 같은 모양으로 시작하고 누르면 움직이는지, Controls 에서 `checked` 가 빠지고 `size`, `disabled` 만 남는지 본다. 상태 story 를 눌러도 모양이 바뀌지 않고 Actions 에 `onPress` 가 찍히는지 본다.
3. Docs 페이지 맨 위에 `Default` 와 props 전체의 Controls 표가 나오고, "피그마 세트 설명" 의 Touch Area 문장이 읽히는지 본다.
4. 앞 절 사람이 눈으로 볼 것 1에서 5는 `Switch.tsx` 가 같아 그대로 남는다 (폰 AVD 는 아직 없다).

---

# 개정 3 추가 3 감사 (크기마다 story, 최종)

기준은 `git diff HEAD` 의 워킹트리와 `docs/ai/plan/30.md` "개정 3 추가 3: 크기마다 story" (3983행부터, 2026-12-07 사람 결정). story 는 터치를 재지 않으므로 터치 검사에서 뺐고 고정 px, 화면 두 벌, theme 우회만 봤다. 이 절이 story 구조의 최종 감사이고 앞의 "개정 3 추가 감사" 가 본 상태별 story 여덟은 사라졌다.

## 감사 범위 (개정 3 추가 3)

| 파일 | 비고 |
| --- | --- |
| `src/shared/ui/switch/Switch.stories.tsx` | 본체. story 는 `Medium`, `Small` 둘. meta 의 `render` 가 `useArgs` 로 Controls 와 같이 켜고 끈다. `Toggle` 이 state 를 쥔다 |
| `.claude/skills/quizly-app-conventions/SKILL.md` | story 규칙 두 줄 (157, 158행). 지시문 변경이라 화면 아님 |

`Switch.tsx`, `theme.ts`, `theme.test.ts`, `src/shared/layout/`, `scripts/` 는 `git diff HEAD` 에 없다 (`Switch.tsx` 의 `hitSlop` 48행, `direction: "ltr"` 144행은 앞 절과 같다). `docs/ai/` 변경은 문서라 범위 밖이다.

## 1. 고정 px (개정 3 추가 3)

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Switch.stories.tsx:30-32` | `canvas: { padding: SPACING["16"] }` | 통과. 토큰이다 |
| `Switch.stories.tsx:59-66` | args `checked`, `disabled`, `accessibilityLabel`, `onPress: fn()`, `argTypes: { size: { table: { disable: true } } }` | 통과. 숫자, hex, rgba 없음 |
| `Switch.stories.tsx:86, 88` | `size: "medium"`, `size: "small"` | 통과. `SwitchSize` 의 값이고 크기 수치가 아니다 |

`padding`, `margin`, `gap`, `width`, `height`, `fontSize` 에 숫자를 직접 쓴 줄과 hex, rgba 는 없다. 숫자는 설명 글 속 `iOS 44, Android 48` 뿐이고 산문이다.

## 2. 화면 두 벌 (개정 3 추가 3)

없다. `Tablet`, `Phone`, `Mobile`, `Desktop` 이 붙은 이름과 `.ios.tsx`, `.android.tsx` 가 없다. `useBreakpoint` 도 `Platform.OS` 분기도 없다. story 둘은 같은 `Switch` 를 `size` args 만 달리 그린다. 이름 `Small` 은 피그마 Size 값이지 폰 화면이 아니다.

## 3. theme 우회 (개정 3 추가 3)

없다. 스타일은 `SPACING["16"]` 하나이고 색, 라운딩, 글자 크기를 이 파일에서 만들지 않는다. `fn` (`storybook/test`) 과 `useArgs` (`storybook/preview-api`) 는 `storybook` 패키지가 내보내므로 새 의존성이 아니다. `theme.ts` 는 diff 에 없어 생성물 직접 수정도 없다.

## 4. 터치 타겟 (참고)

story 라 재지 않았다. `canvas` padding 16 이 가장 큰 번짐 12 (Small, Android) 보다 커서 번진 영역이 둘러싼 상자에서 잘리지 않는다. `Switch.tsx` 가 같아 앞 절 판정 (Medium iOS 52 x 44, Android 52 x 48. Small iOS 44 x 44, Android 48 x 48) 이 그대로다. 이 PR 에서 `Switch` 를 import 하는 곳은 story 뿐이다.

## Critical (개정 3 추가 3)

없다.

## 사람이 눈으로 볼 것 (개정 3 추가 3)

1. Chromatic 이 이제 `Medium`, `Small` 의 처음 모양 (끔, 활성) 두 장 x 라이트, 다크만 찍는다. 켬, 비활성, 비활성 켬은 스냅샷에 없어 그 모양이 바뀌어도 Chromatic 이 못 잡는다. 사람이 정한 구조라 위반은 아니지만 회귀 감시가 줄었다 (계획 추가 2 비평 p1 이 같은 점을 짚었다). 켬, 비활성 모양은 기기나 Storybook 에서 사람이 본다.
2. 이전 격자 story 와 상태별 story 의 Chromatic 기준선이 사라진다. 사라진 story 는 의도한 변경으로 Accept 한다.
3. Storybook 에서 `Medium`, `Small` 을 눌러 켜고 끄고, Controls 의 `checked` 가 같이 바뀌는지, Controls 에서 `checked`, `disabled` 를 바꾸면 그림이 따라가는지 본다. `size` 가 Controls 표에 없어야 한다. Docs 의 Stories 칸에서도 눌러서 바뀌어야 한다.
4. 앞 절의 기기 확인 항목 (손잡이 자리, V-5 트랙 색 튐, 번진 터치 영역, 동작 줄이기, RTL) 은 `Switch.tsx` 가 같아 그대로 남는다. 폰 AVD 는 아직 없다.
