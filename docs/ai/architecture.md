# 구조 (FSD 최소)

```
src/app/      expo-router 경로. 화면을 내보내는 한 줄만 둔다
src/pages/    화면 하나 (또는 한 흐름) 가 한 슬라이스
  <slice>/model/   순수 로직과 저장. react-native 를 import 하지 않는다 (vitest). 저장 (AsyncStorage) 파일은 테스트하는 모듈이 import 하지 않는다
  <slice>/ui/      화면, 그 화면만 쓰는 부품, 경로와 잇는 코드
src/shared/   여러 화면이 같이 쓰는 것
```

- 의존은 `app → pages → shared` 한 방향. 슬라이스끼리 import 하지 않는다. 둘 이상이 쓰면 `shared` 로 올린다
- `entities`, `widgets` 층은 아직 없다. 두 화면이 같은 도메인 모델이나 같은 묶음 부품을 쓸 때 만든다
- barrel `index.ts` 를 두지 않는다
- 화면 컴포넌트는 상태와 콜백을 props 로만 받는다. 라우터와 Context 는 `ui/` 의 경로 연결 파일이 잇는다. 그래서 Storybook 이 라우터 없이 화면을 그린다
- 기존 `src/features/gallery` 는 개발 전용 갤러리라 그대로 둔다

## 왜

- 경로 파일에 화면을 두면 Storybook 에서 못 그리고 (expo-router 가 `src/app` 의 모든 파일을 경로로 만든다) 로직이 경로마다 흩어진다
- 층을 다 만들면 빈 폴더와 한 번만 쓰는 추상이 생긴다. 지금 필요한 `pages` 와 `shared` 만 둔다

첫 슬라이스는 `src/pages/onboarding` (#137).
