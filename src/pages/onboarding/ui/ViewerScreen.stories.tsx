import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { fn } from "storybook/test";

import { MATERIAL_IDS } from "../model/content";
import { ViewerScreen, type ViewerScreenProps } from "./ViewerScreen";
import { SCREEN_HEIGHT, SCREEN_MODES, screenFrame } from "./storyFrame";

const DESCRIPTION = `피그마 APP-03 온보딩 체험 자료 뷰어. 근거 쪽 (evidencePage) 이 없으면 고르기 전 미리보기 (F-1b) 로 1쪽부터 열리고 아래에 이 자료로 문제 풀기 버튼이 있다. 근거 쪽이 있으면 문제의 근거 카드에서 연 뷰어 (F-3c) 로 그 쪽이 바로 열리고 아래 버튼이 없다. 위아래로 넘기면 오른쪽 아래 숫자가 지금 쪽을 따라간다. 머리줄의 X 는 경로가 그린다.`;

const meta = {
  title: "Pages/Onboarding/ViewerScreen",
  component: ViewerScreen,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: { component: DESCRIPTION },
      story: { inline: false, iframeHeight: SCREEN_HEIGHT },
    },
    chromatic: { modes: SCREEN_MODES },
  },
  decorators: [screenFrame],
  args: { material: "photosynthesis", evidencePage: undefined, onStart: fn() },
  argTypes: {
    material: { control: "select", options: MATERIAL_IDS },
    evidencePage: { control: "select", options: [undefined, 1, 2, 3] },
    onStart: { table: { disable: true } },
  },
  // 경로와 같게 근거 쪽이 없을 때만 아래 버튼을 둔다. 쪽을 바꾸면 처음 자리부터 다시 연다
  render: (args: ViewerScreenProps) => (
    <ViewerScreen
      key={`${args.material}-${args.evidencePage}`}
      material={args.material}
      evidencePage={args.evidencePage}
      onStart={args.evidencePage === undefined ? args.onStart : undefined}
    />
  ),
} satisfies Meta<typeof ViewerScreen>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
