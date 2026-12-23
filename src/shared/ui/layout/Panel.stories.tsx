import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, Text, View } from "react-native";
import { fn } from "storybook/test";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import type { MainAction } from "./BottomBar";
import { Panel } from "./Panel";

// 피그마 Layout / Panel 문서 프레임 (118:644) 의 소개, 형태, 속성과 세트 (118:673) 설명을 옮겼다. 가운뎃점과 줄표도 원문 그대로다 (사람 결정, docs/ai/plan/36.md Q4)
const DESCRIPTION = `2단 화면에서 입력 · 문제 옆에 붙는 회색 박스입니다. 문제 만들기처럼 옵션을 고르는 화면과, 문제 풀이에서 해설을 보여주는 화면에 씁니다.

### 형태

- **가로**: 화면 좌우 여백(40) 안쪽, 콘텐츠 영역 오른쪽에 놓고 높이를 채웁니다. 왼쪽 내용과는 32만큼 띄웁니다. 화면의 핵심 버튼은 패널 맨 아래에 둡니다.
- **세로**: 입력 칸 아래로 내려가 화면 폭을 다 씁니다. 핵심 버튼은 화면 맨 아래 Bottom Bar로 옮깁니다.

### 속성

- **내용**: 패널 안 '내용' 자리에 바로 넣어 씁니다. 옵션 화면은 칩 · 선택 · 스위치를, 문제 풀이는 채점 후 해설을 넣습니다. 채점 전에는 안내 문구를 둡니다.
- **버튼**: 가로일 때 맨 아래 버튼을 켜고 끌 수 있습니다. 화면의 핵심 동작 하나만 넣습니다. 예) 문제 만들기 · 다음 문제

### 피그마 세트 설명

> 피그마 컴포넌트에 적힌 설명을 그대로 옮겼다.

2단 화면 오른쪽(세로는 아래) 패널. Content 슬롯에 옵션(칩·선택·스위치)이나 채점 후 해설을 바로 넣어 사용. 가로: 폭 420 · 높이 채움 · 맨 아래 핵심 버튼 / 세로: 전체 폭 · 내용 높이 · 버튼은 Bottom Bar로`;

// 피그마 가로 패널 높이 640 = 80 * 8. 가로는 놓인 자리의 높이를 채우므로 자리에 높이를 준다
const LANDSCAPE_HEIGHT = SPACING["80"] * 8;

const useStyles = themed((c) =>
  StyleSheet.create({
    // 화면 좌우 여백 40 (피그마 형태 가로)
    portrait: { padding: SPACING["40"] },
    landscape: {
      padding: SPACING["40"],
      height: LANDSCAPE_HEIGHT + SPACING["40"] * 2,
      alignItems: "flex-end",
    },
    guide: { ...TYPOGRAPHY["text-2sm"].regular, color: c.gray.alternative },
  }),
);

// 피그마 속성 Button 은 켜고 끄기다. 코드는 action 이 있으면 그린다
type PanelArgs = MainAction & { orientation: "landscape" | "portrait"; button: boolean };

function Demo({ orientation, button, ...action }: PanelArgs) {
  const styles = useStyles();
  const content = <Text style={styles.guide}>문제를 풀고 채점하면 여기에 해설이 나와요.</Text>;
  return (
    <View style={styles[orientation]}>
      {orientation === "portrait" ? (
        <Panel orientation="portrait">{content}</Panel>
      ) : (
        <Panel orientation="landscape" action={button ? action : undefined}>
          {content}
        </Panel>
      )}
    </View>
  );
}

// 크기 속성이 없어 story 하나다. 처음 값은 피그마 기본 variant (Orientation=Landscape, Button=True, Label 버튼)
const meta = {
  title: "Components/Panel",
  component: Demo,
  tags: ["autodocs"],
  parameters: { docs: { description: { component: DESCRIPTION } } },
  args: { orientation: "landscape", button: true, label: "버튼", disabled: false, onPress: fn() },
  argTypes: { orientation: { control: "inline-radio", options: ["landscape", "portrait"] } },
} satisfies Meta<typeof Demo>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
