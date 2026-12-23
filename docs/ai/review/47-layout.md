---
id: 47
verdict: pass
---

## 감사 범위

기준은 `origin/dev` 대비 워킹트리 (미추적 포함) 와 승인된 계획 `docs/ai/plan/47.md`. UI 파일은 둘이다.

- `src/shared/ui/divider/Divider.tsx` (28행)
- `src/shared/ui/divider/Divider.stories.tsx` (45행)

`theme.ts`, `scripts/`, `src/shared/layout/` 은 diff 에 없다. 코드는 계획 Step 1, 2 의 글자 그대로다. 기기 실행은 하지 않았다.

## 1. 고정 px

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Divider.tsx:20` | `borderBottomWidth: 1` | 예외. 선 두께 토큰이 없고 Accordion 구분선, Button 테두리와 같은 `borderWidth` 1 예외다. `hairlineWidth` 는 피그마 1 보다 얇아 계획이 쓰지 않는다 (plan §4 0-3) |
| `Divider.tsx:21` | `borderLeftWidth: 1` | 위와 같다 |
| `Divider.tsx:21` | `height: SPACING["20"]` | 통과. 토큰 (`theme.ts` 200행) |
| `Divider.tsx:24` | `height: SPACING["12"]` | 통과. 토큰 (`theme.ts` 198행) |
| `Divider.tsx:20,21,25` | `c.line.normal`, `c.background.alternative` | 통과. 색은 모두 토큰이고 `#` 리터럴이 없다 |
| `Divider.stories.tsx:23` | `padding: SPACING["16"]` | 통과. 토큰 |

grep 의 `^\+` 패턴은 미추적 파일이라 diff 에 안 나와 두 파일을 직접 읽었다. 그 밖의 숫자 리터럴과 색 문자열은 없다.

## 2. 화면 두 벌

없다. 파일과 컴포넌트 이름에 `Tablet`, `Phone`, `Mobile`, `Desktop` 이 없고 `.ios.tsx`, `.android.tsx` 도 없다. `useBreakpoint` 도 쓰지 않는다. `type` prop 은 한 컴포넌트 안에서 스타일 하나를 고를 뿐이다.

## 3. 터치 타겟

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| 없음 | | | | | | 해당 없음 |

`Pressable`, `TouchableOpacity`, `onPress`, `hitSlop`, 음수 margin 이 둘 다 없다. 누르는 요소가 아니다. `hitSlop` 이 번지는 요소도 놓지 않았다. `theme.test.ts` 의 touch 단언은 diff 에 없다.

## 4. theme 생성물

`src/shared/constants/theme.ts` 는 diff 에 없다. 읽기만 했다 (`line.normal`, `background.alternative`, `SPACING` 12, 16, 20 이 실제로 있다). 해당 없음.

## Critical

없다.

사이즈별로 본 결과는 아래다.

- 태블릿 (기준): 세 종류 모두 깨질 요소가 없다. Horizontal 과 Section 은 `alignSelf: "stretch"` 로 놓이는 자리의 폭을 채운다. 부모가 `alignItems: "center"` 여도 폭 0 으로 줄지 않는다. Vertical 은 높이 20 고정이다.
- 폰 (축소): 폭을 px 로 박은 것이 없어 좁아져도 넘치지 않는다. Vertical 의 높이 20 은 폰에서도 같다.
- 참고 (지적 아님, plan §6-2 에 기재됨): Vertical 은 폭이 없어 세로 배치 부모 안에서는 폭이 늘어난다. 보이는 것은 왼쪽 1px 선뿐이라 모양은 같다. 가로 배치에서는 테두리 폭만큼이다. 어느 사이즈에서도 깨지지 않는다.

## 사람이 눈으로 볼 것

1. 태블릿 AVD (240dpi) 와 폰 AVD (420dpi) 에서 Horizontal 선이 1dp 로 또렷이 그려지는지. 두 밀도에서 두께가 같은지 (plan §6-1 의 미실측).
2. 다크 모드의 Section. `background.alternative` 다크 `#111111` 이 화면 바탕 `#1a1a1a` 보다 어두워 띠가 움푹 보인다. 피그마에 다크 그림이 없다 (plan §6-3, 디자이너 확인 D1). 이 값 차이는 토큰 선택의 결과라 막지 않는다.
3. Vertical 을 가로 배치 (글자 | 글자) 에 놓았을 때 높이 20 이 글자 줄 높이와 어긋나 보이지 않는지, 폭이 1 또는 2 인지.
4. 폰 폭에서 Horizontal 과 Section 이 좌우 끝까지 차는지. 부모가 `alignItems: "center"` 인 자리도 한 번 본다.
