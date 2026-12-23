import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { type ComponentRef, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { Button } from "../button/Button";
import { AnchoredTooltip, type AnchoredTooltipProps } from "./AnchoredTooltip";

const DOCS = `대상 옆에 Tooltip 말풍선을 띄운다. 버튼을 누르면 뜨고, 바깥을 누르거나 Android 뒤로 가기를 누르면 닫힌다.

- 대상은 호스트 뷰의 ref 로 준다. 여닫는 상태는 쓰는 쪽이 쥐고 onClose 에서 끈다.
- 원하는 쪽에 자리가 없고 반대쪽에 있으면 뒤집는다. 옆으로 화면을 넘으면 안으로 밀고 화살표가 대상을 따라간다.
- 등장과 퇴장은 Compose Material3 Tooltip 처럼 0.8 배에서 커지며 나타나고 줄며 사라진다. 동작 줄이기면 바로 나타나고 사라진다.`;

const styles = StyleSheet.create({
  // 위아래 어느 쪽에 떠도 보이게 가운데에 둔다
  frame: { padding: SPACING["80"], alignItems: "center" },
});

type Args = Omit<AnchoredTooltipProps, "anchor" | "isOpen">;

// 여닫는 상태는 쓰는 쪽이 쥔다 (AnchoredTooltipProps). onClose 는 Actions 에 찍힌다
function Demo({ onClose, ...args }: Args) {
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <View ref={anchor} collapsable={false}>
      <Button label="눌러서 보기" onPress={() => setIsOpen(true)} />
      <AnchoredTooltip
        {...args}
        anchor={anchor}
        isOpen={isOpen}
        onClose={() => {
          onClose();
          setIsOpen(false);
        }}
      />
    </View>
  );
}

// 크기 속성이 없어 story 하나다. 나머지는 Controls 로 바꾸고 버튼을 눌러 띄운다
const meta = {
  title: "Components/AnchoredTooltip",
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  args: {
    label: "2,000자까지 쓸 수 있어요. 넘으면 앞부분만 문제에 사용해요.",
    placement: "top",
    align: "center",
    hasCloseButton: false,
    onClose: fn(),
  },
  argTypes: {
    placement: { control: "inline-radio", options: ["top", "bottom", "left", "right"] },
    align: { control: "inline-radio", options: ["start", "center", "end"] },
  },
  render: (args) => <Demo {...args} />,
} satisfies Meta<Args>;

export default meta;

export const Default: StoryObj<Args> = {};
