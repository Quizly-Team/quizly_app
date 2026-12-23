import { type ComponentRef, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { Button } from "../../shared/ui/button/Button";
import { AnchoredTooltip } from "../../shared/ui/tooltip/AnchoredTooltip";
import type { TooltipAlign, TooltipPlacement } from "../../shared/ui/tooltip/placement";
import { Tooltip } from "../../shared/ui/tooltip/Tooltip";

const PLACEMENTS = ["top", "bottom", "left", "right"] as const;
const ALIGNS = ["start", "center", "end"] as const;

interface DemoProps {
  buttonLabel: string;
  label: string;
  placement: TooltipPlacement;
  align?: TooltipAlign;
  hasCloseButton?: boolean;
}

// 버튼을 누르면 그 버튼 옆에 뜬다. 여닫는 상태는 쓰는 쪽이 쥔다 (AnchoredTooltip)
function Demo({ buttonLabel, ...props }: DemoProps) {
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const [isOpen, setIsOpen] = useState(false);
  return (
    <View ref={anchor} collapsable={false}>
      <Button label={buttonLabel} variant="outlined" onPress={() => setIsOpen(true)} />
      <AnchoredTooltip
        {...props}
        anchor={anchor}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </View>
  );
}

export default function TooltipGallery() {
  // 닫기를 누른 말풍선을 뺀다. 키는 "<placement>-<align>"
  const [closed, setClosed] = useState<readonly string[]>([]);
  return (
    <GalleryPage>
      <GallerySection title="대상 옆에 띄우기 (바깥 누름, 뒤로 가기로 닫힘)">
        {PLACEMENTS.map((placement) => (
          <Demo
            key={placement}
            buttonLabel={placement}
            placement={placement}
            label="2,000자까지 쓸 수 있어요."
          />
        ))}
        <Demo
          buttonLabel="닫기 버튼"
          placement="bottom"
          hasCloseButton
          label="처음 쓰는 기능이에요. 정리한 내용이 길수록 문제가 다양해져요."
        />
      </GallerySection>
      <GallerySection title="왼쪽 끝에서 left 는 오른쪽으로 뒤집힘" column>
        <View style={styles.start}>
          <Demo buttonLabel="left" placement="left" label="자리가 없어 오른쪽에 떠요." />
        </View>
      </GallerySection>
      <GallerySection title="오른쪽 끝에서 안으로 밀고 화살표가 대상을 따라감" column>
        <View style={styles.end}>
          <Demo
            buttonLabel="?"
            placement="top"
            label="2,000자까지 쓸 수 있어요. 넘으면 앞부분만 문제에 사용해요."
          />
        </View>
      </GallerySection>
      <GallerySection title="말풍선 (닫기 누르면 사라짐)">
        <Button label="닫은 것 다시 보이기" variant="outlined" onPress={() => setClosed([])} />
      </GallerySection>
      {PLACEMENTS.map((placement) => (
        <GallerySection key={placement} title={`Placement ${placement}`}>
          {ALIGNS.map((align) => {
            const key = `${placement}-${align}`;
            if (closed.includes(key)) return null;
            return (
              <Tooltip
                key={key}
                label={align}
                placement={placement}
                align={align}
                onClose={() => setClosed((prev) => [...prev, key])}
              />
            );
          })}
        </GallerySection>
      ))}
    </GalleryPage>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: "flex-start" },
  end: { alignSelf: "flex-end" },
});
