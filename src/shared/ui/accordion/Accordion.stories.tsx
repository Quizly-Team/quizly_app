import type { Meta, StoryObj } from "@storybook/react-native-web-vite";
import { StyleSheet, Text, View } from "react-native";

import { LAYOUT, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import type { IconName } from "../icon/Icon";
import { Accordion, type AccordionSize, type AccordionVariant } from "./Accordion";

const meta = { title: "Components/Accordion" } satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const CONTENT = "펼쳐진 내용이 들어가는 자리입니다. 글이나 다른 컴포넌트를 바로 넣어 씁니다.";

// 피그마 Accordion 세트와 같은 배치다. 행은 종류, 크기, 펼침 순이고 열은 기본, 누름, 비활성이다. Hover 열은 옮기지 않는다
const ROWS: [AccordionVariant, AccordionSize, boolean][] = [
  ["inline", "medium", false],
  ["inline", "medium", true],
  ["inline", "large", false],
  ["inline", "large", true],
  ["separated", "medium", false],
  ["separated", "medium", true],
  ["separated", "large", false],
  ["separated", "large", true],
];

const styles = StyleSheet.create({
  stack: { gap: SPACING["24"], padding: SPACING["32"] },
  // alignItems 를 주지 않으면 stretch 라 접힌 칸이 펼친 칸 높이로 늘어난다
  row: { flexDirection: "row", alignItems: "flex-start", gap: SPACING["24"] },
  cell: { flex: 1 },
  examples: { gap: SPACING["32"], padding: SPACING["32"], maxWidth: LAYOUT["readable-max"] },
  results: { gap: SPACING["8"] },
});

export const Variants: Story = {
  render: () => (
    <View style={styles.stack}>
      {ROWS.map(([variant, size, open]) => (
        <View key={`${variant}-${size}-${open}`} style={styles.row}>
          <View style={styles.cell}>
            <Accordion title="제목" variant={variant} size={size} defaultOpen={open}>
              {CONTENT}
            </Accordion>
          </View>
          <View style={styles.cell}>
            <Accordion
              title="제목"
              variant={variant}
              size={size}
              defaultOpen={open}
              testOnly_pressed
            >
              {CONTENT}
            </Accordion>
          </View>
          {/* 피그마에 펼친 비활성은 없다. 열을 맞추려고 빈 칸을 둔다 */}
          <View style={styles.cell}>
            {!open && (
              <Accordion title="제목" variant={variant} size={size} disabled>
                {CONTENT}
              </Accordion>
            )}
          </View>
        </View>
      ))}
    </View>
  ),
};

// 피그마 예시 프레임의 글과 아이콘이다. 아이콘 색은 쓰는 쪽이 고른다
const FAQ = [
  [
    "문제는 몇 개까지 만들 수 있나요?",
    "한 번에 최대 20문제까지 만들 수 있어요. 정리한 내용이 길수록 문제가 다양해져요.",
  ],
  ["틀린 문제는 어디에서 다시 풀 수 있나요?", CONTENT],
  ["모의고사를 PDF로 받을 수 있나요?", CONTENT],
];
const RESULTS: [string, IconName, "correct" | "wrong" | "skipped"][] = [
  ["오프셋 인쇄는 평판 인쇄 방식 중 하나이다.", "circle-check", "correct"],
  ["다음 중 색채에 대한 설명으로 옳은 것은?", "circle-x", "wrong"],
  ["CMYK 색상 모드에서 K는 무엇을 의미하는가?", "minus", "skipped"],
];

const useExample = themed((c) => ({
  heading: StyleSheet.create({
    heading: { ...TYPOGRAPHY["text-1md"].semibold, color: c.gray.normal },
  }).heading,
  correct: c.status.positive.normal,
  wrong: c.status.negative.normal,
  skipped: c.gray.assistive,
}));

function ExampleList() {
  const example = useExample();
  return (
    <View style={styles.examples}>
      <View>
        <Text style={example.heading}>자주 묻는 질문</Text>
        {FAQ.map(([title, answer], i) => (
          <Accordion key={title} title={title} defaultOpen={i === 0} divider={i < FAQ.length - 1}>
            {answer}
          </Accordion>
        ))}
      </View>
      <View style={styles.results}>
        <Text style={example.heading}>문항별 결과</Text>
        {RESULTS.map(([title, icon, result], i) => (
          <Accordion
            key={title}
            title={title}
            variant="separated"
            leading={{ number: i + 1 }}
            trailing={{ icon, iconColor: example[result] }}
          >
            {CONTENT}
          </Accordion>
        ))}
      </View>
    </View>
  );
}

export const Examples: Story = { render: () => <ExampleList /> };
