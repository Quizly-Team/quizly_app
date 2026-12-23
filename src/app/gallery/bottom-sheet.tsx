import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { RADIUS, SPACING, TYPOGRAPHY } from "../../shared/constants/theme";
import { themed } from "../../shared/theme/themed";
import { BottomSheet } from "../../shared/ui/bottom-sheet/BottomSheet";
import { BottomSheetListItem } from "../../shared/ui/bottom-sheet/BottomSheetListItem";
import { Button } from "../../shared/ui/button/Button";

type Sheet = "terms" | "promo" | "sort" | "long" | "list";

const SORTS = ["최신순", "오래된순", "주제순"];

const TERMS =
  "퀴즐리는 서비스 제공을 위해 아래와 같이 개인정보를 수집 · 이용합니다. 수집 항목: 이메일, 닉네임, 학습 기록. 이용 목적: 문제 생성, 학습 분석, 고객 문의 응대. 보유 기간: 회원 탈퇴 시까지.";

// 넘쳐서 시트 안에서 스크롤되는지 보는 긴 글
const LONG = Array.from({ length: 12 }, (_, i) => `${i + 1}조. ${TERMS}`);

// 손잡이 끌기, 목록 스크롤, 맨 위에서 끌어 내림, 줄 누름이 서로 겹치지 않는지 보는 긴 목록
const SUBJECTS = Array.from({ length: 30 }, (_, i) => `과목 ${i + 1}`);

export default function BottomSheetGallery() {
  const styles = useStyles();
  const [open, setOpen] = useState<Sheet | null>(null);
  const [sort, setSort] = useState(SORTS[0]);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const close = () => setOpen(null);
  return (
    <GalleryPage>
      <GallerySection title="Bottom Sheet">
        <Button label="개인정보처리방침 (닫기)" onPress={() => setOpen("terms")} />
        <Button label="홍보 (머리 끔)" onPress={() => setOpen("promo")} />
        <Button label="옵션 고르기 (버튼 끔)" onPress={() => setOpen("sort")} />
        <Button label="긴 내용 (스크롤)" onPress={() => setOpen("long")} />
        <Button label="긴 목록 (손잡이, 스크롤)" onPress={() => setOpen("list")} />
      </GallerySection>
      <Text style={styles.body}>지금 정렬: {sort}</Text>
      <Text style={styles.body}>지금 과목: {subject}</Text>

      <BottomSheet
        visible={open === "terms"}
        onClose={close}
        closeBy="button"
        title="개인정보 처리방침"
        description="시행일 2026년 1월 1일"
        actions={{ primary: { label: "확인", onPress: close } }}
      >
        <Text style={styles.body}>{TERMS}</Text>
      </BottomSheet>

      <BottomSheet
        visible={open === "promo"}
        onClose={close}
        actions={{
          primary: { label: "보러 가기", onPress: close },
          secondary: { label: "다시 보지 않기", onPress: close },
        }}
      >
        <View style={styles.promo}>
          <View style={styles.image} />
          <Text style={styles.headline}>실전 모의고사가 새로 나왔어요</Text>
          <Text style={styles.sub}>제한 시간 안에 풀고, 제출하면 한 번에 채점해 드려요.</Text>
        </View>
      </BottomSheet>

      <BottomSheet visible={open === "sort"} onClose={close} title="정렬">
        {SORTS.map((label) => (
          <BottomSheetListItem
            key={label}
            label={label}
            selected={label === sort}
            onPress={() => {
              setSort(label);
              close();
            }}
          />
        ))}
      </BottomSheet>

      <BottomSheet
        visible={open === "long"}
        onClose={close}
        closeBy="button"
        title="이용약관"
        actions={{ primary: { label: "동의", onPress: close } }}
      >
        {LONG.map((line) => (
          <Text key={line} style={styles.body}>
            {line}
          </Text>
        ))}
      </BottomSheet>

      <BottomSheet visible={open === "list"} onClose={close} title="과목">
        {SUBJECTS.map((label) => (
          <BottomSheetListItem
            key={label}
            label={label}
            selected={label === subject}
            onPress={() => {
              setSubject(label);
              close();
            }}
          />
        ))}
      </BottomSheet>
    </GalleryPage>
  );
}

const useStyles = themed((c) =>
  StyleSheet.create({
    body: { ...TYPOGRAPHY["text-1rg"].regular, color: c.gray.neutral },
    promo: { gap: SPACING["12"] },
    // 피그마 예시의 이미지 자리 188 = 80 + 80 + 24 + 4
    image: {
      height: SPACING["80"] + SPACING["80"] + SPACING["24"] + SPACING["4"],
      borderRadius: RADIUS.md,
      backgroundColor: c.fill.alternative,
    },
    headline: { ...TYPOGRAPHY["text-1lg"].bold, color: c.gray.normal },
    sub: { ...TYPOGRAPHY["text-3sm"].regular, color: c.gray.alternative },
  }),
);
