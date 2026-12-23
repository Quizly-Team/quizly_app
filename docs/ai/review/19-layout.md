---
id: 19
verdict: pass
---

## 감사 범위

기준은 워킹트리의 새 문언이다 (`.claude/agents/layout-auditor.md` 55행과 85행, `.claude/skills/quizly-app-conventions/SKILL.md` 123행과 159행). 계획은 `docs/ai/plan/19.md` (approved). 기준 `origin/dev` `09f0cb8`, 브랜치 `feat/#19`.

본 파일.

- `src/shared/ui/button/Button.tsx` (신규)
- `src/shared/ui/button/Button.stories.tsx` (신규, 터치 검사에서 제외)
- `src/shared/ui/button/touchSlop.ts`, `touchSlop.test.ts` (신규, 순수 로직)
- `.claude/skills/quizly-app-conventions/SKILL.md`, `.claude/agents/layout-auditor.md` (문서. 규칙 문언만 읽었다)

`src/app/` 은 diff 에 없다. 버튼을 화면에 놓은 곳이 없고 `src/` 어디에서도 `ui/button` 을 import 하지 않는다. 그래서 3절의 "자르는 조상, 덮는 형제, 네이티브 부모" 검사는 놓은 자리가 생기는 화면 PR 의 몫이다. 이 PR 에서는 해당 없음이다.

## 1. 고정 px

grep 결과를 눈으로 확인했다. 숫자 리터럴 스타일은 한 곳이다. 색 리터럴은 없다.

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Button.tsx:77` | `borderWidth: 1` | 예외로 인정. 두께 토큰이 `theme.ts` 에 없다 (`border` 는 색 토큰뿐). 크기가 아니라 선 두께이고 피그마 stroke 1 이다. 주석에 근거가 있다. `hairlineWidth` 는 피그마보다 얇아 쓰지 않은 것이 맞다 |
| `Button.tsx:102,111,119,127,135` (`icon: 16, 20, 24`), `:147-151`, `:164-166` | 아이콘 크기 리터럴 | 통과. `IconSize = (typeof ICON_SIZE)[number]` 로 타입이 묶여 있어 `ICON_SIZE` 밖 값이면 컴파일이 실패한다 (SKILL 의 아이콘 예외) |
| `Button.tsx:130,151` | `SPACING["48"] + SPACING["8"]` | 통과. 56 은 토큰 합이고 주석에 피그마 값이 있다 |
| `Button.tsx:159` | `margin: (icon - circle) / 2` | 통과. 토큰 값끼리의 계산이다 (-4, -6, -8) |
| `Button.tsx:250` | `marginHorizontal: -SPACING["8"]` | 통과. 토큰의 부호 반전 |

색은 전부 `themed` 안에서 `c.*` 로 꺼낸다. 하드코딩된 hex, rgba 가 없다. 글자는 `TYPOGRAPHY`, 라운딩은 `RADIUS`, 간격은 `SPACING` 에서만 온다. story 는 `SPACING` 만 쓴다.

## 2. 화면 두 벌

없다. `Tablet`, `Phone`, `Mobile`, `Desktop` 이름이 없고 `.ios.tsx`, `.android.tsx` 가 없다. `useBreakpoint`, `useWindowDimensions` 도 쓰지 않는다. 버튼은 태블릿과 폰에서 같은 dp 다 (계획 0-6). 판정 통과.

## 3. 터치 타겟

토큰 `layout.touch-min` 은 지금 40 이다. 터치 영역은 보이는 크기에 `hitSlop` 을 양쪽으로 더한 값이다. 놓은 자리가 없어 "자르는 조상, 덮는 형제" 칸은 모두 "놓은 곳 없음" 이다.

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| Button Small (solid, outlined) | `Button.tsx:104-111,190` | 높이 32, 폭 `minWidth` 40 이상 | `{top: 4, bottom: 4}` (`touchSlop(32)`) | 놓은 곳 없음 | 40 x 40 이상 | 통과 |
| Button Text Small | `Button.tsx:104-111,197,250` | 높이 32, 폭 글자 + 패딩 16 (최소 40) | 위아래 4 | 놓은 곳 없음. 양옆 8 은 패딩과 음수 margin 으로 누르는 상자 자체가 번진다 | 40 x 40 이상 | 통과 |
| Button Medium, Large, XLarge | `Button.tsx:112-136` | 높이 40, 48, 56 | 0 (`touchSlop` 이 0) | 해당 없음 | 40 이상 | 통과 |
| IconButton Solid, Outlined Small | `Button.tsx:139-143,147` | 32 x 32 | 사방 4 (`touchSlop(32)`) | 놓은 곳 없음 | 40 x 40 | 통과 |
| IconButton Medium, Large, XLarge | `Button.tsx:148-151` | 40, 48, 56 정사각 | 0 | 해당 없음 | 40 이상 | 통과 |
| IconButton Ghost Small | `Button.tsx:155-157,164` | 원 24 (자리 16, margin -4) | 사방 8 (`touchSlop(24)`) | 놓은 곳 없음 | 40 x 40 | 통과 |
| IconButton Ghost Medium | `Button.tsx:165` | 원 32 (자리 20, margin -6) | 사방 4 | 놓은 곳 없음 | 40 x 40 | 통과 |
| IconButton Ghost Large | `Button.tsx:166` | 원 40 (자리 24, margin -8) | 0 | 해당 없음 | 40 x 40 | 통과 |

확인한 것.

- `hitSlop` 은 숫자 리터럴이 없고 모두 `touchSlop(보이는 크기)` 에서 나온다 (`Button.tsx:99,141,157`). 토큰이 오르면 따라간다.
- `touchSlop` 은 `Math.max(0, (LAYOUT["touch-min"] - size) / 2)` 이다 (`touchSlop.ts:5`). 보이는 크기가 최소값 이상이면 0 이다. 테스트는 기대값을 `LAYOUT["touch-min"]` 에 대해 적었다.
- 글자 버튼 폭은 `labelBox.minWidth = LAYOUT["touch-min"]` 이다 (`Button.tsx:248`). 스타일 순서가 `center, labelBox, size.box, outlined, text, tone` 이라 `text` 의 패딩 덮어쓰기가 `minWidth` 를 건드리지 않는다.
- 글자 버튼의 높이는 `minHeight` 라 글자 크기를 키워도 자르지 않는다. IconButton 은 글자가 없어 `width`, `height` 고정이 규칙대로다.
- `disabled` 버튼도 `hitSlop` 이 그대로다. 눌리지 않을 뿐 영역은 같다.
- 현재값 고정 테스트 `src/shared/constants/theme.test.ts` 는 diff 에 없다 (`touch-min: 40` 단언이 그대로 있다). Critical 아님.
- Ghost 와 Text 가 자리 밖으로 번지는 크기는 `SKILL.md` 123행의 번짐 목록(Small 위아래 4, Text 양옆 8, IconButton Small 사방 4, Ghost 12, 10, 8)과 코드 값이 맞다. Ghost 의 자리 대비 번짐은 `(40 - icon) / 2` 이고 16, 20, 24 에서 12, 10, 8 이다.

## 4. theme 생성물

`src/shared/constants/theme.ts` 는 diff 에 없다. `scripts/build-tokens.mjs` 도 바뀌지 않았다. `theme.ts` 는 읽기만 한다 (`LAYOUT`, `RADIUS`, `SPACING`, `TYPOGRAPHY`, `touchSlop.ts` 의 `LAYOUT`). 통과.

## Critical

없다.

참고 (Critical 이 아님. 이 PR 에서 깨지는 사이즈가 없다).

- `Button.tsx:202` 의 라벨 `Text` 는 `numberOfLines={1}` 이고 `flexShrink` 가 없다. 폰 폭의 좁은 부모(예: 가로 2분할 안)에 긴 라벨을 넣으면 라벨이 버튼 밖으로 나가거나 부모 밖으로 넘칠 수 있다. 피그마가 한 줄 hug 이고 계획 §6-8 이 요청 밖으로 미뤘다. 이 PR 에는 놓은 곳이 없어 깨지는 화면이 없다. 라벨이 긴 화면을 놓는 PR 에서 폰 폭으로 본다.

## 사람이 눈으로 볼 것

1. 폰 AVD 는 지금 없다 (`CLAUDE.md` 검증 환경). 이 PR 은 `useBreakpoint()` 를 안 쓰고 놓은 곳도 없어 폰 확인이 필수는 아니다. 첫 화면 PR 에서 폰 폭으로 같이 본다.
2. Chromatic 에서 `Components/Button` 의 `LabelButtons` 와 `IconButtons` 를 라이트와 다크로 본다. 누름 모양은 `testOnly_pressed` 로 찍힌다. 눌린 면 색 다섯 가지는 피그마 다크 예시가 없는 칸이 있어 사람이 대조한다 (계획 §5 Chromatic 4).
3. 태블릿 AVD 에서 `Pressable` 이 실제로 Small 의 위아래 4, Ghost 의 사방 8, 4 만큼 번진 곳에서 눌리는지 한 번 눌러 본다 (story 는 터치를 재지 않는다). 부모가 RN `View` 이면 부모 밖에서도 눌려야 한다.
4. 시스템 글자 크기를 키운 상태에서 글자 버튼이 잘리지 않고 같이 커지는지 본다 (`minHeight` 사용). IconButton 은 크기가 고정이다.
5. 이 버튼을 처음으로 네이티브 헤더의 `headerLeft`, `headerRight` 에 붙이는 PR 에서 Android 와 iOS 모두 번진 영역이 실제로 눌리는지, 번짐 패딩 `View` 로 감쌌는지 본다 (iOS 쪽은 계획 §6-1 에서 미확인).
