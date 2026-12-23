import { type ComponentRef, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { Button } from "../../shared/ui/button/Button";
import { Menu } from "../../shared/ui/menu/Menu";
import { MenuItem } from "../../shared/ui/menu/MenuItem";

type Opened = "icons" | "plain" | "bottom" | null;

const useStyles = themed((c) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background.normal },
    note: { ...TYPOGRAPHY["text-2sm"].regular, color: c.gray.alternative },
  }),
);

// 기기 확인용. 왼쪽 위 (아래로, 왼쪽 맞춤), 오른쪽 위 (오른쪽 맞춤), 오른쪽 아래 (위로 뒤집힘) 세 자리에서 연다
export default function MenuGallery() {
  const s = useStyles();
  const [opened, setOpened] = useState<Opened>(null);
  const [picked, setPicked] = useState("없음");
  const iconsRef = useRef<ComponentRef<typeof View>>(null);
  const plainRef = useRef<ComponentRef<typeof View>>(null);
  const bottomRef = useRef<ComponentRef<typeof View>>(null);
  const close = () => setOpened(null);
  const pick = (label: string) => () => {
    setPicked(label);
    close();
  };

  return (
    // iOS 26 머리줄이 투명해 그 높이만큼 내린다. flexGrow 로 "아래 끝" 을 화면 아래에 둔다
    <ScrollView
      style={s.screen}
      contentContainerStyle={styles.body}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={s.note}>고른 항목: {picked}</Text>
      <View style={styles.row}>
        <View ref={iconsRef} collapsable={false}>
          <Button variant="outlined" label="아이콘" onPress={() => setOpened("icons")} />
        </View>
        <View ref={plainRef} collapsable={false}>
          <Button variant="outlined" label="아이콘 없음" onPress={() => setOpened("plain")} />
        </View>
      </View>
      <View ref={bottomRef} collapsable={false} style={styles.bottom}>
        <Button variant="outlined" label="아래 끝" onPress={() => setOpened("bottom")} />
      </View>

      <Menu visible={opened === "icons"} anchorRef={iconsRef} onClose={close}>
        <MenuItem icon="pencil" label="수정" onPress={pick("수정")} />
        <MenuItem icon="copy" label="복사" onPress={pick("복사")} />
        <MenuItem icon="trash-2" label="삭제" tone="negative" onPress={pick("삭제")} />
      </Menu>
      <Menu visible={opened === "plain"} anchorRef={plainRef} onClose={close}>
        <MenuItem label="수정" onPress={pick("수정")} />
        <MenuItem label="복사" disabled onPress={pick("복사")} />
        <MenuItem label="이동" onPress={pick("이동")} />
        <MenuItem label="삭제" tone="negative" disabled onPress={pick("삭제")} />
      </Menu>
      <Menu visible={opened === "bottom"} anchorRef={bottomRef} onClose={close}>
        <MenuItem icon="pencil" label="수정" onPress={pick("수정")} />
        <MenuItem icon="trash-2" label="삭제" tone="negative" onPress={pick("삭제")} />
      </Menu>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, padding: SPACING["16"], gap: SPACING["16"] },
  row: { flexDirection: "row", justifyContent: "space-between" },
  bottom: { marginTop: "auto", alignSelf: "flex-end" },
});
