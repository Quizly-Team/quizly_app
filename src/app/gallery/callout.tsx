import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { Button } from "../../shared/ui/button/Button";
import { Callout } from "../../shared/ui/callout/Callout";

const COLORS = ["neutral", "primary", "informative", "cautionary", "negative"] as const;

export default function CalloutGallery() {
  // 닫기를 누르면 접힌 뒤 목록에서 뺀다. 상자를 치우는 것은 쓰는 쪽이다 (Callout onClose)
  const [shown, setShown] = useState<readonly string[]>(COLORS);
  const [linkPressed, setLinkPressed] = useState(0);
  return (
    <GalleryPage>
      <GallerySection title={`자세히 보기 누른 횟수 ${linkPressed}`}>
        <Button label="닫은 것 다시 보이기" variant="outlined" onPress={() => setShown(COLORS)} />
      </GallerySection>
      {COLORS.map((color) => (
        <GallerySection key={color} title={`Callout ${color}`} column>
          <Callout color={color} description="설명만 있는 안내입니다." />
          {shown.includes(color) && (
            <Callout
              color={color}
              title="제목"
              description="제목과 링크와 닫기가 있는 안내입니다."
              onLinkPress={() => setLinkPressed(linkPressed + 1)}
              // 접히는 동안 다른 것을 닫아도 둘 다 빠지게 이전 값에서 뺀다
              onClose={() => setShown((prev) => prev.filter((c) => c !== color))}
            />
          )}
        </GallerySection>
      ))}
    </GalleryPage>
  );
}
