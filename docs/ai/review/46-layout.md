---
id: 46
verdict: pass
---

## 감사 범위

origin/dev 대비 워킹트리 diff (미추적 포함). UI 에 닿는 파일만 봤다.

- `src/shared/ui/check-mark/CheckMark.tsx` (신규)
- `src/shared/ui/check-mark/CheckMark.stories.tsx` (신규)
- `src/shared/ui/checkbox/Checkbox.tsx` (훅과 `DrawnCheck` 를 빼냄)
- `src/shared/ui/icon/Icon.tsx` (`DrawnCheck` 를 받음)
- `src/shared/lib/useCheckMotion.ts` (신규)
- `.claude/agents/layout-auditor.md`, `.claude/skills/quizly-app-conventions/SKILL.md` (문서. 번짐 목록에 CheckMark 추가)

`CheckMark` 는 아직 어느 화면에도 놓이지 않았다 (`src` 안에서 참조하는 곳은 자기 story 뿐). 그래서 자르는 조상, 덮는 형제, 네이티브 부모 검사는 놓는 쪽 diff 가 생길 때의 몫이다. 기기는 실행하지 않았다.

## 1. 고정 px

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `CheckMark.tsx:29` | `checkSize(SPACING["20"], 20)` 의 두 번째 인자 20 | 통과. `ICON_SIZE` 의 값이고 타입이 `(typeof ICON_SIZE)[number]` 라 목록 밖 숫자는 컴파일에서 막힌다. Checkbox 의 `16`, `12` 와 같은 꼴 |
| `CheckMark.tsx:32` | `checkSize(SPACING["16"], 16)` 의 16 | 위와 같음 |
| `CheckMark.tsx` 전체 | 칸 `width`, `height` | `SPACING` 에서 꺼냄. 통과 |
| `CheckMark.tsx` 색 | `c.primary.normal`, `c.gray.disable` | `themed` 를 거침. hex 리터럴 없음 |
| `CheckMark.stories.tsx` | `padding: SPACING["16"]` | 통과 |
| `useCheckMotion.ts` | `0.6`, `350`, `150`, `50` | 움직임 값이고 Android MaterialCheckBox 출처가 주석에 있다. 예외 (애니메이션 중간값과 시간). 값은 #36 의 `Checkbox.tsx` 에서 옮겨 온 것으로 같다 |

`#hex`, `Npx` 문자열 grep 은 `check-mark/` 에서 0건이다.

## 2. 화면 두 벌

없다. `Tablet`, `Phone`, `Mobile`, `Desktop` 이름, `.ios.tsx`, `.android.tsx`, `useBreakpoint()` 분기가 `check-mark/` 에 한 건도 없다. 컴포넌트 하나에 크기 prop (`medium`, `small`) 만 있고 폰과 태블릿에서 같은 값이 나온다.

## 3. 터치 타겟

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| CheckMark Medium | `CheckMark.tsx:29,53` | 20x20 (`width`, `height` 고정) | `touchSlop(20)` 사방 iOS 12, Android 14 | 놓인 곳 없음. story decorator 는 `padding` 16 이고 `overflow` 없음 | iOS 44x44, Android 48x48 | 통과 |
| CheckMark Small | `CheckMark.tsx:32,53` | 16x16 | `touchSlop(16)` 사방 iOS 14, Android 16 | 놓인 곳 없음. story 의 `padding` 16 이 Android 번짐 16 과 같아 잘리지 않음 | iOS 44x44, Android 48x48 | 통과 |

- `hitSlop` 은 숫자를 박지 않고 `touchSlop(frame)` 에서 나온다. `LAYOUT["touch-min"]` 은 쓰지 않는다.
- 누름 상자에 칸 `width`, `height` 가 있어 늘어나는 부모 (`alignItems: stretch` 의 열, 높이가 큰 행) 안에서도 터치 영역이 칸 크기에 묶인다. plan 개정 2 의 C1 이 요구한 꼴이다.
- 번짐 크기가 SKILL 터치 타겟 행에 새로 적은 값 (Medium 12, 14. Small 14, 16) 과 맞는다.
- `theme.test.ts` 의 `PLATFORM.*.touch.min` 단언 (44, 48 이상) 은 diff 에 없다. 약화되지 않았다.

## 4. theme 생성물

`src/shared/constants/theme.ts` 는 diff 에 없다. `scripts/` 도 변경 없음. 통과.

## Critical

없다.

## 사람이 눈으로 볼 것

1. 태블릿 AVD 와 폰 AVD 에서 이 컴포넌트를 처음 화면에 놓는 PR 이 생기면, 놓인 자리의 조상에 `overflow: "hidden"`, `ScrollView`, `FlatList` 경계, 뒤 형제가 있는지 본다. 지금은 놓인 곳이 없어 코드로 못 걸렀다.
2. Android 기기에서 Small 을 눌러 칸 둘레 16 이내를 눌러 본다 (번짐이 가장 큰 경우). 웹 Storybook 은 터치를 재지 않는다.
3. Checkbox 를 같은 기기에서 켜고 꺼 본다. 훅과 `DrawnCheck` 를 새 자리로 옮겼다. 움직임과 체크 그려짐이 #36 과 같아야 한다. 코드 diff 는 이동뿐이고 값은 같다.
4. `position: "absolute"` 로 겹친 켜진 체크 (`styles.layer`) 가 고정 크기 칸 가운데에 정확히 겹치는지 두 AVD 에서 본다. 어긋나면 번짐이 아니라 겹침 문제다.
