import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { GlassGroup } from "../../shared/ui/glass/GlassGroup";

// 피그마 Glass 예시 (497:2640) 의 묶음을 그대로 늘어놓는다. 세로는 시스템이 그려 없다
export default function GlassGallery() {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [presses, setPresses] = useState(0);
  const count = () => setPresses(presses + 1);
  return (
    <GalleryPage>
      <GallerySection title={`Glass 누른 횟수 ${presses}`}>
        <GlassGroup
          items={[{ icon: "chevron-left", accessibilityLabel: "뒤로", onPress: count }]}
        />
        <GlassGroup
          items={[
            { icon: "search", accessibilityLabel: "검색", onPress: count },
            { icon: "menu", accessibilityLabel: "메뉴", onPress: count },
          ]}
        />
        <GlassGroup items={[{ label: "완료", onPress: count }]} />
        <GlassGroup
          items={[
            {
              icon: "panel-right",
              accessibilityLabel: "2단 보기",
              selected: isPanelOpen,
              onPress: () => setIsPanelOpen(!isPanelOpen),
            },
          ]}
        />
        <GlassGroup
          items={[
            { icon: "search", accessibilityLabel: "검색", onPress: count },
            { icon: "menu", accessibilityLabel: "메뉴", onPress: count },
            { icon: "x", accessibilityLabel: "닫기", onPress: count },
          ]}
        />
      </GallerySection>
    </GalleryPage>
  );
}
