---
id: 37
verdict: pass
---

## 감사 범위

기준은 `git diff origin/dev` (브랜치 `chore/#37`, 4d5cc2f) 와 미추적 `src/shared/layout/slop.ts`, `slop.test.ts`, 승인된 `docs/ai/plan/37.md`. `docs/ai/plan/{31,36}.md` 는 범위 밖이라 보지 않았다.

UI 에 닿는 파일은 둘이다.

- `src/shared/ui/button/Button.tsx` (`labelBox.minWidth` 를 `TOUCH_MIN` 으로, import 변경)
- `src/shared/layout/touchSlop.ts` (`TOUCH_MIN` 을 `Platform.OS` 로 고름. Button, Checkbox 가 이 값을 따른다)

`Checkbox.tsx`, `Callout.tsx` 는 diff 가 없고 값만 따라 바뀐다. 그래서 이 둘은 코드를 읽어 새 값으로 다시 계산했다. 화면 파일 (`src/app/`) 은 diff 가 없고 `index.tsx` 는 `Text` 하나다. `npx vitest run` 은 5 파일 23 테스트 통과다.

## 1. 고정 px

| 파일:행 | 값 | 판정 |
| --- | --- | --- |
| `Button.tsx:248` | `minWidth: TOUCH_MIN` | 통과. 이전 `LAYOUT["touch-min"]` 40 이 `TOUCH_MIN` 으로 바뀐 줄이고 새 숫자 리터럴이 없다 |

diff 의 `+` 줄에 `padding`, `margin`, `gap`, `borderRadius`, `fontSize`, `width`, `height` 숫자와 `#` 색 문자열이 없다. 위 한 줄이 전부다. `src/` 전체에서 터치 계산에 `LAYOUT["touch-min"]` 을 쓰는 곳도 없다 (남은 것은 `theme.ts` 의 값과 `theme.test.ts` 의 생성물 기대값 두 곳뿐이다).

## 2. 화면 두 벌

없다. `Tablet`, `Phone`, `Mobile`, `Desktop` 이 붙은 파일과 컴포넌트가 없다. `.ios.tsx`, `.android.tsx` 가 없다. `useBreakpoint()` 로 컴포넌트를 통째 바꾸는 분기가 없다. OS 마다 다른 것은 `TOUCH_MIN` 숫자 하나이고 한 컴포넌트 안에서 스타일 값만 갈린다. 허용되는 형태다.

## 3. 터치 타겟

`TOUCH_MIN` 은 `Platform.OS === "android"` 면 48, 아니면 44 다 (`touchSlop.ts:7`). iOS 는 44, Android 는 48, Storybook 웹은 사람 결정 (Q1 (b)) 으로 44 다. `hitSlop` 은 전부 `touchSlop(보이는 크기)` 에서 오고 숫자를 박은 것이 없다. 계산은 `resolveSlop(min, size) = max(0, (min - size) / 2)` 이고 `slop.test.ts` 가 계산 두 경우를 본다.

터치 영역은 `보이는 크기 + 2 x hitSlop` 이다. 표에서 iOS, Android 순이다.

| 요소 | 파일:행 | 보이는 크기 | hitSlop (iOS, Android) | 자르는 조상, 덮는 형제 | 터치 영역 (iOS, Android) | 판정 |
| --- | --- | --- | --- | --- | --- | --- |
| Button Small | `Button.tsx:98,104` | 높이 32, 폭 `minWidth` | 위아래 6, 8 | 없음 | 높이 44, 48. 폭 하한 44, 48 | 통과 |
| Button Medium | `Button.tsx:112` | 높이 40 | 위아래 2, 4 | 없음 | 높이 44, 48. 폭 하한 44, 48 | 통과 |
| Button Large, XLarge | `Button.tsx:120,128` | 높이 48, 56 | 0 | 없음 | 높이 48, 56 | 통과 |
| Button Text 변형 | `Button.tsx:250` | 위 Button 과 같은 높이. `paddingHorizontal` 8 과 `marginHorizontal` -8 | 위아래는 위 Button 과 같음 | 부모가 RN `View` 면 해당 없음 | 폭 하한 44, 48 (패딩 포함, Yoga 는 border-box) | 통과 |
| IconButton Small | `Button.tsx:147` | 32x32 | 사방 6, 8 | 없음 | 44x44, 48x48 | 통과 |
| IconButton Medium | `Button.tsx:148` | 40x40 | 사방 2, 4 | 없음 | 44x44, 48x48 | 통과 |
| IconButton Large, XLarge | `Button.tsx:149,151` | 48, 56 | 0 | 없음 | 48, 56 | 통과 |
| Ghost Small | `Button.tsx:164` | 원 24, 자리 16 | 사방 10, 12 (자리에서 14, 16) | 없음 | 44x44, 48x48 | 통과 |
| Ghost Medium | `Button.tsx:165` | 원 32, 자리 20 | 사방 6, 8 (자리에서 12, 14) | 없음 | 44x44, 48x48 | 통과 |
| Ghost Large | `Button.tsx:166` | 원 40, 자리 24 | 사방 2, 4 (자리에서 10, 12) | 없음 | 44x44, 48x48 | 통과 |
| Checkbox Medium | `Checkbox.tsx:49` | 칸 24 | 사방 10, 12 | 없음 | 44x44, 48x48 | 통과 |
| Checkbox Small | `Checkbox.tsx:51` | 칸 20 | 사방 12, 14 | 없음 | 44x44, 48x48 | 통과 |

Ghost Large 의 자리 (아이콘 24) 에서 본 번짐은 사방 10, 12 다 (원이 자리 밖으로 8 번지고 `hitSlop` 이 2, 4 더한다). 계획 0-5 표와 `SKILL.md` 123행의 숫자와 같다.

폭은 Button 에 가로 `hitSlop` 이 없어 `minWidth` 가 가로 누르는 범위다. `labelBox.minWidth` 가 `TOUCH_MIN` 이므로 짧은 글자도 44, 48 을 지킨다 (이전 40 은 두 하한 모두 미달이었다). IconButton, Checkbox 는 정사각형이라 `hitSlop` 이 가로와 세로를 같이 채운다.

### Callout 안 링크와 닫기 (코드 읽어 계산. Callout 상자는 `overflow` 없음, `Callout.tsx:91`)

상자 `paddingVertical` 16, `paddingLeft` 20, `paddingRight` 16, 글 칸과 닫기 사이 `gap` 12. 닫기는 Ghost Medium (자리 20, 원 32, 음수 margin -6).

| 자리 | iOS 44 | Android 48 | 판정 |
| --- | --- | --- | --- |
| 닫기 터치에서 상자 위 끝까지 | 4 | 2 | 패딩 안 |
| 닫기 터치에서 상자 오른쪽 끝까지 | 4 | 2 | 패딩 안 |
| 닫기 터치에서 상자 아래 끝까지 (제목 없는 52 높이) | 4 | 2 | 패딩 안 |
| 닫기 터치 왼쪽과 글 칸 오른쪽 끝 | 0 (gap 12 와 번짐 12) | 글 칸에 2 겹침 | 닫기가 뒤 형제라 그 자리는 닫기로 간다. 글 칸에서 그 자리에 누르는 요소가 오는 것은 링크가 글 칸 폭을 다 채울 때뿐이고 상자 폭이 약 200 보다 좁을 때다. 폰 폭에서 일어나지 않는다 |
| 링크 (Text Small) 터치 아래에서 상자 아래 끝까지 | 10 | 8 | 패딩 안 |
| 링크 터치 위쪽과 설명 글자 | 2 겹침 | 4 겹침 | 설명은 누르는 요소가 아니고 링크가 뒤 형제라 그 자리는 링크로 간다 |
| 링크 터치의 왼쪽 번짐 (음수 margin -8) | gap 12 안 | gap 12 안 | 아이콘 칸은 누르는 요소가 아니다 |

번진 터치가 상자 바깥으로 나가지 않는다. 상자에 `overflow`, 스크롤 상자가 없고 부모가 모두 RN `View` 다. 따라서 Callout 의 "번진 터치는 패딩 안" 전제가 iOS 44, Android 48 에서 그대로 맞다. 닫기의 바깥 모서리 점이 상자 모서리 둥근 면 밖으로 약 2 나가는 것 (Android) 은 `overflow` 가 없어 잘리지 않고, 투명한 모서리 조각이 닫기로 가는 정도다. 지적하지 않는다.

### Button `minWidth` 변경의 배치 영향

- 폭 하한이 40 에서 44 (iOS), 48 (Android) 로 올랐다. 영향받는 것은 짧은 글자 Button 뿐이다. 글자 폭 + `paddingHorizontal` 이 이미 48 이상인 Solid, Outlined 는 그대로다. 변하는 것은 두 글자 안팎의 Text 변형과 Small 이다 (계획 실측으로 Small 40.05, Medium 41.78, Large 43.55 가 48 이 됨, 웹 44 기준 차이 픽셀 7766, 7752).
- 태블릿과 폰에서 같은 값이다. `useBreakpoint()` 분기가 없고 `minWidth` 는 하한이라 폰 폭 (약 360 이상) 에서 가로 배치를 깨지 않는다. 폰에서 최악은 한 줄에 `minWidth` 만큼 더 차지하는 것이고 최대 8 이다.
- Text 변형은 `marginHorizontal` -8 이라 자리 폭이 보이는 폭보다 16 작다. 짧은 글자 Text 버튼의 자리 폭이 iOS 28, Android 32 로 OS 마다 4 다르다. 옆 요소 위치가 4 다르다 (계획 §6-5 에 적힌 사람 결정 (a) 의 대가이고 지적하지 않는다).
- Storybook 웹은 `Platform.OS` 가 `web` 이라 44 로 그린다 (Q1 (b), 사람 결정). Chromatic 은 iOS 폭만 지키고 Android 48 폭은 스냅샷에 없다. 사람이 눈으로 볼 항목에 넣었다.

### 터치 최소값 단언 (`theme.test.ts`)

옛 "touch-min 40 고정" 단언 (`LAYOUT` 의 `touch-min` 40 만 담은 것) 은 `LAYOUT` 생성물 기대값 (4개 키 전체 일치) 으로 남았고, 터치 하한은 새 단언이 본다.

```
expect(PLATFORM.ios.touch.min).toBeGreaterThanOrEqual(44);
expect(PLATFORM.android.touch.min).toBeGreaterThanOrEqual(48);
```

두 하한 (Apple HIG 44pt, Material 48dp) 을 정확히 지킨다. 약화가 아니라 `CLAUDE.md` 옛 77행이 정한 교체다. `touchSlop.test.ts` 삭제는 이 단언의 약화가 아니다. 파일이 `react-native` 를 import 하게 돼서 vitest 가 못 읽기 때문이고, 계산 단언은 `slop.test.ts` (`resolveSlop(48, 20) = 14`, `resolveSlop(44, 32) = 6`, 하한 이상이면 0) 로 옮겨졌다. Critical 아님.

## 4. theme 생성물

`src/shared/constants/theme.ts` 가 diff 에 있고 같은 diff 에 `scripts/build-tokens.mjs` 변경 (`TOKENS_SHA` 와 Platform 두 세트, `PLATFORM` 내보내기) 이 있다. 머리의 소스 SHA 가 스크립트의 `TOKENS_SHA` 와 같다 (`708f43068501ef58f0083b2d55bd5fba423ec3d5`). `shasum` 이 계획이 적은 생성 결과 `cc53c4704f978685d8bcba59061d213af362082d` 와 같고 diff 가 `24 insertions(+), 2 deletions(-)` 로 계획과 같다. 손으로 고친 흔적이 없다. 통과.

## Critical

없다.

## 사람이 눈으로 볼 것

코드로 못 거른 것이다. 번짐은 hit test 라 story 와 Chromatic 에는 안 보인다.

1. 태블릿 AVD (Android, `TOUCH_MIN` 48) 에서 Button Small 위아래 가장자리 8 바깥 점을 눌러 눌리는지. Checkbox Small 칸 20 바깥 14 점, IconButton Small 32 바깥 8 점도 같이.
2. Callout 이 놓인 화면에서 Android 닫기 터치 왼쪽 2 가 글 칸에 겹친다. 링크가 줄 끝까지 가는 좁은 폭에서 닫기와 링크 어느 쪽이 눌리는지. 태블릿 폭에서는 해당 없음이라 폰 AVD (아직 없음) 가 필요하다.
3. 폰 AVD 에서 두 글자 Text 변형 버튼이 한 줄에 여러 개 놓인 곳의 폭. `minWidth` 48 때문에 옆 요소가 최대 8 밀린다.
4. iOS 시뮬레이터 (런타임 설치 선행) 에서 `TOUCH_MIN` 이 44 로 고르는지. `Platform.OS` 선택 식은 RN 을 import 해서 vitest 가 못 읽고 어떤 자동 테스트도 이 선택을 보지 않는다. `theme.test.ts` 는 두 값의 하한만 본다.
5. Chromatic 에서 `Components/Button/Label Buttons` 라이트와 다크, `Foundations/Colors` 라이트와 다크 넷만 바뀌어야 한다. 그 밖이 바뀌면 지적한다.

(ponytail) 건드리지 않은 것: 기기와 Chromatic 실측, `PLATFORM` 값을 직접 바꾼 시나리오. 지적 사항은 없다. 확인한 것은 코드 읽기와 `shasum`, `vitest` 뿐이다.
