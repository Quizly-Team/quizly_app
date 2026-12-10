---
id: 22
verdict: pass
---

## 감사 범위

기준은 `origin/dev` 대비 워킹트리 (미추적 포함). 대상 밖은 `docs/ai/` 의 31, 45, 46, 47 미추적 파일. 계획은 `docs/ai/plan/22.md` (3회차, approved). 기기 실행은 하지 않았고 코드와 파일만 읽었다.

본 파일:

- `src/app/_layout.tsx` (Stack 에 `(tabs)` 를 `headerShown: false` 로 둠)
- `src/app/index.tsx` 삭제, `src/app/(tabs)/index.tsx` 신규 (`git show origin/dev:src/app/index.tsx` 와 diff 빈 출력, 내용 그대로 이동)
- `src/app/(tabs)/_layout.tsx` (`NativeTabs` 와 탭 다섯)
- `src/app/(tabs)/workbooks.tsx`, `wrong-notes.tsx`, `analysis.tsx`, `me.tsx` (각 `return null`)
- `patches/react-native-screens+4.30.1.patch` (Android 네이티브 Kotlin 한 곳)
- `package.json` (`patch-package` devDependency, `postinstall`), `package-lock.json` (추가 30개, 삭제 0줄)

JS 로 그리는 UI 는 `(tabs)/index.tsx` 의 글 하나뿐이다. 나머지는 OS 가 그리는 시스템 탭바와 빈 화면이다.

## 1. 고정 px

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `src/app/(tabs)/index.tsx:12-16` | `flex: 1`, `alignItems`, `justifyContent` 만 있음. 이전 `index.tsx` 와 동일 | 통과. `flex: 1` 은 예외 항목이다. px, 색, 글자 크기 없음 |
| `src/app/(tabs)/_layout.tsx` | 크기, 색 prop 을 하나도 주지 않음 (계획 0-5, Q5 "배경화면 색 따름") | 통과. 손으로 박은 값이 없다 |
| `src/app/(tabs)/{workbooks,wrong-notes,analysis,me}.tsx` | `return null` | 해당 없음 |
| `patches/react-native-screens+4.30.1.patch` | Kotlin 의 `toPixelFromDIP(it)` 로 `labelStyle.fontSize` 를 DIP 로 넣는 코드. 앱 스타일 값이 아님 | 해당 없음. 계획 0-6 대로 크기를 안 주면 Material 12dp 를 그대로 둔다 |

grep 으로 `src/app` 의 px, `#색` 패턴을 확인했고 해당 행이 없다.

## 2. 화면 두 벌

없다. `src/app` 에 `Tablet`, `Phone`, `Mobile`, `Desktop` 이름이 없고, `.ios.tsx` 와 `.android.tsx` 가 `src` 전체에 없고, `useBreakpoint` 로 컴포넌트를 통째 바꾸는 분기가 없다. 탭 라우트 화면은 5개 모두 하나씩이다. OS 마다 다른 것은 `NativeTabs` 가 고르는 시스템 탭바뿐이고 이는 화면 두 벌이 아니라 OS 부품이다 (사람 결정 Q1, Q2).

## 3. 터치 타겟

| 요소 | 파일:행 | 보이는 크기 | hitSlop | 자르는 조상, 덮는 형제 | 터치 영역 | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| 탭 칸 5개 (OS 탭바) | `src/app/(tabs)/_layout.tsx:9-28` | OS 가 정함. Material 3 NavigationBar, UIKit UITabBar | 없음 | 해당 없음. 번지는 요소 (hitSlop, 음수 margin) 를 놓지 않음 | OS 기본 (칸이 폭을 5등분). 폰 360dp 에서 칸 폭 72dp, 높이 80dp 안팎 | 통과. RN `Pressable`, `onPress`, `hitSlop` 이 diff 에 없다. 손으로 만든 누르는 요소가 없어 `TOUCH_MIN` 을 적용할 대상이 아니다 |
| 홈 글 | `src/app/(tabs)/index.tsx:6` | 글 하나 | 없음 | 해당 없음 | 누르지 않음 | 해당 없음 |

`theme.test.ts`, `touchSlop.ts`, `theme.ts` 는 diff 에 없다. `touch.min` 단언을 약화한 흔적이 없다 (`src/shared` 변경 0).

## 4. theme 생성물

`src/shared/constants/theme.ts` 는 diff 에 없다. `src/shared`, `scripts`, `app.json`, `.storybook` 도 변경 0이다. 통과.

## 계획 대조

| 항목 | 결과 |
| --- | --- |
| Step 1 `_layout.tsx` | 계획 코드와 같다 (주석 포함) |
| Step 2 홈 이동 | `origin/dev` 판과 diff 빈 출력, `src/app/index.tsx` 없음 |
| Step 3 `(tabs)/_layout.tsx` | 31행, 계획 코드와 같다. `labelVisibilityMode="labeled"` 있음 (Q6 (a)) |
| Step 4 빈 화면 넷 | 각 4행, 함수 이름 계획과 같다 |
| Step 5 패치 | `shasum -a 256` 이 `107c66fa...ddee` 로 계획값과 같고 30행. `node_modules/react-native-screens/.../TabsAppearanceApplicator.kt` 에 `quizly 패치` 1건, `toPixelFromSP` 0건 (패치가 입혀져 있음). `package.json` 은 devDependency 와 `"postinstall": "patch-package --error-on-fail"` 두 곳만 바뀜. `package-lock.json` 은 추가 30개, 삭제 0줄 |

## Critical

없다. 태블릿과 폰 어느 사이즈에서도 깨질 고정 px, 두 벌 화면, 터치 미달, 생성물 수정이 코드에서 발견되지 않았다.

참고 (지적 아님, 사람이 판단):

- `src/app/(tabs)/index.tsx:6` 에는 위 Safe Area 를 챙기는 코드가 없다. 지금은 가운데 정렬한 글 하나라 태블릿, 폰 모두 상태 표시줄과 겹치지 않는다. 헤더를 껐으므로 (`_layout.tsx:7`) 이후 탭 화면이 위쪽에 내용을 놓으면 폰 노치와 상태 표시줄 밑으로 들어간다. 계획 §6-7 이 이미 인지했고 첫 탭 화면 작업이 챙기는 것으로 넘겼다.

## 사람이 눈으로 볼 것

1. 폰 AVD (없으면 생성이 선행) 에서 5칸의 글자 "오답 노트" (공백 포함 4자) 가 한 줄로 들어가는지, 잘리거나 두 줄로 꺾이지 않는지. 칸 폭 약 72dp 에서 12dp 글자. 작은 폰 (320dp 폭) 이면 더 빠듯하다.
2. 폰과 태블릿 AVD 에서 `labelVisibilityMode="labeled"` 로 5칸 모두 아이콘과 글자가 보이는지.
3. 태블릿 AVD (`ifent_tab_a15`) 에서 5칸이 폭 전체로 늘어나 칸 사이가 지나치게 벌어지지 않는지. OS 기본이라 막지 않고 D1 로 디자이너에게 넘길 수 있다.
4. 아이패드 시뮬레이터에서 시스템이 탭바를 위나 옆에 두는지 (계획 §5 기기 9, D1). iOS 시뮬레이터 런타임이 아직 0개라 선행 조건이 있다.
5. 홈 화면에서 헤더가 사라졌는지, "Quizly" 글이 탭바에 가리지 않고 가운데에 오는지 (두 사이즈).
6. 빈 화면 넷 (문제집, 오답 노트, 분석, 내 정보) 이 두 사이즈에서 에러 없이 비어 있고 탭 전환이 되는지.
7. 휴대폰 시스템 글자 크기를 최대로 올렸을 때 Android 탭 글자가 커지지 않는지 (패치 효과, Android 개발 빌드를 다시 만든 뒤). iOS 는 계획이 "모른다" 로 적었으니 시뮬레이터에서 큰 글자 설정으로 확인.
8. 시스템 다크 모드로 바꿨을 때 Android 탭바 색이 따라가는지 (계획 §6-4).
