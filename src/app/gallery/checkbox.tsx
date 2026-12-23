import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { Checkbox, type CheckboxProps } from "../../shared/ui/checkbox/Checkbox";

const SIZES = ["medium", "small"] as const;
type Checked = CheckboxProps["checked"];
// 세 모양을 다 보려고 누를 때마다 끔, 켬, 일부 선택을 돈다
const next = (checked: Checked): Checked =>
  checked === "mixed" ? false : checked ? "mixed" : true;

export default function CheckboxGallery() {
  const [checked, setChecked] = useState<Record<(typeof SIZES)[number], Checked>>({
    medium: false,
    small: true,
  });
  return (
    <GalleryPage>
      {SIZES.map((size) => (
        <GallerySection key={size} title={`Checkbox ${size} (${String(checked[size])})`}>
          <Checkbox
            size={size}
            checked={checked[size]}
            accessibilityLabel={`체크박스 ${size}`}
            onPress={() => setChecked({ ...checked, [size]: next(checked[size]) })}
          />
          <Checkbox
            size={size}
            checked={false}
            disabled
            accessibilityLabel="꺼진 비활성"
            onPress={() => {}}
          />
          <Checkbox
            size={size}
            checked
            disabled
            accessibilityLabel="켜진 비활성"
            onPress={() => {}}
          />
          <Checkbox
            size={size}
            checked="mixed"
            disabled
            accessibilityLabel="일부 비활성"
            onPress={() => {}}
          />
        </GallerySection>
      ))}
    </GalleryPage>
  );
}
