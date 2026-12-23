import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { ListCell } from "../../shared/ui/cell/ListCell";

const SIZES = ["medium", "large"] as const;

export default function CellGallery() {
  const [pressed, setPressed] = useState(0);
  const [checked, setChecked] = useState({ medium: false, large: true });
  const press = () => setPressed(pressed + 1);
  return (
    <GalleryPage>
      {SIZES.map((size) => (
        <GallerySection key={size} title={`ListCell ${size} (누른 횟수 ${pressed})`} column>
          <ListCell size={size} title="기본" onPress={press} divider />
          <ListCell
            size={size}
            title="아이콘, 설명, 값"
            leadingIcon="lightbulb"
            description="설명 글자"
            value="값"
            onPress={press}
            divider
          />
          <ListCell
            size={size}
            title="스위치"
            checked={checked[size]}
            onPress={() => setChecked({ ...checked, [size]: !checked[size] })}
            divider
          />
          <ListCell size={size} title="chevron 끔" chevron={false} onPress={press} divider />
          <ListCell size={size} title="비활성" value="값" disabled onPress={press} />
        </GallerySection>
      ))}
    </GalleryPage>
  );
}
