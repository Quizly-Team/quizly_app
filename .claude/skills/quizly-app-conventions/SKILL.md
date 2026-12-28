---
name: quizly-app-conventions
description: >
  quizly app(Expo/React Native 태블릿 우선 학습 앱)의 코드 컨벤션과 금지 사항. 디렉터리
  구조와 의존 규칙, 디자인 토큰 생성물 취급, 태블릿에서 폰으로 줄이는 레이아웃 규칙,
  TypeScript 규칙, 라이브러리 추가 기준, 검증 게이트를 다룬다.
  사용할 때 - 이 저장소의 코드를 쓰거나 고치거나 리뷰할 때, 파일을 어디에 둘지 정할 때,
  스타일을 입힐 때, 라이브러리를 고를 때, "이렇게 해도 되나" 를 판단할 때.
  서버 계약은 quizly-be-contract 를 본다.
---

# quizly-app-conventions

## 스택

| 구분 | 값 |
| --- | --- |
| 런타임 | Expo SDK 58, React Native 0.88, React 19.3 |
| 언어 | TypeScript `strict` |
| 라우팅 | expo-router (파일 기반, `src/app/`) |
| 서버 상태 | TanStack Query (첫 API 호출이 생길 때 도입) |
| 클라 상태 | **없다.** 전역 클라 상태가 실제로 생길 때 Zustand |
| 스타일 | `StyleSheet` + `src/shared/constants/theme.ts` 상수 |
| Lint | oxlint |
| Format | oxfmt (설정은 `.oxfmtrc.json`, `docs/**` 제외) |
| 테스트 | vitest (순수 함수 전용) |
| 플랫폼 | **iOS 와 Android 한 코드.** 출시만 Android 먼저 |
| 시각적 테스트 | Storybook (`@storybook/react-native-web-vite`) + Chromatic. PR 마다 스냅샷을 baseline 과 비교한다. 웹 근사이고 기기 렌더링이 아니다 |

**NativeWind 를 쓰지 않는다.** 안정판 `4.2.7` 의 peerDependencies 가 `{tailwindcss: ">3.3.0"}` 하나뿐이라 Expo 58 과 RN 0.88 조합을 보장하지 않는다. `5.0.0-rc.1` 은 아직 RC 다. 같은 조직의 `if_ent_app` 이 그 RC 에서 밟은 함정 두 개가 **둘 다 빌드는 통과하고 화면만 조용히 비는** 형태로 실패했다. 나중에 누가 다시 꺼내려면 안정판 peer 를 먼저 확인한다.

## 구조

```
src/app/            expo-router 경로. 화면은 pages 에서 한 줄로 내보낸다. 비즈니스 로직 금지
src/pages/          화면 (흐름) 하나가 한 슬라이스. model/ (순수, RN import 금지) 과 ui/
src/features/       개발 전용 갤러리
src/shared/
  layout/           브레이크포인트
  theme/            색을 시스템 모드로 고르는 themed
  constants/        theme.ts (생성물)
  api/ lib/ ui/
docs/ai/            설계와 파이프라인 산출물. 코드와 같은 커밋에 넣는다
```

디렉터리는 **코드가 들어갈 때 만든다.** 빈 폴더를 미리 두지 않는다.

공용 UI 컴포넌트는 `src/shared/ui/<컴포넌트>/` 폴더 하나에 컴포넌트, story, 그 컴포넌트만 쓰는 순수 로직과 테스트를 같이 둔다. 피그마의 한 프레임은 한 폴더다. 한 섹션 아래 프레임들이 색 표나 계산을 같이 쓰면 그 섹션이 한 폴더다 (`src/shared/ui/button/` 은 Button 섹션의 다섯 프레임). 첫 예는 `src/shared/ui/badge/` (Badge 와 Badge/Notification) 다.

### 의존 규칙

- `app/` to `pages/` to `shared/` 단방향. 슬라이스 간 직접 import 금지. 공유가 필요하면 `shared/` 로 올린다. 구조와 이유는 `docs/ai/architecture.md`
- barrel export(`index.ts`) 쓰지 않는다
- **순수 로직은 `react-native` 를 import 하지 않는 모듈에 둔다.** vitest 가 RN 의 Flow 소스를 파싱하지 못해서 테스트가 통째로 실패한다. `src/shared/layout/` 이 그 분리의 예다. `windowLayout.ts` 는 순수하고 `useWindowLayout.ts` 만 RN 을 import 한다

## 디자인 토큰

**`src/shared/constants/theme.ts` 는 자동 생성물이다. 직접 수정하지 않는다.**

| 항목 | 값 |
| --- | --- |
| 단일 소스 | `Quizly-Team/frontend` 의 `tokens/tokens.json` (Tokens Studio, DTCG). 앱은 `scripts/build-tokens.mjs` 의 `TOKENS_SHA`(40자 커밋 SHA)에 고정해 받는다 |
| 디자이너 경로 | 피그마에서 웹 레포 `design-tokens` 브랜치로 Push. **웹 레포로만 Push 한다** |
| 앱 갱신 | `TOKENS_SHA` 만 바꾸는 별도 PR 에서 `npm run tokens:build`. 최신 SHA 는 표 아래 명령으로 읽는다. 기대값은 새 SHA 의 `tokens.json` 에서 센다. 수동이다. 크로스 레포 CI 를 만들지 않는다 |
| 금지 | 색, 간격, 라운딩, 글자 크기를 `theme.ts` 밖에 하드코딩하는 것 |

최신 SHA 조회. SHA 를 올리는 PR 에서 돌린다. 인증 없이 돈다 (`gh api` 는 로그인 없이 exit 4).

```bash
# 시작 SHA 는 dev 에서 읽는다. 출력 40자를 TOKENS_SHA 에 넣는다
curl -fsS 'https://api.github.com/repos/Quizly-Team/frontend/commits?sha=dev&path=tokens/tokens.json&per_page=1' | node -p 'JSON.parse(require("fs").readFileSync(0, "utf8"))[0].sha'
# ahead 가 0 이 아니면 design-tokens 에 dev 로 아직 안 들어온 커밋이 있다. 웹 레포에 머지 여부를 확인한다
curl -fsS 'https://api.github.com/repos/Quizly-Team/frontend/compare/dev...design-tokens' | node -p 'const c = JSON.parse(require("fs").readFileSync(0, "utf8")); `ahead ${c.ahead_by} behind ${c.behind_by}`'
```

**누르는 범위 최소값은 OS 마다 다르다.** 토큰 `[DS] Platform/iOS`, `[DS] Platform/Android` 의 `touch.min` (iOS 44, Android 48. Apple HIG 44pt, Material 48dp) 이 `theme.ts` 의 `PLATFORM` 으로 나오고, `src/shared/layout/touchSlop.ts` 의 `TOUCH_MIN` 이 `Platform.OS` 로 고른다. Android 가 아니면 iOS 값이라 Storybook 웹은 44 로 그린다. 컴포넌트는 `PLATFORM` 을 직접 import 하지 않고 `TOUCH_MIN` 과 `touchSlop` 을 쓴다. `layout.touch-min` 40 은 토큰에 남아 있지만 쓰지 않는다. `theme.test.ts` 가 두 값이 OS 하한 이상인지 단언한다 (#37).

### 색과 시스템 모드

`theme.ts` 의 `COLOR_SCHEMES` 는 `light`, `dark` 두 팔레트이고 키가 1:1 이다. 1:1 이 아니면 `tokens:build` 가 멈춘다. 앱 안에 모드 선택은 없고 시스템 설정을 따른다 (피그마 방침). 컴포넌트는 색을 `src/shared/theme/themed.ts` 의 `themed` 로만 꺼낸다. 모드마다 한 번 만들어 두고 렌더에서는 고르기만 하므로 `StyleSheet.create` 규칙이 그대로다.

```tsx
const useStyles = themed((c) =>
  StyleSheet.create({ box: { backgroundColor: c.background.normal } }),
);

export function Box() {
  const styles = useStyles();
  return <View style={styles.box} />;
}
```

| 규칙 | 이유 |
| --- | --- |
| 컴포넌트에서 `COLOR_SCHEMES` 를 import 하지 않는다. 예외는 `.storybook/preview.tsx`, `theme.test.ts`, story 의 라이트 전용 값 | 다크에서 조용히 라이트로 남는다 |
| 컴포넌트와 다크를 찍는 story 의 글자에는 색을 준다. 색 없는 `Text` 는 `LIGHT_ONLY` story 에만 남는다 | 기본 글자색이 검정이라 다크 바탕에서 안 보인다. Chromatic 다크 스냅샷에서 드러난다 |
| `ColorSchemeOverride` 는 `.storybook/preview.tsx` 만 쓴다. 모드에 따라 모양이 달라야 하면 `useColorScheme` 을 직접 부르지 않고 `themed` 를 거친다 | 덮은 값은 `themed` 안에서만 읽힌다. 직접 부르면 Chromatic 다크 스냅샷에서 그 부분만 라이트로 찍힌다 |
| `themed` 가 준 훅은 `use` 로 시작하는 이름에 담고 early return 앞에서 부른다 | 훅 규칙 |
| 피그마 hex 로 토큰을 찾을 때 다크 값까지 맞는 토큰을 고른다. 라이트 hex 가 같아도 다크에서 갈라지는 쌍이 있다 (`static.white` 와 `background.normal`, `background.elevated`. `gray.normal` 과 `inverse.strong`) | 라이트 스냅샷은 같아서 리뷰에서 안 보인다. Badge Solid Gray 가 그랬다 (`docs/ai/plan/24.md` Step 0-4) |
| 화면 바탕과 내비게이션 테마(헤더)는 `src/app/_layout.tsx` 의 `ThemeProvider` 에 `useNavigationTheme` (`src/shared/theme/navigationTheme.ts`) 를 넣어 모드를 따른다 | 테마의 `dark` 가 iOS 머리줄의 모드가 된다. 라이트로 두면 다크 기기에서 제목과 바 버튼이 검게 남는다 (#101) |

## 아이콘

피그마 Icon 페이지(`62:2`)가 Lucide 에서 고른 세트다. 이름은 Lucide 원본과 같다.

| 항목 | 규칙 |
| --- | --- |
| 그리기 | `src/shared/ui/icon/Icon.tsx` 의 `Icon` 으로만 그린다. lucide 를 직접 import 하면 lint 가 막는다 (`.oxlintrc.json`). 직접 쓰면 선 굵기가 lucide 기본값 2, 곧 Bold 가 된다 |
| 등록 | `ICONS` 에는 컴포넌트가 지금 쓰는 아이콘만 있다. 새 아이콘이 필요한 컴포넌트 작업이 그 PR 에서 `lucide-react-native/icons/<name>` import 한 줄과 키 한 줄을 더한다. 이름은 피그마 `Icon/<name>` 그대로다. 피그마 세트 밖이거나 자체 제작 아이콘이면 사람에게 올린다 |
| 크기 | 아이콘 크기는 `ICON_SIZE` 에서만 꺼내 `Icon` 의 `size` 로 넘긴다. 피그마 Icon / Size 라는 별도 척도라 `SPACING` 값이나 그 합으로 쓰지 않는다 |
| 기본값 | `size` 24, `color` 토큰 `gray.normal` (시스템 모드를 따른다), `weight` `regular`. 피그마 기본 인스턴스와 같다. 피그마에서 덮어쓴 속성만 넘긴다 |
| 버전 | `lucide-react-native` 는 피그마 Icon 페이지가 적은 Lucide 버전에 범위 기호 없이 고정한다. 피그마 기준 버전이 바뀔 때만 올린다 |
| story | 토큰과 아이콘은 title `Foundations`, UI 컴포넌트는 `Components/<Component>` 다 |

## 태블릿에서 폰으로

기준 사이즈는 **태블릿**이고 폰은 축소판이다. 이 저장소에서 가장 자주 날 사고가 여기서 난다.

| 규칙 | 내용 |
| --- | --- |
| 브레이크포인트 | **1개만 (폭 600, 피그마 공통 규칙).** `useWindowLayout()` 이 공통 규칙 표 (`breakpoint`, 좌우 여백, 헤더 아래 간격, 본문 최대 폭, 문제 크기, 높이가 낮은 가로) 를 준다. 화면마다 `useWindowDimensions` 로 직접 분기하지 않는다 |
| 간격 | 고정 px 금지. `theme.ts` 의 스케일에서만 꺼낸다 |
| 2단에서 1단 | **한 컴포넌트 안에서** 전환한다. 화면을 두 벌 만들지 않는다 |
| 터치 타겟 | 누를 수 있는 요소는 터치 영역이 가로 세로 모두 터치 최소값 `TOUCH_MIN` (iOS 44, Android 48. 위 디자인 토큰 절) 이상이다. 터치 영역은 보이는 크기에 `hitSlop` 을 더한 것이다. 보이는 크기는 피그마 그대로 두고, 모자란 만큼만 `hitSlop` 으로 넓힌다 (피그마 Button, Checkbox 의 Touch Area. 계산은 `src/shared/layout/touchSlop.ts`). 폭이 글자에 따라 바뀌는 요소는 `minWidth` 를 터치 최소값으로 준다. `hitSlop` 과 음수 margin 으로 자리 밖에 번진 부분은 부모 상자 밖에서도 눌린다. Fabric 이 자식의 `hitSlop` 과 넘친 상자를 부모의 layout 넘침(`overflowInset`)에 넣고 (`YogaLayoutableShadowNode.cpp` 의 `getContentBounds`), Android `TouchTargetHelper.kt` 와 iOS `RCTViewComponentView.mm` 이 그 넘침 안의 점을 자식에게 넘기기 때문이다. RN 문서의 "부모 밖으로 넘지 않는다" 는 이 구조와 맞지 않는다. 번진 터치 영역을 자르는 것은 넷이다. `overflow: "hidden"` 인 조상, 스크롤 상자의 경계, 겹치는 뒤 형제, 그리고 RN `View` 가 아닌 네이티브 부모다 (예: 네이티브 헤더의 `headerLeft`, `headerRight` 자리. Android `TouchTargetHelper.kt` 는 RN 뷰가 아닌 `ViewGroup` 을 `clipChildren` 으로 자른다). 놓는 쪽은 번진 터치 영역이 앞의 셋에 걸리지 않게 두고, 넷째 자리에는 번짐만큼 패딩을 준 `View` 로 감싸 넣는다. 번짐은 iOS 44, Android 48 순으로 Button Small 위아래 6, 8, Medium 위아래 2, 4, Text 변형 양옆 8 (Small, Medium 은 위아래도 위와 같다), IconButton Small 사방 6, 8, Medium 사방 2, 4, Ghost Small 사방 14, 16, Medium 12, 14, Large 10, 12, Checkbox Medium 사방 10, 12, Small 사방 12, 14, Switch Medium 위아래 6, 8, Small 위아래 10, 12 와 양옆 2, 4, Radio Medium 사방 10, 12, Small 사방 12, 14, CheckMark Medium 사방 12, 14, Small 사방 14, 16 이다 |
| 시각적 테스트 | Chromatic mode 는 색 모드 `light`, `dark` 둘이다. `.storybook/preview.tsx` 가 모든 story 에 걸고, 색이 주제가 아닌 story 만 `dark` 를 끈다 (`theme.stories.tsx` 의 `LIGHT_ONLY`). 폭 mode 는 없다. 모든 story 를 Chromatic 기본 viewport 폭 1200 하나로 찍고, 그 폭에서 `useWindowLayout().breakpoint` 는 언제나 `'tablet'` 이다. **phone 배치는 스냅샷에 없다.** `useWindowLayout()` 으로 배치가 바뀌는 컴포넌트의 story 를 처음 넣는 PR 이 tablet, phone 두 mode 를 같이 넣는다. 폭을 정하는 규칙은 `docs/ai/plan/storybook-chromatic.md` §6-1. 폭 mode 를 더할 때 그 mode 에 `scheme` 을 주지 않으면 라이트로 찍힌다 |

허용하는 형태는 이렇다.

```tsx
const { breakpoint: bp } = useWindowLayout();
const columns = bp === "tablet" ? 2 : 1;
```

금지하는 형태는 이렇다.

```tsx
// 한 번 갈라지면 이후 모든 변경이 두 배가 된다
return bp === "tablet" ? <TabletHome /> : <PhoneHome />;
```

참고용 레이아웃 토큰이 있다. `content-max 1200`, `readable-max 840`, `panel 420`. `panel` 은 디자이너가 "2단 화면 오른쪽 고정 패널 폭" 으로 정의했다.

## TypeScript

- `any` 금지. `unknown` + 타입 가드
- `interface` 기본, `type` 은 유니온/인터섹션/유틸리티에만
- Non-null assertion(`!`) 금지. `?.` 와 `??` 를 쓴다
- `enum` 대신 `as const` 객체
- **서버 응답은 타입을 정의한 뒤 쓴다.** 제네릭이 실제 응답 모양과 다르면 컴파일되고 런타임에 깨진다. 기존 웹에서 반복된 버그라 여기 적는다

## 컴포넌트

- 함수 컴포넌트, 화살표 또는 함수 선언. `export default` 는 expo-router 파일과 Storybook 파일(`.storybook/*`, `*.stories.tsx`)에서만. 둘 다 도구가 default export 를 요구한다
- 스타일은 `StyleSheet.create`. 인라인 객체를 렌더마다 새로 만들지 않는다
- 비즈니스 로직은 훅으로 분리한다. 컴포넌트는 렌더링만
- 컴포넌트 안에 컴포넌트를 중첩 정의하지 않는다
- **플랫폼별로 화면을 가르지 않는다.** `.ios.tsx` / `.android.tsx` 는 쓰지 않는다
- story 는 컴포넌트 옆 `<Component>.stories.tsx` 에 두고 title 은 `Components/<Component>` 다 (토큰과 아이콘은 Foundations, 위 `## 아이콘` 절). 컴포넌트 하나에 story 파일 하나와 Docs 를 둔다. story 는 크기마다 하나이고 이름은 크기 prop 의 값이다 (예: `Medium`, `Small`). 크기 prop 이 없으면 story 는 하나 (`Default`) 다. 각 story 는 크기만 정하고 나머지 props 는 Controls 로 모두 바꾼다. 크기는 story 가 정하므로 Controls 와 Docs 표에서 뺀다 (`argTypes: { size: { table: { disable: true } } }`). 상태별 story 와 모든 variant 를 모은 격자 story 는 두지 않는다 (2026-12-07 사람 결정, `docs/ai/plan/30.md` 개정 3 추가 3. 그 전의 상태별 story 와 story 하나 결정을 바꿨다). meta 에 `component` 와 피그마 기본 variant 의 args 를 둔다. 핸들러 arg 는 `storybook/test` 의 `fn()` 으로 Actions 에 찍는다. PR 마다 Storybook 링크를 자동 댓글로 다는 것은 #40 이 한다. 이 규칙 전에 만든 Button, Checkbox, Badge, Accordion, Callout 의 격자 story 는 #36 이 옮긴다
- 누르면 상태가 바뀌는 컴포넌트는 그림의 상태를 story 파일의 함수 컴포넌트가 `useState` 로 쥐고 (args 가 바뀌면 `useEffect` 로 맞춘다), meta 의 `render` 가 `storybook/preview-api` 의 `useArgs` 로 받은 `updateArgs` 를 그 컴포넌트에 넘겨 누를 때 Controls 의 값도 바꾼다. Storybook 훅과 React state 를 한 함수에 두면 누를 때 던지므로 둘을 가른다. 그러면 사이드바의 story, Docs 맨 위, Docs 의 Stories 칸 모두에서 누르면 바뀐다 (Stories 칸은 처음 args 로만 그려져 args 만 바꾸면 그림이 안 바뀐다). 핸들러 arg 도 같이 불러 Actions 에 찍는다. 컴포넌트 설명은 피그마 문서 프레임의 소개, 언제 쓰나요, 상태와 속성과 세트 설명을 지어내지 않고 옮겨 meta 의 `parameters.docs.description.component` 에 두고, meta 에 `tags: ["autodocs"]` 를 달아 Docs 페이지를 만든다 (`@storybook/addon-docs`). Docs 페이지 맨 위에 첫 story 와 Controls 표가, 그 아래 Stories 에 크기별 story 가 나온다. Controls 표는 맨 위 story 와만 이어진다. 첫 예는 `src/shared/ui/switch/Switch.stories.tsx` 다
- 상태가 바뀌는 모양은 RN 내장 `Animated` 로 움직인다. Reanimated 는 Storybook 빌드에 worklets 플러그인이 없어 쓰지 않는다 (`docs/ai/plan/30.md` 개정 1 R-1). 시간과 곡선은 지어내지 않고 Android 기본 부품 소스의 값을 쓰며 출처를 주석에 적는다. 처음 렌더는 움직이지 않고, 시스템 동작 줄이기가 켜져 있으면 바로 바뀐다. 동작 줄이기에서는 뷰가 쓰고 있는 (화면에 붙은) JS 값을 `setValue` 로 하나씩 바꾸지 않고 끝 값으로 만든 새 값을 렌더에 실어 한 번에 그린다 (`setValue` 는 그 값을 쓰는 뷰마다 따로 커밋되어 Android 가 사이 모양을 한 프레임 그린다. 예는 `src/shared/lib/useCheckMotion.ts`, 근거는 `docs/ai/plan/46.md` Step 8-0. 새 값으로 바꿔 끼우는 훅은 effect 의 동작 줄이기 갈래를 `last` 검사보다 앞에 두어 움직이다 떼어진 원래 값도 끝 값으로 맞춘다. 처음과 끝이 같은 값 (줄었다 돌아오는 크기) 은 바꿔 끼우지 않는다. React 가 바뀐 props 로 보지 않아 움직이다 `setNativeProps` 로 쓴 값이 뷰에 남기 때문이다. 예는 `src/shared/ui/radio/Radio.tsx` 의 `size` 다. native driver 로 움직이는 값은 바꿔 끼우지 않고 동작 줄이기에서도 0ms native timing 으로 옮긴다. 처음 움직이기 전에는 JS 값이라 `setValue` 가 같은 꼴로 깨진다. 예는 `src/shared/ui/switch/Switch.tsx`, 근거는 `docs/ai/plan/55.md` Step 0). 움직임의 값과 훅은 그 컴포넌트 파일 안에 두고 두 번째 컴포넌트가 같은 것을 쓸 때 `src/shared/` 로 옮긴다 (동작 줄이기는 `src/shared/lib/useReduceMotion.ts`, 펼침과 접힘은 `src/shared/lib/expand.ts`, 체크가 커지고 그려지는 것은 `src/shared/lib/useCheckMotion.ts` 와 `src/shared/ui/icon/Icon.tsx` 의 `DrawnCheck`). 첫 예는 `src/shared/ui/switch/Switch.tsx` 와 `src/shared/ui/checkbox/Checkbox.tsx` 다
- 높이가 바뀌는 펼침과 접힘은 `LayoutAnimation` 을 쓰지 않는다. RN 0.88.1 Android 에서 기능 플래그 `enableLayoutAnimationsOnAndroid` 가 꺼져 있어 움직이지 않고 웹 Storybook 에서도 움직이지 않는다 (`docs/ai/plan/36.md` Step 0-4). `src/shared/lib/expand.ts` 의 용수철 (Compose `AnimatedVisibility` 기본값) 로 재어 둔 높이까지 JS 로 움직이고, 움직이는 동안만 높이를 묶고 자르며 그동안 내용은 바닥에 붙인 절대 위치 (`expandContent`) 로 둔다. 묶인 상자 안의 보통 자식은 기기 (Yoga) 에서 묶인 높이 이하로 재져 높이를 못 잰다 (웹에서는 드러나지 않는다). 처음부터 펼친 것은 묶지 않는다. lucide 아이콘의 선 속성 (`strokeDasharray` 등) 은 `Animated` 로 넘기지 않는다. `Animated` 가 lucide 의 `Svg` 에 `setNativeProps` 로 보내 기기에서는 안의 선에 닿지 않고, 웹에서는 움직여 Storybook 과 Chromatic 이 잡지 못한다. 값의 listener 로 다시 그린다 (`src/shared/ui/icon/Icon.tsx` 의 `DrawnCheck`)
- 컴포넌트 설명에 옮기는 피그마 원문 (문서 프레임의 글 절과 세트 설명) 은 가운뎃점과 줄표까지 원문 그대로 둔다 (산문 규칙의 예외. 사람 결정 2026-12-04, `docs/ai/plan/36.md` Q4). 세트 설명은 `피그마 세트 설명` 절로 두고 그 아래 인용 한 줄로 피그마에서 옮긴 글임을 밝힌다 (Touch Area 가 든 세트는 그것이 Storybook 에 없는 피그마 전용 속성이라는 것까지). 피그마 문서 하나가 코드 컴포넌트 둘이면 (Button 과 IconButton, Badge 와 NotificationBadge) 그 컴포넌트의 절만 옮긴다
- 글자를 담은 박스의 피그마 고정 높이는 `height` 로 옮기지 않는다. 시스템 글자 크기를 키우면 글자를 자른다. 줄 높이와 세로 패딩으로 만들고, 그 합이 피그마 높이보다 작으면 `minHeight` 와 `justifyContent: "center"` 를 더한다. 글자가 없는 요소(점, 손잡이)는 `width`, `height` 를 토큰으로 준다 (예: Badge/Notification 의 Dot 8). `SPACING` 에 한 값으로 없는 크기는 `SPACING` 값의 합으로 쓰고 주석에 피그마 값을 적는다 (예: Badge Small 22 = `SPACING["20"] + SPACING["2"]`). `SPACING` 은 모두 짝수라 홀수 크기는 합으로도 못 만든다. 그때는 리터럴을 쓰지 말고 멈춰 사람에게 올린다. 아이콘은 이 규칙의 예외다. 아이콘 크기는 `ICON_SIZE` 에서만 꺼낸다 (위 `## 아이콘` 절. 예: Badge 의 Icon 옵션 16, 14 도 `ICON_SIZE` 의 값)
- 누를 수 있는 요소도 보이는 크기는 피그마 그대로다. `minHeight` 는 위 규칙대로 피그마 높이다. 터치 최소값보다 작아도 키우지 않고 위 "태블릿에서 폰으로" 표의 터치 타겟 행대로 `hitSlop` 으로 넓힌다. 첫 예는 Button Small 32 의 위아래 6, 8 (iOS, Android) 과 Ghost 다 (`docs/ai/plan/19.md` Step 0-4)

## 라이브러리 추가

RN 0.76 부터 New Architecture(JSI, Fabric, TurboModules)가 기본이고 **브릿지는 제거됐다.** 흔히 인용되는 "JS 브릿지로 네이티브를 호출한다" 는 그 이전 구조다.

| 상황 | 대응 |
| --- | --- |
| New Architecture 지원 | 그대로 쓴다 |
| 미지원 | interop layer 로 돌아갈 수는 있지만 성능과 수명이 불확실하다. **다른 라이브러리를 찾는다** |
| 대안 없음 | 그 기능을 범위에서 뺄지 사람이 판단한다. 조용히 interop 으로 가지 않는다 |

확인 경로는 React Native Directory 의 New Architecture 배지와 각 라이브러리 README 다. `planner` 가 새 라이브러리를 계획에 넣을 때 §4 에 확인 결과를 적는다.

## 네이밍

| 대상 | 규칙 | 예 |
| --- | --- | --- |
| 폴더 | 소문자 또는 kebab-case | `layout`, `mock-exam` |
| 라우트 파일 | kebab-case | `mock-exam.tsx` |
| 컴포넌트 파일 | PascalCase | `QuizCard.tsx` |
| 훅 파일 | `use{Feature}` | `useWindowLayout.ts` |
| 그 외 | camelCase + 역할 접미사 | `quiz.api.ts`, `auth.store.ts` |
| 상수 | UPPER_SNAKE_CASE | `TABLET_MIN_WIDTH` |
| Boolean | `is` / `has` / `can` / `should` | `isSubmitted` |
| 핸들러 | `handle{Event}` | `handleSubmit` |

## 금지 사항

| 금지 | 이유 |
| --- | --- |
| `theme.ts` 직접 수정 | 생성물이다. 다음 `tokens:build` 에 날아간다 |
| 화면을 태블릿용과 폰용 두 벌로 만들기 | 이후 모든 변경이 두 배가 된다 |
| `.ios.tsx` / `.android.tsx` 로 화면 가르기 | "한 코드로 둘 다" 가 깨진다 |
| 401 재발급 로직을 여러 곳에 두기 | 기존 웹이 3곳에 중복시켜 기술부채가 됐다. 한 곳에만 둔다 |
| 설치만 하고 안 쓰는 의존성 | 기존 웹의 zustand, chart.js 가 그랬다. 쓸 때 넣는다 |
| 실패를 조용히 삼키는 것 | catch 하고 아무것도 안 하거나 빈 값이면 return 하는 코드 |
| 하드코딩된 키와 토큰 | public 레포다 |
| `console.log` 커밋 | |
| 매직 넘버 | 임계값은 상수 파일 한 곳에 |
| `git add -A` | 워크트리 심볼릭 링크를 커밋해 CI 가 죽은 전례가 있다 |

## 검증

| 명령 | 내용 |
| --- | --- |
| `.claude/scripts/check-gate.sh` | typecheck + lint + test + format. **절대 0건.** 베이스라인 없음 |
| `.claude/scripts/check-gate.sh --fix` | 포맷만 고치고 나머지는 검사 |
| `npm run android` / `npm run ios` | 네이티브 빌드와 설치 |

네이티브 패키지 추가/제거, `app.json` 의 권한/플러그인/방향 변경 시 리빌드가 필요하다. JS/TS 만 고쳤으면 불필요하다.

## 작업 흐름

**예외 없이 이슈 to 브랜치 to PR 이다.**

| 단계 | 규칙 |
| --- | --- |
| 이슈 | 먼저 만든다. 제목은 **명사형 어미** (`fix: Completed 제거`). 서술형 `~다` 금지 |
| 브랜치 | `feat/#<번호>`, `fix/#<번호>` |
| PR | **base 는 `dev`.** 본문에 `Closes #<번호>`. 결론만 간결하게, 긴 근거는 `docs/ai/` 로 빼고 링크 |
| 머지 | `dev` 는 Chromatic `UI Tests` 통과를 요구한다 (classic branch protection rule). 시각 변경이 있으면 Chromatic 빌드에서 의도한 변경을 Accept 하고 의도하지 않은 변경은 고친다. admin 의 bypass 머지는 스냅샷 한도 소진 같은 막힘에만 쓰고, 그 PR 번호를 `chore: Chromatic 스냅샷 사용량 측정` 이슈에 댓글로 남긴다 |
| 커밋 | **제목만.** 본문, `Co-Authored-By`, AI 서명 전부 금지 |
| `docs/ai/**` | 코드와 **같은 커밋**에 넣는다 |

작업 중 발견한 별개 버그도 즉시 이슈화한다.

### 커밋 타입

`feat` `fix` `bug` `refactor` `style` `docs` `test` `chore` `build` `perf`

`style` 은 **CSS 와 스타일 전용**이다. 포매팅 변경이 아니다. `fix` 와 `bug` 는 별개다.

## 산문

한국어. 식별자와 경로는 영어. `—` 와 `·` 는 쓰지 않는다.
