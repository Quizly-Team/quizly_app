import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Button } from "../button/Button";
import { Textfield } from "../input/Textfield";
import { Dialog, type DialogLayout, type DialogType } from "./Dialog";

// 피그마 Dialog 문서 프레임 (128:826) 의 소개, 종류, 배치, 속성, 사용과 세트 (128:819) 설명을 옮겼다. 가운뎃점은 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `화면 위에 띄워 확인을 받는 창입니다. 삭제처럼 되돌릴 수 없는 동작이나 풀이 중 나가기처럼 꼭 알려야 할 때 씁니다.

### 종류

- **Confirm**: 두 가지 중 하나를 고를 때 씁니다. 예) 취소 / 확인
- **Alert**: 알리기만 할 때 씁니다. 버튼이 하나입니다.
- **Destructive**: 삭제처럼 되돌릴 수 없는 동작을 확인할 때 씁니다. 버튼이 빨간색입니다.

### 배치

- **Horizontal**: 버튼 문구가 짧을 때 나란히 놓습니다.
- **Vertical**: 버튼 문구가 길 때 위아래로 놓습니다. 위가 주요 버튼입니다.

### 속성

- **설명**: 제목 아래 설명을 켜고 끌 수 있습니다.
- **닫기**: 오른쪽 위 닫기(X)를 켤 수 있습니다. 버튼만으로 닫을 수 있으면 끕니다.
- **내용**: 목록이나 입력 칸을 더 넣어야 할 때 켜고, 그 자리에 바로 넣습니다. 예) 문제 유형 고르기

### 사용

- **위치**: 뒤에 어두운 막을 깔고 화면 가운데에 띄웁니다. 막을 눌러도 닫히지 않습니다.
- **폭**: 화면 폭에서 좌우 20씩 뺀 만큼 넓히고, 400에서 멈춥니다. 휴대폰 375에서는 335, 태블릿에서는 400입니다. 안쪽 여백 24는 같습니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다. Content 슬롯은 children 이다.

확인 창. 폭 = 화면 − 40, 최대 400 (태블릿 400 · 휴대폰 375 → 335). 뒤에 dimmer/normal. 가로·세로 버튼 배치, Content 슬롯으로 목록·입력 추가`;

// Modal 이 문서 전체를 덮지 않게 Docs 에서도 iframe 에 그린다
const DOCS_HEIGHT = "480px";

const styles = StyleSheet.create({
  canvas: { padding: SPACING["16"], alignItems: "flex-start" },
});

const useText = themed((c) =>
  StyleSheet.create({ body: { ...TYPOGRAPHY["text-1rg"].regular, color: c.gray.alternative } }),
);

// Content 슬롯 예시. 긴 글은 판 안에서 스크롤되고 제목과 버튼은 남는다
type DialogContent = "none" | "textfield" | "long";
const LONG_TEXT = Array.from(
  { length: 12 },
  (_, i) => `${i + 1}. 약관 문단입니다. 판보다 길면 이 부분만 스크롤돼요.`,
).join("\n\n");

// 피그마 속성을 그대로 Controls 로 둔다. Alert 에는 취소 글자가 없어 컴포넌트에 넘길 때 고른다
interface DialogArgs {
  visible: boolean;
  type: DialogType;
  layout: DialogLayout;
  title: string;
  description: string;
  closeButton: boolean;
  confirmLabel: string;
  cancelLabel: string;
  content: DialogContent;
  onConfirm: () => void;
  onClose: () => void;
}

// 크기 속성이 없어 story 하나다. 버튼이나 닫기를 누르면 닫히고 Controls 의 visible 도 꺼진다. 열기를 누르면 다시 뜬다
const meta = {
  title: "Components/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: { component: DOCS },
      story: { inline: false, height: DOCS_HEIGHT },
    },
    // 들어오는 220ms 가 끝난 뒤에 찍는다
    chromatic: { delay: 500 },
  },
  decorators: [
    (Story) => (
      <SafeAreaProvider>
        <Story />
      </SafeAreaProvider>
    ),
  ],
  // 피그마 기본 variant (Type=Confirm, Layout=Horizontal) 와 속성 기본 글자. 설명을 비우면 설명 없는 형태다
  args: {
    visible: true,
    type: "confirm",
    layout: "horizontal",
    title: "제목",
    description: "설명 문구",
    closeButton: false,
    confirmLabel: "확인",
    cancelLabel: "취소",
    content: "none",
    onConfirm: fn(),
    onClose: fn(),
  },
  argTypes: {
    type: { control: "inline-radio", options: ["confirm", "alert", "destructive"] },
    layout: { control: "inline-radio", options: ["horizontal", "vertical"] },
    content: { control: "inline-radio", options: ["none", "textfield", "long"] },
  },
  render: function Render({
    type,
    cancelLabel,
    description,
    content,
    onConfirm,
    onClose,
    ...args
  }) {
    const [, updateArgs] = useArgs<DialogArgs>();
    const text = useText();
    const [topic, setTopic] = useState("");
    const hide = (call: () => void) => () => {
      call();
      updateArgs({ visible: false });
    };
    const kind = type === "alert" ? { type } : { type, cancelLabel };
    return (
      <View style={styles.canvas}>
        <Button label="열기" onPress={() => updateArgs({ visible: true })} />
        <Dialog
          {...args}
          {...kind}
          description={description || undefined}
          onConfirm={hide(onConfirm)}
          onClose={hide(onClose)}
        >
          {
            {
              none: undefined,
              textfield: (
                <Textfield
                  label="주제 이름"
                  placeholder="예) 세포 분열"
                  value={topic}
                  onChangeText={setTopic}
                />
              ),
              long: <Text style={text.body}>{LONG_TEXT}</Text>,
            }[content]
          }
        </Dialog>
      </View>
    );
  },
} satisfies Meta<DialogArgs>;

export default meta;

export const Default: StoryObj<DialogArgs> = {};
