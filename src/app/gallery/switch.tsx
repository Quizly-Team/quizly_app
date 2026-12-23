import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { Switch } from "../../shared/ui/switch/Switch";

const SIZES = ["medium", "small"] as const;

export default function SwitchGallery() {
  const [checked, setChecked] = useState({ medium: false, small: true });
  return (
    <GalleryPage>
      {SIZES.map((size) => (
        <GallerySection key={size} title={`Switch ${size}`}>
          <Switch
            size={size}
            checked={checked[size]}
            accessibilityLabel={`스위치 ${size}`}
            onPress={() => setChecked({ ...checked, [size]: !checked[size] })}
          />
          <Switch
            size={size}
            checked
            disabled
            accessibilityLabel="켜진 비활성"
            onPress={() => {}}
          />
          <Switch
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
