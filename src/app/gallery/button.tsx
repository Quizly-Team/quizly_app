import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { Button, IconButton } from "../../shared/ui/button/Button";

const SIZES = ["small", "medium", "large", "xlarge"] as const;
// Text 와 Ghost 에 XLarge 가 없다
const NO_XLARGE = ["small", "medium", "large"] as const;
const PLAIN = ["primary", "assistive"] as const;

export default function ButtonGallery() {
  const [pressed, setPressed] = useState(0);
  const press = () => setPressed(pressed + 1);
  return (
    <GalleryPage>
      <GallerySection title={`누른 횟수 ${pressed}`}>
        <Button label="아이콘 왼쪽" iconLeft="search" onPress={press} />
        <Button label="아이콘 오른쪽" iconRight="chevron-right" onPress={press} />
      </GallerySection>
      {(["primary", "assistive", "negative"] as const).map((color) => (
        <GallerySection key={color} title={`Button solid ${color}`}>
          {SIZES.map((size) => (
            <Button
              key={size}
              variant="solid"
              color={color}
              size={size}
              label={size}
              onPress={press}
            />
          ))}
        </GallerySection>
      ))}
      {PLAIN.map((color) => (
        <GallerySection key={color} title={`Button outlined ${color}`}>
          {SIZES.map((size) => (
            <Button
              key={size}
              variant="outlined"
              color={color}
              size={size}
              label={size}
              onPress={press}
            />
          ))}
        </GallerySection>
      ))}
      {PLAIN.map((color) => (
        <GallerySection key={color} title={`Button text ${color}`}>
          {NO_XLARGE.map((size) => (
            <Button
              key={size}
              variant="text"
              color={color}
              size={size}
              label={size}
              onPress={press}
            />
          ))}
        </GallerySection>
      ))}
      <GallerySection title="Button disabled">
        <Button variant="solid" label="solid" disabled onPress={press} />
        <Button variant="outlined" label="outlined" disabled onPress={press} />
        <Button variant="text" label="text" disabled onPress={press} />
      </GallerySection>
      {(["solid", "outlined"] as const).flatMap((variant) =>
        PLAIN.map((color) => (
          <GallerySection key={`${variant}-${color}`} title={`IconButton ${variant} ${color}`}>
            {SIZES.map((size) => (
              <IconButton
                key={size}
                variant={variant}
                color={color}
                size={size}
                icon="search"
                accessibilityLabel={`검색 ${size}`}
                onPress={press}
              />
            ))}
          </GallerySection>
        )),
      )}
      {PLAIN.map((color) => (
        <GallerySection key={color} title={`IconButton ghost ${color}`}>
          {NO_XLARGE.map((size) => (
            <IconButton
              key={size}
              variant="ghost"
              color={color}
              size={size}
              icon="x"
              accessibilityLabel={`닫기 ${size}`}
              onPress={press}
            />
          ))}
        </GallerySection>
      ))}
      <GallerySection title="IconButton disabled">
        <IconButton
          variant="solid"
          icon="search"
          accessibilityLabel="검색"
          disabled
          onPress={press}
        />
        <IconButton
          variant="outlined"
          icon="search"
          accessibilityLabel="검색"
          disabled
          onPress={press}
        />
        <IconButton variant="ghost" icon="x" accessibilityLabel="닫기" disabled onPress={press} />
      </GallerySection>
    </GalleryPage>
  );
}
