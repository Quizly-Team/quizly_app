---
id: 17
verdict: pass
---

## 감사 범위

기준은 `docs/ai/plan/17.md` (approved, 2026-12-01) 와 `.claude/skills/quizly-app-conventions/SKILL.md` 의 `## 아이콘` 절이다. 워킹트리의 UI diff 를 봤다.

| 파일 | 상태 |
| --- | --- |
| `src/shared/ui/icon/Icon.tsx` | 신규. 감사 대상 |
| `src/shared/ui/icon/Icon.stories.tsx` | 신규. 감사 대상 |
| `.claude/skills/quizly-app-conventions/SKILL.md`, `README.md`, `.oxlintrc.json`, `package.json`, `package-lock.json` | 화면 요소 없음. 기준과 설정으로만 읽음 |

`src/shared/constants/theme.ts` 와 `scripts/build-tokens.mjs` 는 diff 에 없다 (`git status --short` 가 두 경로에 대해 빈 출력). `npm run typecheck` 오류 0건, `npx oxlint` exit 0 이다. 코드는 고치지 않았다.

`src/app/*` 는 diff 에 없다. 머지 시점에 `Icon` 을 import 하는 곳은 `Icon.stories.tsx` 하나라 앱 화면에는 아직 아이콘이 그려지지 않는다.

## 1. 고정 px

`src/shared/ui/icon/*.tsx` 를 두 방식으로 훑었다.

- `(padding|margin|gap|width|height|minWidth|minHeight|borderRadius|fontSize|lineHeight)[A-Za-z]*: [0-9]` 는 0줄이다.
- `#hex`, `rgb(` 는 0줄이다.

grep 에 안 걸리는 값은 눈으로 읽었다.

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Icon.tsx:30` | `ICON_STROKE = { regular: 1.5, bold: 2 }` | 예외. SKILL `## 아이콘` 이 상수 한 곳(`Icon.tsx`)을 정본으로 인정한다. 고정 SHA 의 토큰에 아이콘 굵기가 없다 (plan Step 0-5). 피그마 Weight 값과 같다 |
| `Icon.tsx:33` | `ICON_SIZE = [14, 16, 20, 24, 28, 32, 40]` | 예외. 이유는 위와 같다. 피그마 Icon / Size (`62:857`) 의 별도 척도이고 SKILL 이 `SPACING` 합으로 쓰지 말라고 한다 |
| `Icon.tsx:44` | `size = 24` 기본값 | 통과. `ICON_SIZE` 의 원소이고 prop 타입이 `(typeof ICON_SIZE)[number]` 라 목록 밖 값은 tsc 가 막는다. 피그마 기본 인스턴스와 같다. 다만 `ICON_SIZE[3]` 이 아니라 리터럴이라 목록에서 24 가 빠지면 기본값만 남는다. 지금은 문제가 아니므로 Minor 로만 둔다 |
| `Icon.tsx:46` | `color = COLORS.gray.normal` | 통과. theme 를 거친다 |
| `Icon.stories.tsx:22-28` | `SPACING["16"]`, `SPACING["8"]` | 통과. 간격이 모두 `SPACING` 토큰이다 |
| `Icon.stories.tsx:36,44` | `TYPOGRAPHY["text-2xs"].regular` | 통과. 글자 크기가 토큰이다 |
| `Icon.stories.tsx:18` | 범례 글자 | 통과. 값을 `ICON_STROKE`, `ICON_SIZE` 에서 만든다 |

SKILL 의 "아이콘 크기는 `ICON_SIZE` 에서만 꺼낸다" 예외와 맞는다. story 는 `ICON_SIZE.map` 으로만 크기를 꺼내고 숫자를 직접 쓰지 않는다. `color` 도 넘기지 않아 기본 색이 걸린다.

## 2. 화면 두 벌

없다.

- 파일명과 식별자에 `Tablet`, `Phone`, `Mobile`, `Desktop` 이 있는 것: 0건.
- `.ios.tsx`, `.android.tsx` 파일: `src/` 전체에서 0건.
- `useBreakpoint` 사용: `Icon.tsx`, `Icon.stories.tsx` 에서 0건. 컴포넌트 통째 교체 분기가 없다.

`Icon` 은 한 컴포넌트가 `size` 와 `weight` 로 모양만 바꾼다. 허용되는 형태다.

## 3. 터치 타겟

| 요소 | 파일:행 | minHeight/minWidth | 판정 |
| --- | --- | --- | --- |
| 해당 없음 | | | `Icon.tsx` 와 `Icon.stories.tsx` 에 `Pressable`, `TouchableOpacity`, `Button`, `onPress` 가 0건이다 |

`Icon` 은 누르는 영역을 갖지 않는다. 아이콘만 있는 버튼의 터치 최소값과 접근성 라벨은 누르는 부모(#19, #22, Glass)의 책임이다 (plan Step 0-6). 24 아이콘이 그대로 누르는 요소가 되면 `layout.touch-min` 40 에 못 미치므로 그 PR 들의 감사에서 본다.

`theme.test.ts` 는 diff 에 없다. 터치 최소값 현재값 고정 테스트를 약화시키거나 삭제한 흔적이 없다.

## 4. theme 생성물

`src/shared/constants/theme.ts` 는 diff 에 없다. `Icon.tsx` 와 `Icon.stories.tsx` 는 `COLORS`, `SPACING`, `TYPOGRAPHY` 를 읽기만 한다. 해당 위반 없음.

## Critical

없다.

## Minor

1. `Icon.stories.tsx:38-45` 한 행은 `row` 에 `flexWrap` 도 `flexShrink` 도 없다. 글리프 14개 합 348, 간격 14개 × 8 = 112, 좌우 padding 32 를 더하고 라벨(`panel-right` 같은 이름)까지 붙으면 약 570dp 이상이다. 폰 폭(약 360 에서 411dp)에서 렌더하면 오른쪽 글리프와 라벨이 잘리거나 가로로 넘친다. 다만 이 story 는 Storybook 웹에서만 그려지고 Chromatic 에 phone mode 가 없으며(plan §2 와 Step 0-8) 앱에는 들어가지 않는다. 1200 폭 기준인 plan Step 0-8 과 맞아서 Critical 이 아니다. 좁은 Storybook 뷰포트에서 보는 사람이 있으면 그 사이즈에서 잘리는 것이 정상이다.
2. `Icon.tsx:44` 기본값 `24` 가 `ICON_SIZE` 와 따로 적혀 있다 (위 1번 표). 값은 일치한다.

## 사람이 눈으로 볼 것

plan §5 기기 항목과 같은 임시 견본으로 보는 것이다. 코드로는 거르지 못했다.

1. 태블릿 AVD `ifent_tab_a15` 에서 9개 아이콘 × 두 굵기가 모두 그려지는지. 크기 7개가 모두 보이고 큰 글리프일수록 선이 비례해 굵어지는지.
2. 폰 AVD `quizly_phone_a15` 에서 같은 견본의 모든 행이 글리프 7개를 화면 안에 담는지 (견본은 행당 278dp + 라벨이고 `flexShrink: 1` 로 라벨만 줄바꿈한다).
3. 두 사이즈 모두에서 Bold 가 같은 크기의 Regular 보다 굵게 보이는지. 14 의 Regular(선 약 0.9)가 폰 밀도에서 끊겨 보이지 않는지.
4. iOS 시뮬레이터(`iPad Pro 11-inch (M5)`, `iPhone 17`)에서 `react-native-svg` 15.16.2 가 RN 0.88 위에서 그려지는지 (네이티브 변경이라 plan 이 기기 확인으로 남겼다).
5. Storybook `Foundations/Icons` 를 좁은 뷰포트(폰 폭)로 열었을 때 행이 잘리는 것이 의도한 한계인지 확인한다. 위 Minor 1.
