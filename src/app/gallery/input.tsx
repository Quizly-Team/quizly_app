import { useState } from "react";

import { GalleryPage, GallerySection } from "../../features/gallery/GallerySection";
import { Select } from "../../shared/ui/input/Select";
import { Textarea } from "../../shared/ui/input/Textarea";
import { Textfield } from "../../shared/ui/input/Textfield";

const SIZES = ["medium", "large"] as const;

// 피그마 Select/Menu 예시에 과목을 더했다. 일곱 줄이라 다섯 줄 반을 넘어 안에서 스크롤되고, 영어는 고를 수 없는 줄이다
const OPTIONS = [
  { value: "latest", label: "최신순" },
  { value: "oldest", label: "오래된순" },
  { value: "accuracy", label: "정답률 낮은순" },
  { value: "count", label: "문제 수 많은순" },
  { value: "korean", label: "국어" },
  { value: "math", label: "수학" },
  { value: "english", label: "영어", disabled: true },
] as const;

type Sort = (typeof OPTIONS)[number]["value"];

// 글자 수를 넘는 모양을 바로 보도록 작게 둔다
const SHORT_MAX = 20;

export default function InputGallery() {
  const [text, setText] = useState("");
  const [nickname, setNickname] = useState("퀴즐리");
  const [memo, setMemo] = useState("");
  const [sort, setSort] = useState<Sort | null>(null);
  return (
    <GalleryPage>
      {SIZES.map((size) => (
        <GallerySection key={size} title={`Input ${size}`} column>
          <Textfield
            size={size}
            label="주제 이름"
            placeholder="내용을 입력해 주세요"
            help="한 줄로 짧게 씁니다"
            iconLeft="search"
            iconRight="clear"
            value={text}
            onChangeText={setText}
          />
          <Textfield
            size={size}
            label="닉네임"
            value={nickname}
            onChangeText={setNickname}
            error={nickname.length < 2 ? "두 글자 이상 입력해 주세요" : undefined}
            button={{ label: "중복 확인", onPress: () => {} }}
          />
          <Textfield
            size={size}
            label="비활성"
            placeholder="입력할 수 없습니다"
            value=""
            onChangeText={() => {}}
            disabled
          />
          <Textarea
            size={size}
            label="학습 내용"
            placeholder="정리한 내용을 붙여넣거나 입력해 주세요"
            help={`${SHORT_MAX}자를 넘으면 빨간색이 됩니다`}
            maxLength={SHORT_MAX}
            value={memo}
            onChangeText={setMemo}
          />
          <Select
            size={size}
            label="정렬"
            placeholder="선택해 주세요"
            options={OPTIONS}
            value={sort}
            onChange={setSort}
          />
          <Select
            size={size}
            label="오류"
            placeholder="선택해 주세요"
            error="하나를 골라 주세요"
            options={OPTIONS}
            value={null}
            onChange={setSort}
          />
          <Select
            size={size}
            accessibilityLabel="비활성 고르기"
            placeholder="고를 수 없습니다"
            options={OPTIONS}
            value={null}
            onChange={setSort}
            disabled
          />
        </GallerySection>
      ))}
    </GalleryPage>
  );
}
