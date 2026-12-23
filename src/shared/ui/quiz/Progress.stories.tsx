import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { SPACING } from "../../constants/theme";
import { Progress } from "./Progress";

// 피그마 Quiz / Progress 문서 (1563:3487) 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `문제 화면에서 몇 번째 문제를 풀고 있는지 알려 주는 알약입니다. 지금 문제 번호와 전체 문제 수를 함께 적습니다. 누를 수 없습니다.

### 구성

- **알약 면**: 높이가 낮은 회색 면입니다. 양 끝이 둥급니다.
- **숫자**: 지금 문제 번호와 전체 문제 수입니다. 예: 4 / 20

### 속성

- **Label**: 알약 안 글자를 바꿔 씁니다. "지금 번호 / 전체 문제 수" 형태로 적습니다.

### 사용

- **위치**: 문제 글 바로 위에 둡니다. 높이가 낮은 가로 화면에서는 문제 글 앞에 둡니다.
- **두지 않는 곳**: 헤더 안과 헤더 아래에는 두지 않습니다. 헤더 제목 자리에 남은 시간이 들어가는 모의고사 화면에서도 같은 자리를 지킵니다.
- **Badge와 구분**: Badge는 상태를 알리는 표시이고 모서리가 각집니다. 진행 알약은 문제 순서만 알립니다.

> 피그마 Label 은 글자 하나다. 코드는 지금 번호와 전체 문제 수를 숫자로 받아 "4 / 20" 으로 적는다. 숫자가 바뀌면 옛 글자가 사라지고 새 글자가 나타난다.`;

const styles = StyleSheet.create({
  frame: { padding: SPACING["16"], alignItems: "flex-start" },
});

// 크기 속성이 없어 story 하나다. 누를 수 없어 Controls 로 숫자를 바꿔 움직임을 본다. 처음 값은 피그마 기본 Label (4 / 20)
const meta = {
  title: "Components/Progress",
  component: Progress,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  args: { current: 4, total: 20 },
  argTypes: {
    current: { control: { type: "number", min: 1 } },
    total: { control: { type: "number", min: 1 } },
  },
} satisfies Meta<typeof Progress>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
