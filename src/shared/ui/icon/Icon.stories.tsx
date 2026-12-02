import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, Text, View } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { ICON_SIZE, ICON_STROKE, ICONS, Icon, type IconName } from "./Icon";

// 피그마 Icon 페이지(62:2)도 토큰 페이지와 같은 기초 요소라 Components 가 아니라 Foundations 에 둔다
const meta = { title: "Foundations" } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const NAMES = Object.keys(ICONS) as IconName[];
const WEIGHTS = Object.keys(ICON_STROKE) as (keyof typeof ICON_STROKE)[];

// 열의 뜻을 글자로 적는다. 굵기나 크기 값이 바뀌면 글자 diff 로도 보인다
const LEGEND = WEIGHTS.map((w) => `${w} ${ICON_STROKE[w]}: ${ICON_SIZE.join(" ")}`).join(", ");

// 스타일 없는 글자는 다크에서 안 보인다
const useLabel = themed(
  (c) =>
    StyleSheet.create({ label: { ...TYPOGRAPHY["text-2xs"].regular, color: c.gray.normal } }).label,
);

const styles = StyleSheet.create({
  column: {
    gap: SPACING["16"],
    padding: SPACING["16"],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING["8"],
  },
});

// color 를 넘기지 않는다. 기본값 gray/normal 이 걸리는지 이 story 가 보여 준다
function IconGrid() {
  const label = useLabel();
  return (
    <View style={styles.column}>
      <Text style={label}>{LEGEND}</Text>
      {NAMES.map((name) => (
        <View key={name} style={styles.row}>
          {WEIGHTS.flatMap((weight) =>
            ICON_SIZE.map((size) => (
              <Icon key={`${weight}-${size}`} name={name} size={size} weight={weight} />
            )),
          )}
          <Text style={label}>{name}</Text>
        </View>
      ))}
    </View>
  );
}

export const Icons: Story = { render: () => <IconGrid /> };
