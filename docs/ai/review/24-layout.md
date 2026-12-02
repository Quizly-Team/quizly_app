---
id: 24
verdict: pass
---

## 감사 범위

기준은 `docs/ai/plan/24.md` (approved, 2026-12-02) 와 워킹트리 diff (`git diff HEAD`, 미추적 `src/shared/theme/themed.ts`) 다. 이 작업은 색을 라이트와 다크 두 벌로 내는 것이고 배치, 크기, 간격은 바꾸지 않는다. 그래서 사이즈 축(태블릿, 폰)에서 깨질 수 있는 지점이 거의 없다. 그 사실을 아래에서 diff 로 확인했다.

| 파일 | 상태 | 비고 |
| --- | --- | --- |
| `src/shared/ui/badge/Badge.tsx` | 수정 | 색만 `themed` 로 바뀜. SIZES 는 그대로 |
| `src/shared/ui/badge/NotificationBadge.tsx` | 수정 | 정적 `styles` 를 `useStyles()` 로. 치수 값은 글자 그대로 |
| `src/shared/ui/icon/Icon.tsx` | 수정 | 기본 색만 `themed`. size, strokeWidth 는 그대로 |
| `src/shared/ui/icon/Icon.stories.tsx` | 수정 | 글자색 추가, `IconGrid` 분리 |
| `src/shared/constants/theme.stories.tsx` | 수정 | 색 견본 `themed`, 나머지 story 는 `LIGHT_ONLY` |
| `.storybook/preview.ts` to `.storybook/preview.tsx` | rename | `layout: "fullscreen"`, 다크 캔버스 |
| `src/shared/theme/themed.ts` | 신규 | 훅. 화면 요소 없음 |
| `src/shared/constants/theme.ts`, `scripts/build-tokens.mjs` | 수정 | 4번 항목에서 본다 |
| `theme.test.ts`, `tsconfig.json`, `SKILL.md`, `CLAUDE.md`, `README.md` | 수정 | 규칙, 문서, 테스트. 화면 요소 없음 |

`npm run typecheck` 는 오류 0건이다. 코드는 고치지 않았다. 에뮬레이터는 부팅하지 않았다.

## 1. 고정 px

diff 의 추가 줄에서 `(padding|margin|gap|borderRadius|fontSize|width|height|minHeight|minWidth): <숫자>` 를 훑으면 0줄이다. 숫자 리터럴이 새로 들어온 곳이 없다. 치수는 이전과 같이 전부 `SPACING`, `RADIUS`, `TYPOGRAPHY` 를 거친다.

`#hex` 문자열이 추가된 줄은 두 곳이다.

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `src/shared/constants/theme.test.ts` 의 `COLOR_SCHEMES` 단언들 | `"#30a10e"`, `"#f7f7f7"`, `"#1a1a1a"` 등 | 예외. 토큰 기대값을 적은 테스트라 화면 스타일이 아니다 |
| `src/shared/constants/theme.ts` 의 `COLOR_SCHEMES` 본문 | 라이트, 다크 hex 전부 | 예외. 생성물이다. 4번에서 본다 |

컴포넌트와 story 의 색은 전부 `c.<토큰>` (`themed` 콜백 인자) 이거나 `COLOR_SCHEMES.light.primary.normal` (`theme.stories.tsx` 의 `fill`, 라이트 전용 값으로 SKILL 이 허용한 예외) 이다. `.storybook/preview.tsx` 의 `COLOR_SCHEMES` import 도 SKILL 이 허용한 예외다.

## 2. 화면 두 벌

없다.

- 파일 이름에 `Tablet`, `Phone`, `Mobile`, `Desktop` 이 붙은 것: 없다. 저장소 전체에서 `.ios.tsx`, `.android.tsx` 도 없다.
- diff 에 `useBreakpoint` 사용이 없다. 폭에 따른 분기가 새로 생기지 않았다.
- 다크 분기는 `themed` 안에서 색 값만 고르는 형태다. 컴포넌트 교체가 아니다. 모드마다 `StyleSheet.create` 결과를 만들어 두고 고르기만 하므로 두 벌 화면이 아니다.

## 3. 터치 타겟

diff 에 `Pressable`, `TouchableOpacity`, `Button`, `onPress` 가 추가된 줄이 없다. Badge, NotificationBadge, Icon 은 누르는 요소가 아니다. 감사 대상 요소 0개.

`LAYOUT` 현재값 고정 테스트는 그대로다. `theme.test.ts` 의 `LAYOUT 이 토큰 현재값을 유지한다` 블록은 diff 에서 한 줄도 바뀌지 않았고 (`"touch-min": 40` 유지), 이 diff 에서 지워진 단언도 없다. `theme.ts` 의 `LAYOUT` 도 diff 에서 변경 줄이 없다. 약화나 삭제 없음, Critical 아님.

## 4. theme 생성물

`src/shared/constants/theme.ts` 가 diff 에 있고 같은 diff 에 `scripts/build-tokens.mjs` 변경이 있다 (`COLOR_SCHEMES` 출력, 다크 세트 변환, 라이트와 다크 키 1:1 검사). 머리말 한 줄(`colors 50 (light, dark 각각)`)이 생성기의 `summary` 문자열 변경과 맞고, 출력 주석이 `exportConst("COLOR_SCHEMES", ...)` 앞의 주석과 맞는다. 손으로 고친 흔적이 아니라 생성기 변경에 따른 재생성으로 판단한다. `TOKENS_SHA` 는 그대로 (`d9f02130...`) 이고 생성물 머리의 SHA 와 같다.

한계 하나. 이 감사에서 `npm run tokens:build` 를 돌려 byte 단위 일치를 확인하지는 않았다 (네트워크 fetch 가 필요하고 생성물을 덮어쓰기 때문). 일치 확인은 사람이나 gate 가 맡는다.

## Critical

없다.

## 사람이 눈으로 볼 것

코드로 못 거른 것이다. 모두 Critical 이 아니라 확인 항목이다.

1. `.storybook/preview.tsx` 의 `layout: "fullscreen"` 은 모든 story 의 바깥 16px 여백을 없앤다 (계획 Step 6 에 의도로 적혀 있음). 이제 story 내용이 캔버스 가장자리에 붙는다. Chromatic 1200px 폭 (태블릿 기준) 에서 `Colors`, `Icons` 같이 넓게 퍼지는 story 가 가장자리에서 잘리거나 붙어 보기 싫지 않은지 확인한다.
2. 다크 캔버스 `View` (`CANVAS.dark`) 에는 `flex: 1` 이나 `minHeight` 가 없다. 내용 높이만큼만 칠해진다. story 가 viewport 보다 짧을 때 아래쪽이 흰 바탕으로 남아 다크 스냅샷에 흰 띠가 생기는지 Chromatic dark 스냅샷에서 본다. 계획 Step 6 의 비평 1회차가 "다크 캔버스 크기가 `#storybook-root` 와 같다" 고 쟀으므로 문제 없을 가능성이 높다.
3. 폰 사이즈. 이번 diff 는 폭에 따른 배치를 건드리지 않아 폰 AVD 에서 새로 깨질 요소는 없다. 다만 Chromatic 은 폭 1200 하나라 폰 배치는 원래 스냅샷에 없다. 폰 AVD 가 아직 없으므로 `Badge` 의 `numberOfLines={1}` 말줄임과 `NotificationBadge` 의 `minWidth: SPACING["20"]` 원형 유지는 이번에 폰에서 직접 확인하지 못한다. 이 부분은 치수 값이 글자 그대로라 회귀 위험이 낮다.
4. 태블릿 AVD 에서 시스템을 다크로 바꿨을 때 Badge 6색 subtle 과 solid, NotificationBadge dot 과 count, Icon 기본색이 보이는지. 특히 Solid Gray 는 `inverse.normal`(다크에서 `#ffffff`) 면에 `background.normal`(`#1a1a1a`) 글자라 읽혀야 한다. 라이트는 이전과 같은 값이어야 한다 (`inverse.normal #111111` 면에 `#ffffff` 글자).
5. 계획이 적어 둔 대로 화면 바탕과 내비게이션 헤더는 아직 모드를 따르지 않는다 (SKILL 의 마지막 행). 앱 화면 전체가 다크일 때의 대비는 이번 감사 범위 밖이다.
