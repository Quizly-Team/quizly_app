import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { Segmented } from "../../shared/ui/segmented/Segmented";

const useTones = themed((c) =>
  StyleSheet.create({
    screen: { backgroundColor: c.background.normal },
    title: { color: c.gray.normal },
  }),
);

type Period = "day" | "week" | "month";
type Basis = "question" | "explanation";
type Filter = "all" | "correct" | "wrong" | "blank";

// 기기에서 눌러 보는 화면이다. 크기 둘, 폭 둘, 아이콘, 비활성 칸을 늘어놓는다
export default function SegmentedGallery() {
  const t = useTones();
  const [period, setPeriod] = useState<Period>("day");
  const [view, setView] = useState<Basis>("question");
  const [filter, setFilter] = useState<Filter>("all");
  const [mediumPeriod, setMediumPeriod] = useState<Period>("week");
  return (
    <ScrollView
      style={t.screen}
      contentContainerStyle={styles.content}
      // iOS 26 머리줄은 투명해서 그 높이만큼 내용을 내려야 한다 (#92)
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.header}>
        <Text style={[TYPOGRAPHY["text-1lg"].bold, t.title, styles.grow]}>학습 기록</Text>
        <Segmented
          width="hug"
          value={period}
          onChange={setPeriod}
          items={[
            { value: "day", label: "일" },
            { value: "week", label: "주" },
            { value: "month", label: "월" },
          ]}
        />
      </View>
      <Segmented
        value={view}
        onChange={setView}
        items={[
          { value: "question", label: "문제" },
          { value: "explanation", label: "해설" },
        ]}
      />
      <Segmented
        value={filter}
        onChange={setFilter}
        items={[
          { value: "all", label: "전체" },
          { value: "correct", label: "정답", icon: "circle-check" },
          { value: "wrong", label: "오답", icon: "circle-x" },
          { value: "blank", label: "미응답", icon: "minus", disabled: true },
        ]}
      />
      <Segmented
        size="medium"
        value={mediumPeriod}
        onChange={setMediumPeriod}
        items={[
          { value: "day", label: "일" },
          { value: "week", label: "주" },
          { value: "month", label: "월" },
        ]}
      />
      <View style={styles.start}>
        <Segmented
          size="medium"
          width="hug"
          value={mediumPeriod}
          onChange={setMediumPeriod}
          items={[
            { value: "day", label: "일간" },
            { value: "week", label: "주간" },
            { value: "month", label: "월간", disabled: true },
          ]}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: SPACING["24"], gap: SPACING["24"] },
  header: { flexDirection: "row", alignItems: "center", gap: SPACING["16"] },
  grow: { flex: 1 },
  // 세로 묶음에서 hug 트랙이 늘어나지 않게 한다
  start: { alignItems: "flex-start" },
});
