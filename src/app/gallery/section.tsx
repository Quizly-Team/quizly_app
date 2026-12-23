import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { SectionHeader } from "../../shared/ui/section/SectionHeader";

const SIZES = ["large", "medium", "label"] as const;

export default function SectionGallery() {
  const [morePressed, setMorePressed] = useState(0);
  return (
    <GalleryPage>
      {SIZES.map((size) => (
        <GallerySection key={size} title={`SectionHeader ${size} (전체보기 ${morePressed})`} column>
          <SectionHeader size={size} title="제목만" />
          <SectionHeader
            size={size}
            title="모두 켬"
            trailingText="12개"
            description="제목 아래 설명"
            onMorePress={() => setMorePressed(morePressed + 1)}
          />
        </GallerySection>
      ))}
    </GalleryPage>
  );
}
