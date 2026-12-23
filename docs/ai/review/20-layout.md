---
id: 20
verdict: pass
---

## 감사 범위

기준 `origin/dev` `775a1bc`, 브랜치 `feat/#20`. 계획 `docs/ai/plan/20.md` (approved). 터치 타겟은 워킹트리 `.claude/skills/quizly-app-conventions/SKILL.md` 123행, 159행과 `.claude/agents/layout-auditor.md` 55행, 85행 문언으로 판정했다 (계획 §6-15, Step 0-4).

| 파일 | 상태 |
| --- | --- |
| `src/shared/ui/accordion/Accordion.tsx` | 신규 (145행). 계획 Step 2 코드와 같다 |
| `src/shared/ui/accordion/Accordion.stories.tsx` | 신규 (127행). 계획 Step 3 과 같다 |
| `src/shared/ui/icon/Icon.tsx` | `chevron-up` import 와 `ICONS` 키 두 줄 |

`docs/ai/plan/20.md`, `docs/ai/plan-critique/20.md` 는 문서라 감사 대상이 아니다. `src/shared/constants/`, `scripts/`, `.claude/` 는 diff 에 없다. `Icon.stories.tsx` 는 `ICONS` 를 돌려서 행이 하나 늘 뿐 파일 변경은 없다.

## 1. 고정 px

grep 두 줄을 돌려 나온 것을 눈으로 확인했다. 색 hex 와 rgba 는 0건이다.

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Accordion.tsx:49` | `borderBottomWidth: 1` | 예외. `theme.ts` 에 선 두께 토큰이 없다. 피그마 Divider 두께 1 이고 `hairlineWidth` 는 피그마보다 얇다. 계획 Step 0-3 이 #19 와 같은 예외로 적었다 |
| `Accordion.tsx:50` | `borderWidth: 1` | 같은 이유로 예외 |
| `Accordion.tsx:73` | `SIDE_ICON_SIZE = { medium: 20, large: 24 } as const` | 예외. 숫자 리터럴이지만 `Icon` 의 `size` 타입이 `ICON_SIZE` (`theme.ts:35`, 14, 16, 20, 24, ...) 의 값만 받아서 그 밖의 값은 타입 에러다. SKILL 158행이 아이콘 크기를 `ICON_SIZE` 에서 꺼내는 것으로 정한 범위 안이다 |
| `Accordion.tsx:41, 50` | `RADIUS.md` | 토큰 |
| `Accordion.tsx:58, 65` | `SPACING["48"] + SPACING["8"]` (56), `SPACING["64"] + SPACING["2"]` (66) | 토큰 합이고 주석에 피그마 값이 있다. SKILL 158행 형식이다 |
| `Accordion.tsx:43` 의 `flex: 1` | 제목 가로 fill | 예외. 규정된 예외 |
| `Accordion.stories.tsx` | 간격, 폭 모두 `SPACING`, `LAYOUT["readable-max"]`, `TYPOGRAPHY`, `themed` | 이상 없음 |

## 2. 화면 두 벌

없다. 파일 이름이나 식별자에 `Tablet`, `Phone`, `Mobile`, `Desktop` 이 없고 (grep 0건), `.ios.tsx` / `.android.tsx` 도 없다. `useBreakpoint`, `useWindowDimensions` 를 쓰지 않는다. 컴포넌트 하나가 부모 폭을 따라 제목만 줄바꿈된다. 크기(`medium`, `large`)는 `size` prop 으로 쓰는 쪽이 고르는 형태라 SKILL 허용 형태다.

## 3. 터치 타겟

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| 제목 줄 `Pressable` | `Accordion.tsx:93` | 높이 `minHeight` 56 (Medium), 66 (Large). 폭은 부모 폭. 가로 hug 인 부모에서도 패딩 36 + 간격 12 + 화살표 24 = 72 이상 | 없음 | 조상: Separated 컨테이너 `overflow: "hidden"` (`:41`) 이지만 이 요소는 번지지 않는다. 형제: 맨 뒤 덮개 `View` (`:118`) 가 `pointerEvents: "none"` (`:144`) 이라 터치가 밑으로 흐른다 | 세로 56 이상, 가로 72 이상. 터치 최소값 40 보다 크다 | 통과 |

- `hitSlop` 이 없고 음수 margin 이 없다. 번지는 요소가 이 diff 에 없어서 자르는 조상 검사는 해당 없다.
- SKILL 123행 "폭이 글자에 따라 바뀌는 요소는 `minWidth` 를 터치 최소값으로" 절은 걸리지 않는다. 폭이 글자가 아니라 부모 폭에서 나오고 최소 72 다. 제목은 `flexShrink` 가 있어도 화살표와 패딩이 남는다.
- `minHeight` 는 159행 문언대로 피그마 높이이고, 44 나 48 을 박은 곳이 없다.
- 펼친 내용 `Body` 는 누르는 요소가 아니다. 여기에 번지는 Button 을 넣어도 Separated 의 `overflow: "hidden"` 경계까지 왼쪽 20, 오른쪽 16, 아래 16 또는 20 이 남아 계획의 Ghost Small 최대 번짐 12 가 닿지 않는다 (계획 Step 0-4). 지금 diff 에는 Body 에 Button 을 넣은 곳이 없다.
- `theme.test.ts` 변경이 없다. 현재값 고정 테스트가 그대로다.
- story 는 터치를 재지 않으므로 이 검사에서 뺐다.

## 4. theme 생성물

`src/shared/constants/theme.ts`, `theme.test.ts`, `scripts/build-tokens.mjs` 모두 diff 에 없다. 위반 없음.

## Critical

없다.

## 사람이 눈으로 볼 것

Critical 로 올릴 사이즈 근거가 없는 관찰이다. 계획 §5 기기 절이 이미 다루는 것과 겹치면 그쪽에서 같이 본다.

1. 폰 AVD, 제목이 긴 Medium 접힘 (예: 폭 360 에 `leading={{ number }}`, `trailing={{ icon }}` 를 모두 켠 줄). 제목이 두 줄 이상으로 늘어나고 번호, 앞뒤 아이콘, 화살표가 찌그러지지 않으며 화살표가 세로 가운데에 남는지. 코드상 `side` 는 `flexShrink` 기본값 0, 제목만 `flex: 1` 이라 맞게 보인다.
2. 폰 AVD, Large 에 앞뒤 아이콘 24 와 번호를 켠 줄. 제목 가용 폭이 가장 좁다 (대략 360 - 36 - 12 - 24 - 앞 22 - 뒤 36 정도). 제목이 한 글자씩 세로로 꺾이지 않는지.
3. 시스템 글자 크기를 가장 크게 (기기 설정). 줄 높이와 패딩이 같이 커지고 `minHeight` 가 높이를 막지 않는지. 폭은 `flex: 1` 이라 그대로여야 한다.
4. 사용처 주의. Accordion 은 스스로 폭을 갖지 않고 부모 폭에서 나온다 (피그마 폭 320 고정을 옮기지 않았다). 가로 hug 인 부모 (`alignItems: "flex-start"` 인 column 이나 `flexDirection: "row"` 에서 `flex` 없이 놓기) 에 넣으면 제목 `flexBasis` 가 0 이라 폭이 72 로 줄어 제목이 거의 안 보인다. story 는 칸에 `flex: 1` 을 줘서 이 경우가 아니다. 화면 PR 이 놓을 때 부모가 폭을 주는지 코드 리뷰에서 본다.
5. Separated 를 태블릿 AVD 에서 눌러 펼침과 접힘이 덮개 위에서도 되는지 (`pointerEvents: "none"`). 계획 §5 기기 3 과 같은 항목이다. 누름 면이 둥근 모서리 12 안에 머무는지도 같이 본다.
6. `Components/Accordion` 의 `Variants` story 는 3열 고정 격자라 Storybook 을 1200 보다 훨씬 좁은 브라우저 창에서 열면 칸이 72 근처까지 좁아진다. 이 story 는 Chromatic 1200 한 폭만 찍으므로 제품 폰 화면 문제가 아니다. 좁은 창에서 보는 사람에게만 해당한다.
