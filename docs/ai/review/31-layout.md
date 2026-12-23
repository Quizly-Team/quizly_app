---
id: 31
verdict: pass
---

## 감사 범위

미추적 새 파일 둘이다. 추적 파일 변경은 없다 (`git diff` 빈 출력).

- `src/shared/ui/cell/ListCell.tsx` (128행)
- `src/shared/ui/cell/ListCell.stories.tsx` (105행)

기준은 `docs/ai/plan/31.md` 의 Step 0-3, 0-4, 0-5, 0-6, §6-9 지시문이다. 터치 타겟은 워킹트리의 SKILL 과 `layout-auditor.md` (`TOUCH_MIN` 기준) 로 판정했다. `npx tsc --noEmit` 은 오류 없이 끝났다.

## 1. 고정 px

grep 으로 `padding|margin|gap|borderRadius|fontSize|width|height` 숫자 리터럴과 `#hex` 를 훑었다. 숫자 리터럴이 잡힌 곳은 아래 두 곳이다. 색 hex 는 0건이다.

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `ListCell.tsx:42` | `borderBottomWidth: 1` | 예외. 피그마 선 두께 1이고 두께 토큰이 없다. Accordion 구분선과 같은 처리다 (계획 Step 0-3). 색은 `c.line.normal` 토큰이다 |
| `ListCell.tsx:106` | `size={20}` | 예외. `ICON_SIZE` 의 원소라 `Icon` 타입이 막는다 (계획 Step 0-3). 임의 px 가 아니다 |

나머지 간격, 높이, 글자는 모두 `SPACING[...]`, `TYPOGRAPHY[...]`, `LAYOUT["readable-max"]` 를 거친다. 56 은 `SPACING["48"] + SPACING["8"]`, 76 은 `SPACING["64"] + SPACING["12"]` 이다. 색은 `themed` 의 `c.gray.*`, `c.interaction.neutral.pressed`, `c.line.normal` 이다. `LAYOUT["touch-min"]` 은 쓰지 않는다. story 의 `padding: SPACING["32"]`, `maxWidth: LAYOUT["readable-max"]` 도 토큰이다.

## 2. 화면 두 벌

없다.

- 파일과 컴포넌트 이름에 `Tablet`, `Phone`, `Mobile`, `Desktop` 이 없다. `.ios.tsx`, `.android.tsx` 도 없다.
- `useBreakpoint` 를 쓰지 않는다. 줄은 부모 폭을 채우고 `texts` 가 `flex: 1` 로 남은 폭을 갖는다. 태블릿과 폰이 같은 스타일이다.

## 3. 터치 타겟

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| 줄 `Pressable` | `ListCell.tsx:79` | 높이 `minHeight` 56 (medium), 76 (large). 폭은 부모 폭 | 없음 | 없음. 줄에 `overflow` 가 없다. 구분선 `View` 는 `absoluteFill` 이지만 `pointerEvents: "none"` 이라 가리지 않는다 | 56, 76 은 `TOUCH_MIN` (iOS 44, Android 48) 이상 | 통과 |
| 줄 안 `Switch` | `ListCell.tsx:96-102` | 높이 32 (Medium) | `Switch` 가 스스로 다는 번짐이 있다 | 감싼 `View` 가 `aria-hidden` 이고 `pointerEvents: "none"`. 터치 대상이 아니다 (RN 소스 근거는 계획 Step 0-6) | 줄이 받는다. 번짐이 줄 밖으로 나가는 터치가 되지 않는다 | 통과. 계획 Step 0-4 와 일치 |
| 화살표, 앞 아이콘 | `ListCell.tsx:87`, `:106` | 그림 | 없음 | 해당 없음 | 줄이 받는다 | 통과 |

- `touchSlop` 을 import 하지 않는 것이 맞다. `touchSlop(56)` 은 두 OS 모두 0 이다.
- 이 PR 은 `theme.ts`, `theme.test.ts`, `touchSlop.ts`, `slop.ts` 를 건드리지 않는다. 터치 최소값 단언을 약화하는 diff 가 없다.
- 이 PR 로 번지는 요소가 새로 놓이지 않는다. 줄에는 `hitSlop` 이 없고 음수 margin 도 없다. 안쪽 `Switch` 는 터치를 받지 않는다. 이 경우는 자르는 조상이나 덮는 형제 검사가 필요 없다.
- story 는 터치를 재지 않아 이 검사에서 뺐다.

## 4. theme 생성물

`src/shared/constants/theme.ts` 는 diff 에 없다 (`git status --short src/shared/constants` 빈 출력). `scripts/build-tokens.mjs` 도 그대로다. 위반 없음.

## Critical

없다.

## 사람이 눈으로 볼 것

코드로 못 거른 것이다. 태블릿 AVD (`quizly_tab_a15`) 와 폰 AVD (`quizly_phone_a15`) 에서 본다.

1. 폰 폭 (Pixel 8, 약 411dp) 에서 스위치 + 값 + 화살표를 다 켠 줄. 값 글자와 `Switch` (52) 와 화살표 (20) 의 합이 커지면 제목 칸 (`flex: 1`) 이 얼마나 줄어드는지 본다. `trailing` 에는 `flexShrink` 가 없어 긴 값은 줄지 않고 제목이 줄바꿈된다. 이 동작은 계획 §2 의 D3 (말줄임 미결) 로 이미 올려 둔 것이다
2. 폰에서 긴 제목 + 설명 + 앞 아이콘 줄. 제목이 줄바꿈될 때 `paddingVertical` 로 줄이 56, 76 보다 커지는지, 앞 아이콘이 세로 가운데에 남는지 본다
3. 시스템 글자 크기를 키운 상태 (Android 글자 크기 최대) 에서 Medium 줄이 `minHeight` 56 아래로 줄지 않고 내용만큼 커지는지 본다
4. 스위치 줄에서 스위치 자리를 눌러도 줄의 `onPress` 가 한 번만 불리고 손잡이가 움직이는지. 줄 어디를 눌러도 같은지. 두 에뮬레이터에서 본다 (`pointerEvents: "none"` 이 실제 Fabric 터치에서 통한다는 것은 계획이 RN 소스로 근거를 댔으나 기기로는 안 봤다)
5. 구분선이 왼쪽 20 에서 오른쪽 끝까지 줄 바닥에 겹치고 줄 높이를 늘리지 않는지. 눌림 면이 구분선 위를 덮는지 아래에 깔리는지
6. 다크 모드에서 화살표 (`gray.assistive`) 가 값 글자보다 옅은지
