import { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";

import { LAYOUT, SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { TabBar } from "../../shared/ui/tab/TabBar";

// 기기에서 Tab 을 눌러 보는 화면. 크기, 배치, 아이콘, 알림 점, 비활성을 한 번씩 놓는다
export default function TabGallery() {
  const s = useStyles();
  const [large, setLarge] = useState("all");
  const [medium, setMedium] = useState("all");
  const [hug, setHug] = useState("all");
  const [icon, setIcon] = useState("solved");
  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.content}
      // iOS 26 머리줄은 투명해서 그 높이만큼 내용을 내려야 한다 (#92)
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={s.caption}>Large, Fill, 알림 점</Text>
      <TabBar
        value={large}
        onChange={setLarge}
        items={[
          { key: "all", label: "전체" },
          { key: "ox", label: "OX" },
          { key: "choice", label: "객관식" },
          { key: "short", label: "주관식", notification: true },
        ]}
      />
      <Text style={s.caption}>Medium, Fill, 비활성 탭</Text>
      <TabBar
        size="medium"
        value={medium}
        onChange={setMedium}
        items={[
          { key: "all", label: "전체" },
          { key: "ox", label: "OX" },
          { key: "choice", label: "객관식", disabled: true },
        ]}
      />
      <Text style={s.caption}>Large, Hug, 넘치면 옆으로</Text>
      <TabBar
        layout="hug"
        value={hug}
        onChange={setHug}
        items={[
          { key: "all", label: "전체" },
          { key: "ox", label: "OX" },
          { key: "choice", label: "객관식" },
          { key: "short", label: "주관식" },
          { key: "essay", label: "서술형" },
          { key: "confused", label: "헷갈림", notification: true },
          { key: "wrong", label: "다시 풀어 볼 오답" },
          { key: "bookmark", label: "북마크한 문제" },
          { key: "recent", label: "최근 푼 문제" },
        ]}
      />
      <Text style={s.caption}>Medium, Hug, 아이콘</Text>
      <TabBar
        size="medium"
        layout="hug"
        value={icon}
        onChange={setIcon}
        items={[
          { key: "solved", label: "맞힌 문제", icon: "circle-check" },
          { key: "wrong", label: "틀린 문제", icon: "circle-x" },
          { key: "hint", label: "힌트 본 문제", icon: "lightbulb" },
        ]}
      />
    </ScrollView>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    screen: { backgroundColor: c.background.normal },
    content: {
      padding: SPACING["24"],
      gap: SPACING["16"],
      width: "100%",
      maxWidth: LAYOUT["readable-max"],
    },
    caption: { ...TYPOGRAPHY["text-2sm"].medium, color: c.gray.alternative },
  }),
);
