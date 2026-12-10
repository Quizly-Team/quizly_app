import { NativeTabs } from "expo-router/native-tabs";

// 두 OS 의 시스템 탭바 (사람 결정 2026-12-07, docs/ai/plan/22.md Q1, Q2). 칸의 차례와 글자는 피그마 5칸 예시 (722:3493) 다.
// 아이콘은 피그마 Lucide 이름에 가까운 OS 기본 기호다. iOS 는 SF Symbol (sf), Android 는 Material Symbol (md). 짝은 디자이너 확인 D3
export default function TabsLayout() {
  // React Compiler 가 이 JSX 를 한 번만 만들면 다크 전환 때 expo-router 가 다시 불러도 Android 탭바 색이 그대로다 (docs/ai/plan/22.md Step 7)
  "use no memo";
  return (
    // Android 기본 탭바는 4칸 이상이면 고르지 않은 칸의 글자를 숨긴다. 피그마 "아이콘과 글자를 항상 함께" 라 늘 보인다 (Q6)
    <NativeTabs labelVisibilityMode="labeled">
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf="house" md="home" />
        <NativeTabs.Trigger.Label>홈</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="workbooks">
        <NativeTabs.Trigger.Icon sf="book" md="menu_book" />
        <NativeTabs.Trigger.Label>문제집</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="wrong-notes">
        <NativeTabs.Trigger.Icon sf="square.and.pencil" md="edit_note" />
        <NativeTabs.Trigger.Label>오답 노트</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="analysis">
        <NativeTabs.Trigger.Icon sf="chart.bar" md="bar_chart" />
        <NativeTabs.Trigger.Label>분석</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="me">
        <NativeTabs.Trigger.Icon sf="person" md="person" />
        <NativeTabs.Trigger.Label>내 정보</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
