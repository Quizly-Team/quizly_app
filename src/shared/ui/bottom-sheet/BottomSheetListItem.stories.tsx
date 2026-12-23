import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { BottomSheetListItem, type BottomSheetListItemProps } from "./BottomSheetListItem";

// 피그마 Bottom Sheet/List Item 세트 (415:3944) 설명과 문서 프레임 (401:402) 의 목록 줄 절을 옮겼다
const DESCRIPTION = `목록을 넣을 때는 Bottom Sheet / List Item을 씁니다. 글자는 제목과 같은 20에서 시작하고, 누를 때 회색 면은 시트 양 끝까지 깔립니다. 고른 항목은 굵은 글자와 오른쪽 체크로 표시합니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

범용 Bottom Sheet 안 목록 한 줄. 글자는 시트 제목과 같은 20에서 시작하고, 누를 때 회색 면(interaction/neutral/pressed)은 시트 양 끝까지 깔림(시트 좌우 여백 20만큼 바깥으로). 고른 항목은 굵은 글자 + 오른쪽 체크(primary). 높이 56`;

const styles = StyleSheet.create({
  // 시트의 좌우 여백 20 안에 놓는다. 누름 면이 그 밖으로 번진다
  canvas: { paddingHorizontal: SPACING["20"], paddingVertical: SPACING["16"] },
});

// 그림은 state 가 쥔다 (Switch story 와 같다)
function Item({
  onSelect,
  ...args
}: BottomSheetListItemProps & { onSelect: (selected: boolean) => void }) {
  const [selected, setSelected] = useState(args.selected);
  useEffect(() => setSelected(args.selected), [args.selected]);
  return (
    <BottomSheetListItem
      {...args}
      selected={selected}
      onPress={() => {
        setSelected(!selected);
        onSelect(!selected);
        args.onPress();
      }}
    />
  );
}

const meta = {
  title: "Components/BottomSheetListItem",
  component: BottomSheetListItem,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DESCRIPTION } } },
  // 피그마 기본 variant (State=Default, Label 항목)
  args: { label: "항목", selected: false, onPress: fn() },
  argTypes: { testOnly_pressed: { table: { disable: true } } },
  decorators: [
    (Story) => (
      <View style={styles.canvas}>
        <Story />
      </View>
    ),
  ],
  // 누르면 Controls 의 selected 도 같이 바꾼다
  render: function Render(args) {
    const [, updateArgs] = useArgs<BottomSheetListItemProps>();
    return <Item {...args} onSelect={(selected) => updateArgs({ selected })} />;
  },
} satisfies Meta<typeof BottomSheetListItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
