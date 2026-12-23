import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { Button } from "../../shared/ui/button/Button";
import { ICON_SIZE, ICONS, Icon, type IconName, ICON_STROKE } from "../../shared/ui/icon/Icon";

const NAMES = Object.keys(ICONS) as IconName[];
const WEIGHTS = Object.keys(ICON_STROKE) as (keyof typeof ICON_STROKE)[];

export default function IconGallery() {
  const styles = useStyles();
  const [weight, setWeight] = useState<(typeof WEIGHTS)[number]>("regular");
  return (
    <GalleryPage>
      <GallerySection title={`weight ${weight}`}>
        {WEIGHTS.map((w) => (
          <Button
            key={w}
            label={w}
            variant={w === weight ? "solid" : "outlined"}
            onPress={() => setWeight(w)}
          />
        ))}
      </GallerySection>
      <GallerySection title="ICONS (24)">
        {NAMES.map((name) => (
          <View key={name} style={styles.cell}>
            <Icon name={name} weight={weight} />
            <Text style={styles.name}>{name}</Text>
          </View>
        ))}
      </GallerySection>
      <GallerySection title="ICON_SIZE">
        {ICON_SIZE.map((size) => (
          <View key={size} style={styles.cell}>
            <Icon name="lightbulb" size={size} weight={weight} />
            <Text style={styles.name}>{size}</Text>
          </View>
        ))}
      </GallerySection>
    </GalleryPage>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    cell: { alignItems: "center", gap: SPACING["4"] },
    name: { ...TYPOGRAPHY["text-1sm"].regular, color: c.gray.alternative },
  }),
);
