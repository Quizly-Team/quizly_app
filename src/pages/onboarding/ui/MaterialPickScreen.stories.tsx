import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { fn } from "storybook/test";

import { MaterialPickScreen } from "./MaterialPickScreen";
import { SCREEN_HEIGHT, SCREEN_MODES, screenFrame } from "./storyFrame";

const DESCRIPTION = `피그마 APP-03 온보딩 체험 F-1 자료 고르기. 자료 카드를 누르면 그 자료의 첫 문제, 카드 왼쪽 미리보기를 누르면 자료 뷰어가 열린다. 머리줄의 건너뛰기는 경로가 그린다.`;

const meta = {
  title: "Pages/Onboarding/MaterialPickScreen",
  component: MaterialPickScreen,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: { component: DESCRIPTION },
      story: { inline: false, iframeHeight: SCREEN_HEIGHT },
    },
    chromatic: { modes: SCREEN_MODES },
  },
  decorators: [screenFrame],
  args: { onPick: fn(), onPreview: fn() },
} satisfies Meta<typeof MaterialPickScreen>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
