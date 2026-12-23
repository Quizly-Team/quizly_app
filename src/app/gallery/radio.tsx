import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { Radio } from "../../shared/ui/radio/Radio";

const SIZES = ["medium", "small"] as const;
const OPTIONS = ["가", "나", "다"] as const;

// 크기마다 한 묶음. 하나를 누르면 그것만 켜진다
export default function RadioGallery() {
  const [picked, setPicked] = useState<Record<(typeof SIZES)[number], string>>({
    medium: "가",
    small: "가",
  });
  return (
    <GalleryPage>
      {SIZES.map((size) => (
        <GallerySection key={size} title={`Radio ${size} (${picked[size]})`}>
          {OPTIONS.map((option) => (
            <Radio
              key={option}
              size={size}
              checked={picked[size] === option}
              accessibilityLabel={option}
              onPress={() => setPicked({ ...picked, [size]: option })}
            />
          ))}
          <Radio size={size} checked disabled accessibilityLabel="켜진 비활성" onPress={() => {}} />
          <Radio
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
