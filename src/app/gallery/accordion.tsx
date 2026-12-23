import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { Accordion } from "../../shared/ui/accordion/Accordion";

const VARIANTS = ["inline", "separated"] as const;
const SIZES = ["medium", "large"] as const;
const BODY = "펼치면 보이는 내용입니다. 누르면 접힙니다.";

// Accordion 은 펼침을 스스로 쥐어서 페이지 state 가 없다
export default function AccordionGallery() {
  return (
    <GalleryPage>
      {VARIANTS.flatMap((variant) =>
        SIZES.map((size) => (
          <GallerySection key={`${variant}-${size}`} title={`${variant} ${size}`} column>
            <Accordion variant={variant} size={size} title="기본">
              {BODY}
            </Accordion>
            <Accordion
              variant={variant}
              size={size}
              title="앞에 번호, 뒤에 아이콘"
              leading={{ number: 1 }}
              trailing={{ icon: "circle-check" }}
            >
              {BODY}
            </Accordion>
            <Accordion variant={variant} size={size} title="처음부터 펼침" defaultOpen>
              {BODY}
            </Accordion>
            <Accordion variant={variant} size={size} title="비활성" disabled divider={false}>
              {BODY}
            </Accordion>
          </GallerySection>
        )),
      )}
    </GalleryPage>
  );
}
