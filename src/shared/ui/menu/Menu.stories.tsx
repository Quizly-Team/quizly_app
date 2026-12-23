import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { type ComponentRef, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";

import { SPACING } from "../../constants/theme";
import { Button } from "../button/Button";
import { Menu, type MenuProps } from "./Menu";
import { MenuItem } from "./MenuItem";

// 피그마 Menu 문서 프레임 (140:804) 의 소개, 속성, 사용 글을 옮겼다
const DOCS = `⋯ 더보기를 눌렀을 때 뜨는 메뉴입니다. 수정, 삭제처럼 고를 수 있는 동작을 모아 보여줍니다.

### 속성

- **항목**: MenuItem 을 children 으로 넣습니다. 되돌릴 수 없는 동작 (Negative, 삭제 등) 은 맨 아래에 둡니다.

### 사용

누른 버튼 바로 아래 4만큼 띄워 뜹니다. 화면 끝에 닿으면 위로 뜹니다. 바깥을 누르거나 Android 뒤로가기를 누르면 닫힙니다. 항목을 누르면 그 항목의 onPress 가 메뉴를 닫습니다.`;

const styles = StyleSheet.create({
  // 메뉴가 버튼 아래로 펼쳐질 자리
  canvas: { padding: SPACING["16"], minHeight: SPACING["80"] * 3 },
  anchor: { alignSelf: "flex-start" },
});

// ref 는 이 컴포넌트가 쥔다. Storybook 훅 (useArgs) 과 React 훅을 한 함수에 두면 누를 때 던진다
function Demo({
  visible,
  onOpen,
  onClose,
}: Pick<MenuProps, "visible" | "onClose"> & { onOpen: () => void }) {
  const anchorRef = useRef<ComponentRef<typeof View>>(null);
  return (
    <View style={styles.canvas}>
      <View ref={anchorRef} collapsable={false} style={styles.anchor}>
        <Button variant="outlined" label="더보기" onPress={onOpen} />
      </View>
      <Menu visible={visible} anchorRef={anchorRef} onClose={onClose}>
        <MenuItem icon="pencil" label="수정" onPress={onClose} />
        <MenuItem icon="copy" label="복사" onPress={onClose} />
        <MenuItem icon="trash-2" label="삭제" tone="negative" onPress={onClose} />
      </Menu>
    </View>
  );
}

const meta = {
  title: "Components/Menu",
  component: Menu,
  tags: ["autodocs"],
  // 스냅샷은 열린 메뉴를 찍는다. 등장 120ms 가 끝난 뒤에 찍는다
  parameters: { docs: { description: { component: DOCS } }, chromatic: { delay: 300 } },
  decorators: [
    (Story) => (
      <SafeAreaProvider>
        <Story />
      </SafeAreaProvider>
    ),
  ],
  // anchorRef 와 children 은 Demo 가 직접 만든다. args 는 Storybook 이 직렬화하니 빈 값만 둔다
  args: { visible: true, onClose: fn(), anchorRef: { current: null }, children: null },
  argTypes: {
    anchorRef: { table: { disable: true } },
    children: { table: { disable: true } },
  },
  // 버튼을 누르면 열고 바깥이나 항목을 누르면 닫는다. Controls 의 visible 도 같이 바뀐다
  render: function Render(args) {
    const [, updateArgs] = useArgs<MenuProps>();
    return (
      <Demo
        visible={args.visible}
        onOpen={() => updateArgs({ visible: true })}
        onClose={() => {
          updateArgs({ visible: false });
          args.onClose();
        }}
      />
    );
  },
} satisfies Meta<typeof Menu>;

export default meta;

type Story = StoryObj<typeof meta>;

// 크기가 하나라 story 도 하나다
export const Popup: Story = {};
