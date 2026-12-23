import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { Chip, type ChipSize } from "../../shared/ui/chip/Chip";

// 피그마 Chip 문서 프레임 (95:391) 의 예시 글
const TYPES = ["OX", "객관식", "주관식", "서술형"];
const SORTS = ["전체", "날짜순", "주제순"];
const SIZES: ChipSize[] = ["small", "medium", "large"];

const useStyles = themed((c) =>
  StyleSheet.create({
    screen: { backgroundColor: c.background.normal },
    content: { padding: SPACING["24"], gap: SPACING["32"] },
    section: { gap: SPACING["12"] },
    title: { ...TYPOGRAPHY["text-1rg"].semibold, color: c.gray.normal },
    row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: SPACING["8"] },
  }),
);

export default function ChipGallery() {
  const styles = useStyles();
  const [types, setTypes] = useState<string[]>(["OX"]);
  const [sort, setSort] = useState(SORTS[0]);
  const [filter, setFilter] = useState(false);
  const [isDisabledOn, setIsDisabledOn] = useState(true);
  const toggleType = (type: string) =>
    setTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]));
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      // iOS 26 머리줄은 투명해서 그 높이만큼 내용을 내려야 한다 (#92)
      contentInsetAdjustmentBehavior="automatic"
    >
      {SIZES.map((size) => (
        <View key={size} style={styles.section}>
          <Text style={styles.title}>{`${size} 여러 개 고르기`}</Text>
          <View style={styles.row}>
            {TYPES.map((type) => (
              <Chip
                key={type}
                size={size}
                label={type}
                selected={types.includes(type)}
                onPress={() => toggleType(type)}
              />
            ))}
          </View>
        </View>
      ))}
      <View style={styles.section}>
        <Text style={styles.title}>하나 고르기</Text>
        <View style={styles.row}>
          {SORTS.map((label) => (
            <Chip
              key={label}
              size="medium"
              label={label}
              selected={sort === label}
              onPress={() => setSort(label)}
            />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.title}>아이콘</Text>
        <View style={styles.row}>
          {SIZES.map((size) => (
            <Chip
              key={size}
              size={size}
              label="필터"
              iconLeft="search"
              iconRight="chevron-down"
              selected={filter}
              onPress={() => setFilter(!filter)}
            />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.title}>비활성 (옆 칩으로 선택을 바꾼다)</Text>
        <View style={styles.row}>
          {SIZES.map((size) => (
            <Chip
              key={size}
              size={size}
              label="비활성"
              selected={isDisabledOn}
              disabled
              onPress={() => {}}
            />
          ))}
          <Chip
            size="medium"
            label="선택 바꾸기"
            selected={isDisabledOn}
            onPress={() => setIsDisabledOn(!isDisabledOn)}
          />
        </View>
      </View>
    </ScrollView>
  );
}
