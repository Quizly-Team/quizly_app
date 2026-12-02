import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { Fragment, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import { SPACING } from "../../constants/theme";
import { Button, IconButton } from "./Button";

const meta = { title: "Components/Button" } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const SIZES = ["small", "medium", "large", "xlarge"] as const;
// Text 와 Ghost 에는 XLarge 가 없다
const SIZES_TO_LARGE = ["small", "medium", "large"] as const;
const COLORS = ["primary", "assistive"] as const;
// 피그마 열의 Default, Pressed, Disabled. Hover 는 옮기지 않았다
const STATES = [{}, { testOnly_pressed: true }, { disabled: true }] as const;

const press = () => undefined;

const styles = StyleSheet.create({
  stack: {
    gap: SPACING["24"],
    padding: SPACING["16"],
  },
  // alignItems 를 주지 않으면 stretch 라 크기가 다른 버튼이 같은 높이로 늘어난다
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING["16"],
  },
});

// 피그마 세트와 같은 배치다. 행은 크기, 열은 묶음마다 Default, Pressed, Disabled
function Grid<S extends string, G>(props: {
  sizes: readonly S[];
  groups: readonly G[];
  cell: (size: S, group: G, state: (typeof STATES)[number]) => ReactNode;
}) {
  return props.sizes.map((size) => (
    <View key={size} style={styles.row}>
      {props.groups.flatMap((group, g) =>
        STATES.map((state, s) => (
          <Fragment key={`${g}-${s}`}>{props.cell(size, group, state)}</Fragment>
        )),
      )}
    </View>
  ));
}

export const LabelButtons: Story = {
  render: () => (
    <View style={styles.stack}>
      <Grid
        sizes={SIZES}
        groups={[...COLORS, "negative"] as const}
        cell={(size, color, state) => (
          <Button label="버튼" size={size} color={color} onPress={press} {...state} />
        )}
      />
      <Grid
        sizes={SIZES}
        groups={COLORS}
        cell={(size, color, state) => (
          <Button
            variant="outlined"
            label="버튼"
            size={size}
            color={color}
            onPress={press}
            {...state}
          />
        )}
      />
      <Grid
        sizes={SIZES_TO_LARGE}
        groups={COLORS}
        cell={(size, color, state) => (
          <Button
            variant="text"
            label="버튼"
            size={size}
            color={color}
            onPress={press}
            {...state}
          />
        )}
      />
      {/* 피그마 격자는 아이콘을 끈 모양이라 크기별 아이콘과 간격을 한 줄 더 그린다 */}
      <View style={styles.row}>
        {SIZES.map((size) => (
          <Button
            key={size}
            label="버튼"
            size={size}
            iconLeft="check"
            iconRight="chevron-down"
            onPress={press}
          />
        ))}
        {SIZES_TO_LARGE.map((size) => (
          <Button
            key={size}
            variant="text"
            label="버튼"
            size={size}
            iconLeft="check"
            iconRight="chevron-down"
            onPress={press}
          />
        ))}
      </View>
    </View>
  ),
};

export const IconButtons: Story = {
  render: () => (
    <View style={styles.stack}>
      <Grid
        sizes={SIZES}
        groups={
          [
            ["solid", "primary"],
            ["solid", "assistive"],
            ["outlined", "primary"],
            ["outlined", "assistive"],
          ] as const
        }
        cell={(size, [variant, color], state) => (
          <IconButton
            variant={variant}
            icon="search"
            accessibilityLabel="검색"
            size={size}
            color={color}
            onPress={press}
            {...state}
          />
        )}
      />
      <Grid
        sizes={SIZES_TO_LARGE}
        groups={COLORS}
        cell={(size, color, state) => (
          <IconButton
            variant="ghost"
            icon="search"
            accessibilityLabel="검색"
            size={size}
            color={color}
            onPress={press}
            {...state}
          />
        )}
      />
    </View>
  ),
};
