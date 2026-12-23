import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { Badge } from "../../shared/ui/badge/Badge";
import { NotificationBadge } from "../../shared/ui/badge/NotificationBadge";
import { Button } from "../../shared/ui/button/Button";

const SIZES = ["large", "small"] as const;
const VARIANTS = ["subtle", "solid"] as const;
const COLORS = ["gray", "primary", "positive", "negative", "cautionary"] as const;
// 두 자리와 99+ 넘김을 빨리 보려고 한 번에 크게 올린다
const COUNT_STEP = 9;

export default function BadgeGallery() {
  const [count, setCount] = useState(1);
  return (
    <GalleryPage>
      {SIZES.flatMap((size) =>
        VARIANTS.map((variant) => (
          <GallerySection key={`${size}-${variant}`} title={`Badge ${size} ${variant}`}>
            {COLORS.map((color) => (
              <Badge key={color} size={size} variant={variant} color={color} label={color} />
            ))}
          </GallerySection>
        )),
      )}
      <GallerySection title={`NotificationBadge (count ${count})`}>
        <NotificationBadge type="dot" />
        <NotificationBadge type="count" count={count} />
        <Button label={`+${COUNT_STEP}`} onPress={() => setCount(count + COUNT_STEP)} />
        <Button label="1 로" variant="outlined" onPress={() => setCount(1)} />
      </GallerySection>
    </GalleryPage>
  );
}
