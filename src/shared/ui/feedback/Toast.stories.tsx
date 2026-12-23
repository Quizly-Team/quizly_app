import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { Button } from "../button/Button";
import { BottomBar } from "../layout/BottomBar";
import { Toast, type ToastProps } from "./Toast";

// 피그마 Toast 문서 프레임 (126:763) 의 소개, 종류, 속성, 사용과 세트 (126:792) 설명을 옮겼다. 가운뎃점은 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DOCS = `잠깐 나타났다 사라지는 알림입니다. 저장 · 삭제가 끝났거나 오류가 났을 때 알려줍니다.

### 종류

- **Normal**: 일반 안내에 씁니다.
- **Positive**: 잘 끝났을 때 씁니다. 예) 퀴즈를 저장했어요
- **Cautionary**: 확인이 필요할 때 씁니다. 예) 2,000자를 넘었어요
- **Negative**: 실패했을 때 씁니다. 예) 문제를 만들지 못했어요

### 속성

- **아이콘**: 종류를 나타내는 아이콘을 켜고 끌 수 있습니다.
- **버튼**: 바로 할 수 있는 동작 하나를 넣습니다. 예) 삭제 후 실행 취소. 글자는 알림 글자와 같은 색, 굵기만 한 단계 굵게 해서 버튼임을 알립니다.

### 사용

- **위치**: 화면 아래 가운데에 뜨고 3초 뒤 사라집니다. 하단 버튼이 있으면 그 위에 뜹니다.

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

잠깐 뜨는 알림. 화면 아래 가운데, 3초 뒤 사라짐. 최소 320 · 최대 560. 버튼(Action)은 알림 글자와 같은 색 + SemiBold`;

// 토스트가 캔버스 바닥에 뜬다. 띄우기 버튼과 겹치지 않을 만큼의 높이다
const CANVAS_HEIGHT = 240;

const styles = StyleSheet.create({
  frame: { height: CANVAS_HEIGHT },
  canvas: { flex: 1, padding: SPACING["16"], alignItems: "flex-start" },
});

// 피그마 속성 Action 은 켜고 끄기와 글자다. 코드는 action 객체가 있으면 그린다
type ToastArgs = Omit<ToastProps, "action"> & {
  withAction: boolean;
  actionLabel: string;
  onActionPress: () => void;
};

// 크기 속성이 없어 story 하나다. 3초 뒤 사라지면 Controls 의 visible 도 꺼지고, 띄우기를 누르면 다시 뜬다
const meta = {
  title: "Components/Toast",
  component: Toast,
  tags: ["autodocs"],
  parameters: {
    docs: { description: { component: DOCS } },
    // 들어오는 250ms 가 끝난 뒤, 3초가 되기 전에 찍는다
    chromatic: { delay: 500 },
  },
  decorators: [
    (Story) => (
      <SafeAreaProvider>
        <Story />
      </SafeAreaProvider>
    ),
  ],
  // 피그마 기본 variant (Type=Normal, Icon 켬, Action 끔) 와 속성 기본 글자
  args: {
    visible: true,
    message: "알림 메시지",
    type: "normal",
    icon: true,
    withAction: false,
    actionLabel: "실행 취소",
    aboveBar: false,
    onHide: fn(),
    onActionPress: fn(),
  },
  argTypes: {
    type: { control: "inline-radio", options: ["normal", "positive", "cautionary", "negative"] },
  },
  render: function Render({ withAction, actionLabel, onActionPress, ...args }) {
    const [, updateArgs] = useArgs<ToastArgs>();
    const show = () => updateArgs({ visible: true });
    // aboveBar 를 켜면 아래에 하단 바를 두고 토스트를 그 위 상자에 넣는다. 바의 저장을 눌러도 뜬다
    return (
      <View style={styles.frame}>
        <View style={styles.canvas}>
          <Button label="띄우기" onPress={show} />
          <Toast
            {...args}
            action={withAction ? { label: actionLabel, onPress: onActionPress } : undefined}
            onHide={() => {
              args.onHide();
              updateArgs({ visible: false });
            }}
          />
        </View>
        {args.aboveBar && <BottomBar label="저장" onPress={show} />}
      </View>
    );
  },
} satisfies Meta<ToastArgs>;

export default meta;

export const Default: StoryObj<ToastArgs> = {};
