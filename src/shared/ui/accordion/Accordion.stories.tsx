import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";

import { LAYOUT, SPACING } from "../../constants/theme";
import { Accordion } from "./Accordion";

// 피그마 Accordion 문서 (311:1648) 와 세트 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `눌러서 내용을 펼치고 접는 줄입니다. FAQ처럼 질문 아래 답을 숨겨두거나, 결과 화면처럼 문항을 눌러 해설을 볼 때 씁니다.

### 종류

- **Inline**: 줄 사이에 구분선만 있는 목록형입니다. FAQ · 설정처럼 같은 줄을 이어 붙일 때 씁니다.
- **Separated**: 줄마다 테두리 카드로 떨어진 형태입니다. 결과 화면 문항처럼 줄 하나하나를 따로 볼 때 씁니다. 줄 사이는 8만큼 띄웁니다.

### 크기

- **Medium**: 기본 크기입니다. 높이 56, 제목 15
- **Large**: 태블릿 넓은 화면에서 제목을 크게 보여줄 때 씁니다. 높이 66, 제목 18

### 상태

- **기본**: 제목과 오른쪽 화살표가 보입니다.
- **Hover · 눌림**: 웹에서 마우스를 올리거나 누르는 동안 제목 줄에 회색 면이 깔립니다.
- **펼침**: 화살표가 위로 바뀌고 아래에 내용이 나옵니다.
- **비활성**: 누를 수 없을 때 글자와 화살표가 옅어집니다.

### 속성

- **제목**: 줄에 보이는 제목입니다. 길면 여러 줄로 늘어납니다.
- **앞 · 뒤**: 제목 앞(Show Leading) · 뒤(Show Trailing)에 번호와 아이콘을 각각 켜고 끕니다. 아이콘은 ↳ Icon으로 바꿉니다. 예) 앞 = 문항 번호 / 뒤 = 정답(circle-check) · 오답(circle-x) · 미응답(minus) 아이콘
- **내용**: 펼쳤을 때 보이는 자리입니다. 글이나 해설 같은 컴포넌트를 바로 넣습니다.
- **구분선**: Inline에서 줄 아래 선을 켜고 끕니다. 마지막 줄은 끕니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

펼침 줄. Inline = 구분선 목록(FAQ · 설정), Separated = 테두리 카드(결과 화면 문항). 제목 줄 높이 Medium 56 · Large 66. 앞(Show Leading) = 번호(Number · Number Text) + 아이콘(Icon · ↳ Icon), 뒤(Show Trailing) = 번호(Trailing Number) + 아이콘(Trailing Icon) — 각각 켜고 끔. 펼친 내용(Content)만 슬롯: 글이나 다른 컴포넌트를 바로 넣음`;

const CONTENT = "펼쳐진 내용이 들어가는 자리입니다. 글이나 다른 컴포넌트를 바로 넣어 씁니다.";

const styles = StyleSheet.create({
  // 폭은 놓이는 자리에 맞춘다 (피그마). 읽기 좋은 폭 안에 둔다
  frame: { padding: SPACING["32"], maxWidth: LAYOUT["readable-max"] },
});

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꿔 보고 눌러 본다 (사람 결정 2026-12-07, docs/ai/plan/36.md 7회차). 처음 값은 피그마 기본 variant (Variant=Inline, Size=Medium, Open=False, State=Default). 줄을 누르면 펼치고 접는다
const meta = {
  title: "Components/Accordion",
  component: Accordion,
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
    title: "제목",
    children: CONTENT,
    variant: "inline",
    defaultOpen: false,
    disabled: false,
  },
  argTypes: {
    // 글 하나면 크기에 맞는 본문 글자로 그린다
    children: { control: "text" },
    variant: { control: "inline-radio", options: ["inline", "separated"] },
    // 크기는 story 마다 정해 둔다
    size: { table: { disable: true } },
  },
  // 펼침 상태는 컴포넌트가 쥔다. Controls 로 defaultOpen 을 바꾸면 새로 그린다
  render: (args) => <Accordion key={String(args.defaultOpen)} {...args} />,
} satisfies Meta<typeof Accordion>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Medium: Story = { args: { size: "medium" } };

export const Large: Story = { args: { size: "large" } };
