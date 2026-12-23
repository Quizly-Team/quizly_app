import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { CheckMark } from "../../shared/ui/check-mark/CheckMark";

const SIZES = ["medium", "small"] as const;

export default function CheckMarkGallery() {
  const [checked, setChecked] = useState({ medium: false, small: true });
  return (
    <GalleryPage>
      {SIZES.map((size) => (
        <GallerySection key={size} title={`CheckMark ${size}`}>
          <CheckMark
            size={size}
            checked={checked[size]}
            accessibilityLabel={`체크 ${size}`}
            onPress={() => setChecked({ ...checked, [size]: !checked[size] })}
          />
          <CheckMark
            size={size}
            checked
            disabled
            accessibilityLabel="켜진 비활성"
            onPress={() => {}}
          />
          <CheckMark
            size={size}
            checked={false}
            disabled
            accessibilityLabel="꺼진 비활성"
            onPress={() => {}}
          />
        </GallerySection>
      ))}
    </GalleryPage>
  );
}
