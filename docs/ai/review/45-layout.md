---
id: 45
verdict: pass
---

## 감사 범위

워크트리 `/Users/yura/Desktop/quizly_app/.claude/worktrees/45` (브랜치 `feat/#45`) 의 origin/dev 대비 워킹트리 diff 와 미추적 파일.

- `src/shared/ui/radio/Radio.tsx` (신규)
- `src/shared/ui/radio/Radio.stories.tsx` (신규)
- `.claude/skills/quizly-app-conventions/SKILL.md` 터치 타겟 행 (번짐 목록에 Radio 추가)
- `.claude/agents/layout-auditor.md` 55행 (같은 목록에 Radio 추가)

`src/app`, `app.json`, `src/shared/constants/theme.ts`, `scripts/`, `theme.test.ts` 는 diff 에 없다. Radio 를 화면이나 다른 컴포넌트에 놓은 곳도 없다 (story 만). 기준은 `docs/ai/plan/45.md`. 기기 실행은 하지 않았다.

## 1. 고정 px

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Radio.tsx:23` `STROKE = 1.5` | 테두리 두께 | 예외. 피그마 stroke 1.5 이고 두께 토큰이 없다 (Checkbox 와 같은 값, 계획 0-2). 이유가 주석에 있다 |
| `Radio.tsx:30-47` `MOTION` 의 `dip: 0.9`, `duration`, `delay` | 애니메이션 값 | 예외. 배율과 시간은 px 가 아니고 AOSP 소스 값이다 |
| `Radio.tsx:66-81` `radioSize` 의 width, height | `SPACING["24"]`, `["20"]`, `["16"]`, `["8"]`, `["4"] + ["2"]` | 통과. 모두 `SPACING` 에서 꺼냈다 |
| `Radio.tsx:160` `borderRadius` | `RADIUS.full` | 통과 |
| 색 | `c.line.*`, `c.fill.disable`, `c.primary.normal`, `c.static.white`, `c.gray.disable` | 통과. `themed` 로만 받고 hex 리터럴 0건 (grep 확인) |
| `Radio.stories.tsx:33` `padding` | `SPACING["16"]` | 통과 |

`LAYOUT["touch-min"]` (토큰에 남은 40) 과 숫자 박은 `hitSlop` 은 없다.

## 2. 화면 두 벌

없다. 파일과 컴포넌트 이름에 `Tablet`, `Phone`, `Mobile`, `Desktop` 이 없고, `.ios.tsx` 와 `.android.tsx` 도 없고, `useBreakpoint` 와 `useWindowDimensions` 를 쓰지 않는다. Radio 는 크기가 `size` prop (`medium`, `small`) 로만 갈리고 브레이크포인트로 배치가 바뀌지 않는다. 그래서 Chromatic 의 tablet 단일 폭 스냅샷으로 phone 배치를 놓칠 일이 없고 phone mode 를 더 넣을 이유가 없다.

## 3. 터치 타겟

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| Radio Medium (`Pressable`) | `Radio.tsx:66`, `:79`, `:126`, `:132` | 칸 24x24 (원 20) | `touchSlop(24)`. iOS 10, Android 12 | 없음. 이 PR 에서 놓은 곳은 story 뿐이고 `overflow: "hidden"` 조상, 스크롤 상자, 뒤 형제, 네이티브 부모가 없다 | iOS 44x44, Android 48x48 | 통과 |
| Radio Small (`Pressable`) | `Radio.tsx:66`, `:81`, `:126`, `:132` | 칸 20x20 (원 16) | `touchSlop(20)`. iOS 12, Android 14 | 같다 | iOS 44x44, Android 48x48 | 통과 |

- `hitSlop` 은 `touchSlop(칸)` 에서 계산된다. 숫자를 박은 값이 없다. `resolveSlop` 은 `max(0, (TOUCH_MIN - 칸) / 2)` 이다.
- Pressable 에 `width`, `height` 를 고정으로 줘서 늘어나는 부모 (`alignItems: stretch`) 를 따라 누름 상자가 늘어나지 않는다. story 데코레이터도 `alignItems: "flex-start"` 다.
- story 데코레이터 `padding: SPACING["16"]` 은 최대 번짐 14 (Small, Android) 보다 커서 캔버스 안에서 잘리지 않는다. story 는 터치를 재지 않아 판정에서는 뺀다.
- 번짐 수치는 SKILL 과 일치한다. Radio Medium 사방 10, 12 와 Small 사방 12, 14 (계산값과 같음).
- `theme.test.ts` 와 `touch.min` 단언은 diff 에 없다. 약화나 삭제 없음.

## 4. theme 생성물

`src/shared/constants/theme.ts`, `scripts/build-tokens.mjs` 모두 diff 에 없다. 통과.

## Critical

없다.

## 사람이 눈으로 볼 것

1. 태블릿 AVD 와 폰 AVD 에서 Radio 를 화면 가장자리나 `ScrollView`, `overflow: "hidden"` 상자 안에 처음 놓는 PR 이 생길 때 번진 터치 (Medium 사방 최대 12, Small 사방 최대 14) 가 잘리지 않는지. 이 PR 은 놓는 곳이 없어 코드로는 해당 없음이다.
2. 피그마 예시처럼 라디오 줄 간격을 좁게 쌓을 때 위아래 번짐이 겹쳐 뒤 줄이 가져가는 띠가 생긴다 (Checkbox 와 같은 성질, 계획 0-4). 쓰는 화면이 줄 간격과 라벨 영역으로 의도한 영역이 눌리는지.
3. 켬, 끔 움직임은 JS 구동 (`useNativeDriver: false`) 이다. 저사양 폰 AVD 에서 끊기지 않는지 (레이아웃 문제는 아니고 계획 §5 기기 검증 항목).
4. iOS 44 와 Android 48 의 터치 영역 차이는 코드가 `TOUCH_MIN` 으로 맞추므로 OS 별 실측은 기기 검증 때 확인.
