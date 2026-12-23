import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { Button } from "../../shared/ui/button/Button";
import { Dialog, type DialogLayout, type DialogType } from "../../shared/ui/feedback/Dialog";
import { Toast, type ToastType } from "../../shared/ui/feedback/Toast";
import { Textfield } from "../../shared/ui/input/Textfield";
import { BottomBar } from "../../shared/ui/layout/BottomBar";

const TOASTS: { type: ToastType; message: string; withAction?: boolean }[] = [
  { type: "normal", message: "알림 메시지" },
  { type: "positive", message: "퀴즈를 저장했어요" },
  { type: "cautionary", message: "2,000자를 넘었어요" },
  { type: "negative", message: "문제를 만들지 못했어요. 다시 시도해 주세요" },
  { type: "normal", message: "퀴즈 1개를 삭제했어요", withAction: true },
];

const DIALOG_TYPES: DialogType[] = ["confirm", "alert", "destructive"];
const LAYOUTS: DialogLayout[] = ["horizontal", "vertical"];

// Content 슬롯 예시. 입력 칸은 키보드에 안 가리는지, 긴 글은 제목과 버튼을 남기고 스크롤되는지 본다
type DialogContent = "none" | "textfield" | "long";
const LONG_TEXT = Array.from(
  { length: 12 },
  (_, i) =>
    `${i + 1}. 약관 문단입니다. 판보다 길면 제목과 버튼은 그대로 두고 이 부분만 스크롤돼요.`,
).join("\n\n");

interface DialogState {
  visible: boolean;
  type: DialogType;
  layout: DialogLayout;
  closeButton: boolean;
  content: DialogContent;
}

const useText = themed((c) =>
  StyleSheet.create({ log: { ...TYPOGRAPHY["text-2sm"].regular, color: c.gray.alternative } }),
);

// 닫힌 뒤에도 나가는 움직임 동안 같은 글을 그리도록 visible 만 끄고 나머지는 들고 있는다
export default function FeedbackGallery() {
  const text = useText();
  const [toast, setToast] = useState({ visible: false, ...TOASTS[0] });
  const [dialog, setDialog] = useState<DialogState>({
    visible: false,
    type: "confirm",
    layout: "horizontal",
    closeButton: false,
    content: "none",
  });
  const [topic, setTopic] = useState("");
  const [log, setLog] = useState("아직 누르지 않았어요");
  const [hasBar, setHasBar] = useState(false);

  const closeDialog = (result: string) => {
    setLog(result);
    setDialog({ ...dialog, visible: false });
  };
  const isDestructive = dialog.type === "destructive";
  // children 에 false 를 넘기면 빈 내용 자리가 생겨서 없을 때는 undefined 다
  const content = {
    none: undefined,
    textfield: (
      <Textfield
        label="주제 이름"
        placeholder="예) 세포 분열"
        value={topic}
        onChangeText={setTopic}
      />
    ),
    long: <Text style={text.log}>{LONG_TEXT}</Text>,
  }[dialog.content];

  return (
    <View style={styles.screen}>
      {/* 하단 바가 있으면 토스트는 바 위 상자 안에 뜬다 */}
      <View style={styles.screen}>
        <GalleryPage>
          <GallerySection title="Toast">
            {TOASTS.map((item) => (
              <Button
                key={item.message}
                label={item.withAction ? `${item.type} + 버튼` : item.type}
                onPress={() => setToast({ visible: true, ...item })}
              />
            ))}
            <Button
              variant="outlined"
              label={hasBar ? "하단 바 끄기" : "하단 바 켜기"}
              onPress={() => setHasBar(!hasBar)}
            />
          </GallerySection>
          {DIALOG_TYPES.map((type) => (
            <GallerySection key={type} title={`Dialog ${type}`}>
              {LAYOUTS.map((layout) => (
                <Button
                  key={layout}
                  label={layout}
                  onPress={() =>
                    setDialog({ visible: true, type, layout, closeButton: false, content: "none" })
                  }
                />
              ))}
              <Button
                label="닫기(X) 포함"
                onPress={() =>
                  setDialog({
                    visible: true,
                    type,
                    layout: "horizontal",
                    closeButton: true,
                    content: "none",
                  })
                }
              />
            </GallerySection>
          ))}
          <GallerySection title="Dialog 내용">
            <Button
              label="입력 칸"
              onPress={() =>
                setDialog({
                  visible: true,
                  type: "confirm",
                  layout: "horizontal",
                  closeButton: false,
                  content: "textfield",
                })
              }
            />
            <Button
              label="긴 내용"
              onPress={() =>
                setDialog({
                  visible: true,
                  type: "confirm",
                  layout: "vertical",
                  closeButton: true,
                  content: "long",
                })
              }
            />
          </GallerySection>
          <GallerySection title="마지막 결과">
            <Text style={text.log}>{log}</Text>
          </GallerySection>
        </GalleryPage>
        <Toast
          aboveBar={hasBar}
          visible={toast.visible}
          type={toast.type}
          message={toast.message}
          action={
            toast.withAction
              ? { label: "실행 취소", onPress: () => setLog("토스트 실행 취소") }
              : undefined
          }
          onHide={() => setToast({ ...toast, visible: false })}
        />
      </View>
      {hasBar && (
        <BottomBar label="저장" onPress={() => setToast({ visible: true, ...TOASTS[1] })} />
      )}
      <Dialog
        visible={dialog.visible}
        {...(dialog.type === "alert" ? { type: "alert" as const } : { type: dialog.type })}
        layout={dialog.layout}
        closeButton={dialog.closeButton}
        title={isDestructive ? "퀴즈를 삭제할까요?" : "제목"}
        description={isDestructive ? "삭제한 퀴즈와 오답 기록은 되돌릴 수 없어요." : "설명 문구"}
        confirmLabel={isDestructive ? "삭제" : "확인"}
        onConfirm={() => closeDialog(`Dialog ${dialog.type} 확인`)}
        onClose={() => closeDialog(`Dialog ${dialog.type} 닫힘`)}
      >
        {content}
      </Dialog>
    </View>
  );
}

const styles = StyleSheet.create({
  // 토스트는 스크롤 밖, 화면 바닥이나 하단 바 위에 붙는다
  screen: { flex: 1 },
});
