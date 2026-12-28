import type { StorybookConfig } from "@storybook/react-native-web-vite";

const config: StorybookConfig = {
  // src/app 은 expo-router 가 파일마다 라우트를 만든다. stories 를 거기 두지 않는다
  stories: ["../src/shared/**/*.stories.tsx", "../src/pages/**/*.stories.tsx"],
  // 컴포넌트 설명(parameters.docs.description)과 Docs 페이지를 그린다. 이 addon 이 없으면 설명이 어디에도 안 보인다
  addons: ["@storybook/addon-docs"],
  framework: "@storybook/react-native-web-vite",
};

export default config;
