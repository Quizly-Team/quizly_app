import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { fn } from "storybook/test";

import { LAYOUT, SPACING } from "../../constants/theme";
import { Callout, type CalloutProps } from "./Callout";

// 피그마 Callout 문서 (171:1087) 와 세트 설명 원문이다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `화면 안에 놓이는 안내 박스입니다. 잠깐 떴다 사라지는 Toast와 달리, 닫거나 화면을 떠날 때까지 그 자리에 남아 있습니다.

### 색

- **Neutral**: 특별한 의미 없는 일반 안내입니다.
- **Primary**: 도움이 되는 팁이나 추천입니다. 예) 정리한 내용이 길수록 문제가 다양해져요
- **Informative**: 알아두면 좋은 정보입니다. 예) AI 분석은 최근 7일 기록으로 만들어요
- **Cautionary**: 확인이 필요한 상황입니다. 예) 2,000자를 넘으면 앞부분만 사용해요
- **Negative**: 문제가 생긴 상황입니다. 예) 파일을 읽지 못했어요

### 속성

- **제목**: 제목이 있는 형태와 설명만 있는 형태 중에 고릅니다. 아이콘은 어느 쪽이든 첫 줄 가운데에 맞춰집니다.
- **링크**: 더 자세한 내용으로 이동할 수 있을 때 켭니다.
- **닫기**: 한 번 읽으면 다시 볼 필요 없는 안내에 켭니다.
- **아이콘**: 색에 맞는 아이콘이 들어가며, 다른 아이콘으로 바꿀 수 있습니다.

### 사용

- **Toast와 차이**: Toast는 잠깐 뜨는 결과 알림이고, Callout은 화면 안에 계속 남는 안내입니다.
- **개수**: 한 화면에 하나만 둡니다. 여러 개가 필요하면 가장 중요한 것만 남깁니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

화면 안 고정 안내 박스. 옅은 색 면 + 색 아이콘, 모서리 12. 제목 · 링크 · 닫기 켜고 끔. 폭은 놓이는 자리에 맞춤`;

const styles = StyleSheet.create({
  // 폭은 놓이는 자리에 맞춘다 (피그마). 읽기 좋은 폭 안에 둔다
  frame: { padding: SPACING["32"], maxWidth: LAYOUT["readable-max"] },
});

// 피그마 속성 Link, Close 는 켜고 끄기다. 코드는 콜백이 있으면 그린다
type CalloutArgs = CalloutProps & { link: boolean; close: boolean };

// 닫으면 접힌 뒤 onClose 가 오고, 상자를 치우는 것은 쓰는 쪽이다 (CalloutProps). Controls 를 바꾸면 key 가 바뀌어 다시 보인다
function Closable({ link, close, onLinkPress, onClose, ...props }: CalloutArgs) {
  const [isOpen, setIsOpen] = useState(true);
  if (!isOpen) return null;
  return (
    <Callout
      {...props}
      onLinkPress={link ? onLinkPress : undefined}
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

// 크기 속성이 없어 story 하나다. Controls 로 모든 props 를 바꿔 보고 눌러 본다 (사람 결정 2026-12-07, docs/ai/plan/36.md 7회차). 처음 값은 피그마 기본 variant (Color=Neutral, Title=True, Link, Close 끔)
const meta = {
  title: "Components/Callout",
  component: Callout,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DOCS } } },
  decorators: [
    (Story) => (
      <View style={styles.frame}>
        <Story />
      </View>
    ),
  ],
  // 피그마 속성 기본값 (Title Text, Description Text). 제목을 비우면 제목 없는 형태다
  args: {
    color: "neutral",
    title: "제목",
    description: "안내 문구를 짧게 적습니다.",
    link: false,
    close: false,
    onLinkPress: fn(),
    onClose: fn(),
  },
  argTypes: {
    color: {
      control: "inline-radio",
      options: ["neutral", "primary", "informative", "cautionary", "negative"],
    },
  },
  render: (args) => (
    <Closable key={JSON.stringify(args)} {...args} title={args.title || undefined} />
  ),
} satisfies Meta<CalloutArgs>;

export default meta;

export const Default: StoryObj<CalloutArgs> = {};
