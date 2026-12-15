import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";
import { fn } from "storybook/test";

import { LAYOUT, SPACING } from "../../constants/theme";
import { SectionHeader, type SectionHeaderProps } from "./SectionHeader";

// 피그마 Section / Header 문서 프레임 (139:766) 의 글 절과 세트 (143:906) 설명이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `목록이나 영역 위에 붙는 제목입니다.

### 크기

- **Large**: 화면 안 큰 묶음의 제목입니다. 예) 최근 만든 퀴즈 · 틀린 문제
- **Medium**: 큰 묶음 안의 작은 묶음 제목입니다. 예) 오늘 푼 문제
- **Label**: 설정처럼 목록 위에 붙는 작은 이름입니다. 예) 계정 · 알림

### 속성

- **설명**: 제목 아래 짧은 설명을 켜고 끌 수 있습니다.
- **전체보기**: 목록 전체를 보러 갈 수 있을 때 켭니다.
- **오른쪽 글자**: 개수나 기준처럼 짧은 정보를 제목 오른쪽에 붙입니다. 예) 12개 · 최근 7일. 전체보기와 같이 쓸 수 있습니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

영역 제목. Large 22 · Medium 18 · Label 14. 오른쪽 글자(개수·기준) · 전체보기 버튼 · 아래 설명을 켜고 끔`;

const styles = StyleSheet.create({
  // 폭은 놓이는 자리를 채운다 (피그마). 읽기 좋은 폭 안에 둔다
  frame: { padding: SPACING["32"], maxWidth: LAYOUT["readable-max"] },
});

// 피그마 More 는 켜고 끄기다. 코드는 콜백이 있으면 그린다
type SectionHeaderArgs = SectionHeaderProps & { more: boolean };

// 크기마다 story 하나이고 나머지 props 는 Controls 로 바꾼다. 처음 값은 피그마 세트 속성의 기본값 (Trailing Text, More, Description 켬)
const meta = {
  title: "Components/SectionHeader",
  component: SectionHeader,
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
    trailingText: "12개",
    description: "설명 문구",
    more: true,
    onMorePress: fn(),
  },
  // 크기는 story 마다 고정이라 Controls 와 Docs 표에서 뺀다
  argTypes: { size: { table: { disable: true } } },
  // 글자를 비우면 그 글자가 없는 형태다. 전체보기를 누르면 onMorePress 가 Actions 에 찍힌다
  render: ({ more, onMorePress, trailingText, description, ...args }) => (
    <SectionHeader
      {...args}
      trailingText={trailingText || undefined}
      description={description || undefined}
      onMorePress={more ? onMorePress : undefined}
    />
  ),
} satisfies Meta<SectionHeaderArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Large: Story = { args: { size: "large" } };

export const Medium: Story = { args: { size: "medium" } };

export const Label: Story = { args: { size: "label" } };
