import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { Tooltip, type TooltipProps } from "./Tooltip";

// 피그마 Tooltip 문서 (179:1151) 와 세트 설명 (179:1243) 원문이다. 가운뎃점도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `대상을 누르거나 마우스를 올렸을 때 옆에 뜨는 짧은 설명입니다. 예) 2,000자 권장 안내

이 story 는 말풍선만 그린다. 대상 옆에 띄우는 것은 AnchoredTooltip 이다.

### 위치

- **Placement**: 대상의 위 · 아래 · 왼쪽 · 오른쪽 중 어디에 뜰지 정합니다. 화면 끝에 닿으면 반대쪽에 뜹니다.
- **Align**: 화살표를 말풍선의 앞 · 가운데 · 끝 중 어디에 둘지 정합니다. 대상이 화면 가장자리에 있을 때 Start · End를 씁니다.

### 속성

- **닫기**: 저절로 사라지지 않고, 읽고 닫아야 하는 안내에 켭니다. 예) 처음 쓰는 기능 안내
- **문구**: 한두 줄로 짧게 씁니다. 길어지면 최대 폭 280에서 줄이 바뀝니다.

### 사용

- **보이는 방식**: 태블릿은 눌렀을 때, 웹은 마우스를 올렸을 때 뜹니다. 바깥을 누르면 닫힙니다.
- **Callout과 차이**: 꼭 알아야 하는 내용은 Tooltip에 숨기지 않고 Callout으로 화면에 보여줍니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

짧은 설명 말풍선. 반전 면(inverse/normal) + 화살표, 모서리 radius/sm, 최대 폭 280. Placement = 대상 기준 위치, Align = 화살표 위치`;

const styles = StyleSheet.create({
  frame: { padding: SPACING["32"] },
});

// 피그마 속성 Close 는 켜고 끄기다. 코드는 onClose 가 있으면 그린다
type TooltipArgs = Omit<TooltipProps, "align"> & {
  align: "start" | "center" | "end";
  close: boolean;
};

// 닫기를 누르면 사라진다. Controls 를 바꾸면 key 가 바뀌어 다시 보인다
function Closable({ close, onClose, ...props }: TooltipArgs) {
  const [isOpen, setIsOpen] = useState(true);
  if (!isOpen) return null;
  return (
    <Tooltip
      {...props}
      onClose={
        close
          ? () => {
              onClose?.();
              setIsOpen(false);
            }
          : undefined
      }
    />
  );
}

// 크기 속성이 없어 story 하나다. 처음 값은 피그마 속성 기본값 (Label 안내 문구, Close 끔). Align 은 대상이 가장자리가 아닐 때 쓰는 Center 로 둔다
const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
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
    label: "안내 문구",
    placement: "top",
    align: "center",
    close: false,
    onClose: fn(),
  },
  argTypes: {
    placement: { control: "inline-radio", options: ["top", "bottom", "left", "right"] },
    align: { control: "inline-radio", options: ["start", "center", "end"] },
  },
  render: (args) => <Closable key={JSON.stringify(args)} {...args} />,
} satisfies Meta<TooltipArgs>;

export default meta;

export const Default: StoryObj<TooltipArgs> = {};
