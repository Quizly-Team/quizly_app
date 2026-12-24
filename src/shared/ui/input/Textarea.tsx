import { useState } from "react";
import { StyleSheet, TextInput, type TextStyle } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { countLabel, type FieldCommonProps, fieldState } from "./fieldState";
import { Field } from "./Field";

export type TextareaProps = FieldCommonProps & {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  // 피그마 Count 의 분모. 주면 오른쪽 아래에 글자 수가 뜨고 그 이상은 입력되지 않는다 (디자이너 2026-12-24). 밖에서 넘긴 값만 오류로 보인다
  maxLength?: number;
};

// 피그마 칸 높이 120. 내용이 늘면 칸도 늘고 "일정 높이" 를 넘으면 안에서 스크롤된다. 그 높이는 피그마에 없어 120 의 두 배로 두었다
const MIN_HEIGHT = 120;
const MAX_HEIGHT = MIN_HEIGHT * 2;

// 피그마 #222222 글, #777777 안내 문구, #B7B7B7 비활성. 다크 값까지 맞는 토큰이다
const useTones = themed((c) => ({
  placeholder: c.gray.alternative,
  disabled: c.gray.disable,
  ...StyleSheet.create({
    value: { color: c.gray.normal },
    disabledValue: { color: c.gray.disable },
  }),
}));

const sized = (paddingVertical: number, paddingHorizontal: number, font: TextStyle) =>
  StyleSheet.create({
    box: { paddingVertical, paddingHorizontal },
    input: {
      ...font,
      minHeight: MIN_HEIGHT - paddingVertical * 2,
      maxHeight: MAX_HEIGHT - paddingVertical * 2,
    },
  });

const SIZES = {
  // 피그마 여백 12 16, 글자 16
  medium: sized(SPACING["12"], SPACING["16"], TYPOGRAPHY["text-1rg"].regular),
  // 피그마 여백 16 20, 글자 18
  large: sized(SPACING["16"], SPACING["20"], TYPOGRAPHY["text-1md"].regular),
};

export function Textarea({
  value,
  onChangeText,
  placeholder,
  maxLength,
  label,
  accessibilityLabel,
  help,
  error,
  size = "medium",
  disabled = false,
}: TextareaProps) {
  const t = useTones();
  const [isFocused, setIsFocused] = useState(false);
  const isOver = maxLength !== undefined && value.length > maxLength;
  const state = fieldState({
    disabled,
    error: error !== undefined || isOver,
    focused: isFocused,
  });
  const counter = maxLength === undefined ? undefined : countLabel(value.length, maxLength);
  return (
    <Field
      size={size}
      state={state}
      label={label}
      help={error ?? help}
      counter={counter}
      boxStyle={SIZES[size].box}
    >
      <TextInput
        multiline
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        maxLength={maxLength}
        placeholderTextColor={disabled ? t.disabled : t.placeholder}
        editable={!disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        accessibilityLabel={accessibilityLabel ?? label}
        // 오류 글이나 도움말, 글자 수를 칸과 함께 읽는다
        accessibilityHint={[error ?? help, counter].filter(Boolean).join(", ") || undefined}
        accessibilityState={{ disabled }}
        textAlignVertical="top"
        style={[styles.input, SIZES[size].input, disabled ? t.disabledValue : t.value]}
      />
    </Field>
  );
}

const styles = StyleSheet.create({
  // Android TextInput 의 기본 여백을 지운다
  input: { padding: 0 },
});
