import { Stack } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";

import { GallerySection } from "../../features/gallery/GallerySection";
import { SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { Button } from "../../shared/ui/button/Button";
import type { GlassItems } from "../../shared/ui/glass/GlassGroup";
import { Header } from "../../shared/ui/header/Header";
import type { HeaderItems } from "../../shared/ui/header/headerItems";
import { headerOptions } from "../../shared/ui/header/headerOptions";

const RIGHTS = ["panel", "search", "done", "none"] as const;
type Right = (typeof RIGHTS)[number];

// 피그마 Header 예시 (492:2896) 의 묶음. 위 버튼으로 이 화면의 진짜 머리줄을 바꾸고, 아래에 Android 모양을 늘어놓는다
export default function HeaderGallery() {
  const s = useStyles();
  const [isLeading, setIsLeading] = useState(false);
  const [hasTitle, setHasTitle] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [right, setRight] = useState<Right>("panel");
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [presses, setPresses] = useState(0);
  const count = () => setPresses(presses + 1);

  const panel: HeaderItems = [
    {
      icon: "panel-right",
      accessibilityLabel: "해설 패널",
      selected: isPanelOpen,
      onPress: () => setIsPanelOpen(!isPanelOpen),
    },
  ];
  const rights: Record<Right, HeaderItems | undefined> = {
    panel,
    search: [
      { icon: "search", accessibilityLabel: "검색", onPress: count },
      { icon: "menu", accessibilityLabel: "메뉴", onPress: count },
    ],
    done: [{ label: "완료", onPress: count }],
    none: undefined,
  };
  const close: HeaderItems = [{ icon: "x", accessibilityLabel: "닫기", onPress: count }];
  const back: GlassItems = [{ icon: "chevron-left", accessibilityLabel: "뒤로", onPress: count }];

  return (
    <ScrollView
      style={s.page}
      contentContainerStyle={s.content}
      // iOS 큰 제목이 접히고 시스템 흐림이 그려지려면 내용이 머리줄 밑으로 들어가야 한다
      contentInsetAdjustmentBehavior="automatic"
      scrollEventThrottle={16}
      onScroll={(e) => setIsScrolled(e.nativeEvent.contentOffset.y > 0)}
    >
      <Stack.Screen
        options={headerOptions({
          title: hasTitle ? "생명과학 I" : undefined,
          titleAlign: isLeading ? "leading" : "center",
          left: isEditing ? close : undefined,
          right: rights[right],
          scrolled: isScrolled,
        })}
      />
      <GallerySection title={`이 화면의 머리줄. 누른 횟수 ${presses}`}>
        <Button
          variant="outlined"
          size="small"
          label={isLeading ? "제목 가운데" : "제목 왼쪽"}
          onPress={() => setIsLeading(!isLeading)}
        />
        <Button
          variant="outlined"
          size="small"
          label={hasTitle ? "제목 끄기" : "제목 켜기"}
          onPress={() => setHasTitle(!hasTitle)}
        />
        <Button
          variant="outlined"
          size="small"
          label={isEditing ? "뒤로 버튼" : "닫기 버튼"}
          onPress={() => setIsEditing(!isEditing)}
        />
        <Button
          variant="outlined"
          size="small"
          label={`오른쪽 ${right}`}
          onPress={() => setRight(RIGHTS[(RIGHTS.indexOf(right) + 1) % RIGHTS.length])}
        />
      </GallerySection>
      <GallerySection title="Header (Android 모양)" column>
        <Header title="생명과학 I" left={back} right={panel} />
        <Header title="광합성의 명반응과 암반응 정리 노트" left={back} right={panel} />
        <Header title="남은 시간 32:10" left={back} right={panel} />
        <Header title="문제 수정" left={close} right={rights.done} />
        <Header title="오답 노트" titleAlign="leading" right={rights.search} />
      </GallerySection>
      <GallerySection title="스크롤하면 머리줄 아래가 흐려진다" column>
        {Array.from({ length: 12 }, (_, i) => (
          <Text key={i} style={s.body}>
            {i + 1}. 광합성은 빛에너지를 화학 에너지로 바꾸는 과정이다.
          </Text>
        ))}
      </GallerySection>
    </ScrollView>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: c.background.normal },
    content: { padding: SPACING["20"], gap: SPACING["32"] },
    body: { ...TYPOGRAPHY["text-1rg"].regular, color: c.gray.normal },
  }),
);
