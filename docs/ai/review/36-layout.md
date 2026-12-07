---
id: 36
verdict: pass
---

## 감사 범위

기준은 `git diff origin/dev` (브랜치 `feat/#36`, 기준 `76b8b68`), 미추적 새 파일, 승인된 `docs/ai/plan/36.md` (3회차 움직임, 6, 7, 8회차 story 구조) 다. `docs/ai/plan/31.md` 는 범위 밖이라 보지 않았다.

UI 에 닿는 파일:

- 컴포넌트: `Accordion.tsx`, `Callout.tsx`, `Checkbox.tsx`, `Icon.tsx` (선 속성 두 개 전달), `Switch.tsx` (`useReduceMotion` 을 `src/shared/lib/` 로 옮김, 그 밖의 변경 없음)
- 새 공용: `src/shared/lib/expand.ts`, `src/shared/lib/useReduceMotion.ts`
- story (터치 검사 대상 아님, 고정 px 와 두 벌만 봄): `Accordion`, `Badge`, `Button`, `Callout`, `Checkbox`, `Switch` 의 `.stories.tsx`, 새 `IconButton.stories.tsx`, `NotificationBadge.stories.tsx`

`src/app/` 은 diff 가 없다 (`index.tsx` 는 `Text` 하나). 현재 `Accordion`, `Callout`, `Checkbox` 를 import 하는 화면이 없고 story 뿐이다. 그래서 아래 터치 계산은 "화면에 놓였을 때" 의 값이다. 기기와 Chromatic 은 보지 않았다. 코드 읽기와 grep 으로만 판정했다.

## 1. 고정 px

diff 의 `+` 줄과 새 파일 전체에서 `padding`, `margin`, `gap`, `borderRadius`, `fontSize`, `width`, `height`, `top`, `left`, `right`, `bottom`, `minWidth`, `minHeight` 뒤에 숫자 리터럴이 붙은 줄은 0건이다. `#` 색 문자열, `rgb(` 도 0건이다. 눈으로 확인한 숫자 리터럴은 아래 넷이고 모두 예외다.

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Checkbox.tsx:29` 근처 `MOTION` | `from: 0.6`, 350, 150, 50 (ms), `Easing.bezier(...)` | 예외. 간격, 크기 토큰이 아니라 MaterialCheckBox 소스의 움직임 값이다 (사람 결정) |
| `Checkbox.tsx` `CHECK_LENGTH` | `16 * Math.SQRT2` | 예외. lucide check 경로의 길이 (24 viewBox 안의 단위) 이고 화면 px 가 아니다 |
| `expand.ts:4` `EXPAND_SPRING` | stiffness 400, damping 40, mass 1 | 예외. Compose 용수철 값 (사람 결정) |
| `expand.ts:8` | `outputRange: [0, height]` | 예외. 0 은 접힌 끝이고 `height` 는 `onLayout` 으로 잰 값이다. 박은 px 가 아니다 |

간격과 크기는 모두 `SPACING`, `RADIUS`, `LAYOUT` 을 거친다 (`Checkbox` 의 `SPACING["16"] + SPACING["2"]` 같은 합은 이전 diff 에서 온 기존 줄). story 의 둘레도 `SPACING["32"]`, `LAYOUT["readable-max"]` 다.

## 2. 화면 두 벌

없다. `Tablet`, `Phone`, `Mobile`, `Desktop` 이 붙은 파일과 컴포넌트가 없고 `.ios.tsx`, `.android.tsx` 도 없다. `useBreakpoint`, `Platform.` 분기가 이 diff 의 `+` 줄에 없다. 태블릿과 폰이 같은 코드다.

폭과 높이가 사이즈에 따라 달라지는 곳은 둘이고 둘 다 재서 쓴다. Accordion 내용 높이는 내용의 `onLayout` (`Accordion.tsx:handleLayout`), Callout 높이는 상자의 `onLayout` (`Callout.tsx` 의 `box`) 이다. 폰 폭에서 글이 더 줄바꿈되어 높이가 늘어도 재어 둔 값을 따라간다. 박힌 높이가 없다.

## 3. 터치 타겟

터치 영역은 보이는 크기에 `hitSlop` 을 양쪽으로 더한 값이고 `TOUCH_MIN` 은 iOS 44, Android 48 이다 (`touchSlop.ts`). 표는 iOS, Android 순이다.

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| Checkbox Medium | `Checkbox.tsx` `SIZES.medium` | 칸 24 (Pressable 의 `frame`) | 사방 10, 12 (`touchSlop(frame)`) | 없음 | 44x44, 48x48. 움직임 중에도 같음 | 통과 |
| Checkbox Small | `Checkbox.tsx` `SIZES.small` | 칸 20 | 사방 12, 14 | 없음 | 44x44, 48x48. 움직임 중에도 같음 | 통과 |
| Accordion 머리 줄 | `Accordion.tsx` `header` | `minHeight` 56 또는 66, 폭 전체 | 없음 | 내용 상자가 뒤 형제 | 56 또는 66 이상 | 통과. `Pressable` 의 `style` 과 `hitSlop` 은 diff 에서 안 바뀌었고 `onPress` 만 `handleToggle` 로 바뀜 |
| Callout 닫기 (IconButton Ghost Medium) | `Callout.tsx` | 원 32, 자리 20 | 사방 6, 8 | 접는 동안 감싼 `Animated.View` 가 `overflow: hidden` | 44x44, 48x48 (`isClosing` 전). 접는 중에는 `handleClose` 가 다시 누름을 무시 | 통과 (아래) |
| Callout 링크 (Button Text Small) | `Callout.tsx` | 높이 32 | 위아래 6, 8 | 같음 | 높이 44, 48 (`isClosing` 전) | 통과 (아래) |

### Checkbox 칸 크기가 움직임 동안 바뀌어 누르는 범위가 줄지 않는가

줄지 않는다. 누르는 요소는 바깥 `Pressable` 하나이고 크기가 `sized.frame` (24 또는 20) 으로 고정이다. 움직이는 것은 안쪽 `Animated.View` 둘의 `opacity` 와 `transform: scale` (0.6 에서 1) 뿐이다. `transform` 은 레이아웃을 바꾸지 않고 `Pressable` 의 영역도 바꾸지 않는다. 안쪽 둘은 누르는 요소가 아니다. 켬 겹은 `position: absolute` 라 `Pressable` 의 자리를 키우지 않는다. 빈 칸 겹은 `sized.box` 고정 크기다. `hitSlop` 은 `touchSlop(frame)` 에서 오고 숫자를 박지 않았다. 켜는 350ms 동안에도 44x44 (iOS), 48x48 (Android) 가 그대로다.

### Accordion 펼침과 접힘 중 안쪽 번진 터치

감싼 `Animated.View` 는 `isMoving` 일 때만 `overflow: "hidden"` 이고 높이를 묶는다 (`Accordion.tsx` 의 `style={isMoving && expandStyle(...)}`). 쉬는 동안 (펼침, 접힘) 은 스타일이 `false` 라 아무것도 자르지 않는다. 승인된 계획 (Step 0-5 의 표) 과 같다.

움직이는 동안 자르는 면은 내용 상자 `styles.body` 의 바깥 테두리다. 이 상자의 패딩은 왼쪽 20, 오른쪽 16, 아래 16 (Medium) 또는 20 (Large) 이고 **위는 0** 이다.

- 왼쪽, 오른쪽, 아래: 현재 번짐의 최댓값 (Ghost Small 이 자리에서 16, Checkbox Small 14) 이 패딩 안에 든다. Ghost Small 의 자리에서 16 은 Medium 의 아래 16 과 같아 딱 맞는다. 잘리지 않는다.
- 위: 패딩이 0 이라 **움직이는 동안만** 내용의 맨 위 줄에 있는 번진 요소가 위쪽 번짐을 잃는다. 쉬는 동안은 풀려 있다.

맨 위 줄에 번진 요소를 둔 경우 움직이는 동안 줄어드는 높이는 아래와 같다 (보이는 크기 + 남는 번짐. 위로 번진 만큼과 Ghost 는 자리 밖으로 나온 원까지 잘림).

| 맨 위 줄 요소 | iOS 터치 높이 (원래 44 이상) | Android 터치 높이 (원래 48 이상) |
| --- | --- | --- |
| Button Small | 38 | 40 |
| Button Medium | 42 | 44 |
| IconButton Small, Medium | 38, 42 | 40, 44 |
| Ghost Small, Medium, Large | 30, 32, 34 | 32, 34, 36 |
| Checkbox Medium, Small | 34, 32 | 36, 34 |

폭은 좌우 패딩 안이라 그대로다. 이 구간은 눌러 펼치고 접는 약 0.35초 (눈에 보이는 움직임) 에서 끝 알림까지 약 0.65초 사이다 (계획 §6 의 설명). 그 뒤 `setIsMoving(false)` 로 풀려 44, 48 을 되찾는다.

판정은 **통과, Minor**. 이유:

1. 지금 `Accordion` 안에 번진 요소를 둔 화면이 없다 (story 의 `children` 은 글 하나, `src/app/` 에 없음).
2. 깨지는 것은 움직이는 짧은 구간이고 맨 위 줄의 요소뿐이다. 그 구간의 맨 위 줄은 시각적으로도 처음에 잘려 있다 (높이를 아래 끝부터 드러낸다).
3. 계획이 이미 이 구간을 정하고 SKILL `## 움직임` 에 "움직이는 동안만 높이를 묶고 자른다" 로 적었다.

화면에서 내용 맨 위 줄에 Button Small 이나 Checkbox 를 두는 diff 가 생기면 그때 다시 지적한다. 고치는 길은 내용 상자에 `paddingTop` 을 번짐 최댓값 (iOS 14 와 Android 16, Ghost Small 의 자리 기준) 이상으로 주는 것인데 피그마 모양이 바뀌므로 지금은 제안하지 않는다.

### Callout 이 접히는 동안 링크와 닫기

`Callout.tsx` 는 쉬는 동안 바깥 `Animated.View` 의 스타일이 `false` 라 `overflow` 가 없다 (기존 Step 0-4 주석 "번진 터치는 패딩 안" 이 그대로 맞다). `isClosing` 이 된 뒤에만 높이를 상자 높이에서 0 으로 줄이고 `overflow: hidden`, `justifyContent: flex-end` 다.

- 시작 프레임: 자르는 면이 상자 테두리와 같다. 닫기 터치는 상자 위, 오른쪽 끝에서 4 (iOS), 2 (Android) 안쪽이고 링크 터치는 아래 끝에서 10, 8 안쪽이다 (패딩 16 안, `docs/ai/review/37-layout.md` 계산). 처음에는 잘리지 않는다.
- 닫기: 접는 중에는 `handleClose` 가 `isClosing` 이면 바로 돌아간다. 이미 접는 중이라 다시 눌려도 `onClose` 가 두 번 가지 않는다. 계획과 같다. 터치 영역이 줄어드는 문제가 아니라 일부러 무시하는 것이다.
- 링크: `onLinkPress` 에는 `isClosing` 막이 없다. 아래 끝에 붙어 접히므로 (`flex-end`) 링크는 마지막까지 남아 있고 약 0.35초 동안 눌리면 `onLinkPress` 가 간다. 터치 크기는 상자 아래 끝이 그대로라 줄지 않는다. 의도된 동작인지는 코드만으로 모르겠다. 아래 "사람이 눈으로 볼 것" 3 에 넣었다. 고정 사이즈 문제는 아니다.
- 위쪽 줄 (제목, 닫기) 이 먼저 잘린다. 이미 닫는 중이라 영향 없다.

## 4. theme 생성물

`git diff origin/dev --stat -- src/shared/constants scripts` 가 비었다. `theme.ts`, `scripts/build-tokens.mjs`, `theme.test.ts` 모두 diff 에 없다. 터치 최소값 단언을 약화하는 변경도 없다. 통과.

## Critical

없다.

Minor 둘.

1. `Accordion.tsx` 움직이는 동안 (`isMoving` 참) 내용 맨 위 줄 번진 요소의 위쪽 번짐 잘림. iOS 에서 터치 높이 30 에서 42, Android 에서 32 에서 44 로 줄어든다 (표 참고). 폰과 태블릿 폭에서 같은 값이고 폭은 줄지 않는다. 현재 이 요소를 놓은 화면이 없어 잠재 사고다.
2. `Callout.tsx` `handleClose` 는 `onClose` 를 받은 쪽이 상자를 치우지 않으면 상자가 높이 0, 불투명도 0 으로 남고 `isClosing` 이 다시 거짓이 되지 않는다. 닫기를 다시 누를 수 없고 상자가 되살아나지 않는다. `CalloutProps` 의 "상자를 치우는 것은 쓰는 쪽이다" 계약과 story 의 `Closable` 은 치우므로 지금은 해당 없다. 다만 `onClose` 를 로그만 찍는 용도로 쓰는 화면이 생기면 상자가 사라진 채 남는다.

## 사람이 눈으로 볼 것

코드로 못 거른 것이다. 번짐은 hit test 라 story 와 Chromatic 에는 안 보인다.

1. 태블릿 AVD (`ifent_tab_a15`, Android) 에서 Checkbox 를 눌러 켜는 350ms 동안 칸 가장자리 바깥 12 점 (Medium), 14 점 (Small) 을 눌러 계속 눌리는지. 표시와 면이 0.6 배에서 커지는 중에도 눌리는 범위가 같아야 한다.
2. 태블릿 AVD 에서 Accordion 을 펼치고 접을 때 아래 줄이 프레임마다 밀리는지, 접힌 줄을 다시 눌렀을 때 도중 반전이 되는지 (코드 읽기로는 `finished` 거짓 처리가 맞다).
3. 태블릿 AVD 에서 Callout 에 링크와 닫기를 켠 story 에서 닫기를 누른 뒤 약 0.35초 안에 링크를 눌러 `onLinkPress` 가 가는지. 가면 Actions 에 찍힌다. 의도인지 정해야 한다 (코드만으로는 막힘이 없다).
4. 폰 AVD (아직 없음) 에서 Accordion 내용 글이 3줄 이상 줄바꿈될 때 펼침 높이가 재어진 값까지 끝나는지 (끝에서 `isMoving` 이 풀리며 한 프레임 튀지 않는지). 태블릿에서 한 줄이라 높이 차이가 거의 안 난다.
5. 폰 AVD 에서 Callout 의 `description` 이 길어 두세 줄이 될 때 접히는 높이가 상자 높이와 맞는지 (`onLayout` 로 재서 맞아야 한다).
6. 동작 줄이기 (Android 애니메이션 삭제) 를 켠 기기에서 위 셋이 바로 바뀌고 Callout 은 바로 `onClose` 가 오는지. `useReduceMotion` 은 비동기로 처음 값을 채우므로 앱을 막 연 첫 눌림이 움직이는 길로 갈 수 있다.
7. Accordion 맨 위 줄에 번진 요소를 처음으로 놓는 화면이 생기면 펼치는 도중 그 요소 위쪽 가장자리를 눌러 본다 (Minor 1).

(ponytail) 건드리지 않은 것: 기기, Chromatic, `vitest`, 타입 검사 실행. 지적은 코드 읽기와 grep 에서 온 것이고 확인한 사이즈는 `touchSlop` 계산값이다.

## 9회차 감사

verdict: **pass** (Critical 없음, Minor 3). 위 verdict 를 유지한다.

기준은 `git diff origin/dev` 의 9회차 변경이다. `expand.ts` 가 `expandContent = { position: "absolute", left: 0, right: 0, bottom: 0 }` 를 내보내고, `expandStyle` 에서 `justifyContent: "flex-end"` 가 빠졌고, `Accordion.tsx` 는 내용 상자에 `isMoving && expandContent`, `Callout.tsx` 는 상자에 `isClosing && expandContent` 를 단다. 기기와 Chromatic 은 보지 않았고 코드 읽기와 grep 으로만 판정했다.

### 1. 고정 px

`expand.ts:15` 의 `left: 0`, `right: 0`, `bottom: 0` 이 새 숫자 리터럴이다. 모두 0 이고 크기나 간격이 아니라 바닥, 양옆 붙이기라 예외다. 그 밖에 `padding`, `margin`, `gap`, `width`, `height` 숫자와 `#` 색이 `expand.ts`, `Accordion.tsx`, `Callout.tsx`, `Checkbox.tsx` 에 없다. `theme.ts`, `scripts/`, `theme.test.ts` 는 diff 에 없다 (4 통과). 화면 두 벌 분기도 없다 (2 통과).

### 2. 절대 위치 동안 폭이 부모와 같은가

같다. 전제는 자르는 감싼 `Animated.View` 가 부모 폭으로 늘어나는 것이다.

- RN 의 `position` 기본값은 `relative` 라 절대 위치 자식의 기준은 가장 가까운 부모, 곧 감싼 `Animated.View` 다. `left: 0` 과 `right: 0` 을 둘 다 주므로 폭은 감싼 상자의 폭과 같고 패딩 (Accordion 내용의 좌 20, 우 16) 도 폭 안에서 그대로 먹는다. 그래서 글이 줄바꿈되는 폭이 쉬는 동안과 같고 끝에서 `relative` 로 돌아올 때 줄 수가 바뀌어 튀지 않는다.
- 세로 쌓임 (기본 `flexDirection: "column"`) 인 부모의 가운데 `alignItems` 가 `stretch` (기본) 이면 감싼 상자가 부모 폭을 채운다. Accordion 과 Callout 의 story 둘레 (`padding` 과 `maxWidth` 를 가진 세로 `View`) 와 목록 화면의 일반 배치가 이 경우다. 태블릿과 폰에서 같다.
- 쉬는 동안은 `isMoving` 과 `isClosing` 이 거짓이라 스타일 배열의 그 자리가 `false` 가 되어 `relative` 로 돌아온다 (`Accordion.tsx` 내용 상자, `Callout.tsx` 상자). 높이를 묶는 감싼 상자도 스타일이 `false` 다. 쉬는 모양은 8회차까지와 같다. 단 Callout 은 `isClosing` 이 한 번 참이 되면 다시 거짓이 되지 않는다. 지난 감사 Minor 2 와 같은 경로이고 쓰는 쪽이 상자를 치우면 해당 없다.
- 높이는 절대 위치라 `onLayout` 이 제 높이를 준다 (9회차의 목적). `onLayout` 에서 재는 폭이 같으므로 상자 높이 (`height` state) 가 `relative` 일 때와 같다.

**Minor 3 (잠재).** 감싼 상자가 부모 폭으로 늘어나지 않는 자리 (`flexDirection: "row"` 인 부모, 부모의 `alignItems` 가 `flex-start`, `center`, `alignSelf` 지정) 에서는 움직이는 동안 폭이 달라진다. 절대 위치 자식은 감싼 상자의 크기에 보태지 않으므로 감싼 상자 폭이 다른 형제나 머리 줄이 정한 값으로 줄고, 내용이 그 폭에서 줄바꿈된다.
- Callout: 상자 외에 아무것도 없는 감싼 상자 폭이 0 이 되어 `left: 0`, `right: 0` 의 상자 폭이 0 으로 접힌다. 닫기를 누른 첫 프레임에 글이 글자마다 줄바꿈되고 `onLayout` 높이가 커져 (`height` state 갱신) 접히는 높이가 뛴다.
- Accordion: 폭이 머리 줄 폭으로 정해져 쉬는 모양과 달라질 수 있다.
- 지금 두 컴포넌트를 쓰는 화면이 없고 story 둘레는 늘어나는 세로 `View` 라 해당 없다. 피그마 Callout 설명이 "폭은 놓이는 자리에 맞춤" 이라 늘어나는 자리가 설계 전제다. 가로 배치에 놓는 화면 diff 가 생기면 그때 지적한다.

### 3. 안쪽 누르는 요소의 번진 터치와 자르기, 지난 감사 Minor 1

달라지지 않는다. 자르는 면은 여전히 감싼 `Animated.View` 의 테두리다 (`overflow: "hidden"`). 8회차까지는 내용 상자가 감싼 상자 안에서 `flex-end` 로 아래에 붙었고 지금은 같은 감싼 상자의 아래 (`bottom: 0`), 양옆 (`left: 0`, `right: 0`) 에 절대 위치로 붙는다. 상자 가장자리가 같아서 내용의 패딩과 자르는 면의 관계가 같다.

- 왼쪽 20, 오른쪽 16, 아래 16 (Medium) 또는 20 (Large) 은 패딩이라 번짐 최댓값 (Ghost Small 자리 기준 16, Checkbox Small 14) 이 들어간다. 잘리지 않는다.
- 위는 패딩이 0 이다. 지난 감사의 표대로 움직이는 동안 맨 위 줄에 번진 요소를 두면 위쪽 번짐이 잘린다 (iOS 터치 높이 Button Small 38, Ghost 30 에서 34, Checkbox 32 에서 34, Android Button Small 40, Ghost 32 에서 36, Checkbox 34 에서 36). 폭은 줄지 않는다. **Minor 1 은 그대로 남는다.**
- 다른 점 하나. 감싼 상자가 접히며 높이가 줄 때 내용은 아래 끝에 붙어 있고 (이전과 같다) 위가 먼저 잘린다. 절대 위치라 내용이 감싼 상자의 높이에 눌려 줄어들지 않는다. 그래서 높이 0 근처에서도 내용 상자가 제 크기이고, 그 안의 요소가 눌리는 높이는 감싼 상자의 보이는 높이로 한정된다. 이것은 의도된 모양이고 터치 영역이 새로 줄지는 않는다.
- 겹침: 절대 위치 상자는 감싼 상자 안의 유일한 자식이다. 뒤 형제 `line` (`absoluteFill`, `pointerEvents: "none"`) 은 터치를 가로채지 않는다. Callout 의 닫기와 링크는 상자 안이라 이전과 같다. 접는 중 닫기 무시와 링크 미차단은 지난 감사와 같다.
- Checkbox 는 이 변경과 관계없다. `Checkbox.tsx` 는 9회차에 바뀐 줄이 없고 `Pressable` 고정 칸과 `hitSlop` 이 그대로다.

### 4. 정리

| 항목 | 결과 |
| --- | --- |
| 고정 px | 통과. 새 리터럴은 `0` 셋 (예외) |
| 화면 두 벌 | 통과 |
| 터치 타겟 | 통과. 번진 터치와 자르기는 8회차까지와 같고 Minor 1 유지 |
| theme 생성물 | 통과. diff 없음 |
| 폭이 부모와 같은가 | 늘어나는 세로 부모에서 같다. 늘어나지 않는 부모는 Minor 3 |
| 쉬는 동안 `relative` | 돌아온다. Callout 의 `isClosing` 은 치우지 않으면 남는다 (Minor 2) |

### 사람이 눈으로 볼 것 (9회차 추가)

1. 태블릿 AVD 에서 Accordion 을 펼치고 접을 때 내용 높이가 틈만 벌어지다 끝에 뛰지 않고 프레임마다 38 까지 커지는지 (QA 결함의 확인. 이 감사는 소스만 읽었다). 끝에서 `relative` 로 돌아올 때 폭과 줄바꿈이 같아 튀지 않는지.
2. 태블릿 AVD 에서 제목 있는 Callout (높이 80) 을 닫을 때 접히는 높이가 프레임마다 맞고 글이 줄바꿈을 바꾸지 않는지.
3. 폰 AVD (아직 없음) 에서 Accordion 내용과 Callout 설명이 줄바꿈되는 폭에서 위 둘이 같은지.
4. 가로 배치 (`row`) 나 `alignItems: "flex-start"` 부모에 Callout, Accordion 을 놓는 화면이 생기면 움직이는 첫 프레임의 폭 (Minor 3).

(ponytail) 건드리지 않은 것: 기기, Chromatic, `vitest`, 타입 검사 실행. Yoga 가 절대 위치 자식을 재는 길은 계획의 소스 인용을 믿고 다시 열어 보지 않았다.
