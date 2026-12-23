import { useState } from "react";
import { Pressable, StyleSheet, TextInput, type TextInputProps } from "react-native";

import { SPACING, TYPOGRAPHY } from "../../constants/theme";
import { touchSlop } from "../../layout/touchSlop";
import { themed } from "../../theme/themed";
import { Button } from "../button/Button";
import { Icon, type IconName } from "../icon/Icon";
import { type FieldCommonProps, fieldState } from "./fieldState";
import { Field } from "./Field";

export type TextfieldProps = FieldCommonProps & {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  // 피그마 Icon Left. 꾸밈 아이콘이다
  iconLeft?: IconName;
  // 피그마 Icon Right. "clear" 면 글이 있을 때 입력 지우기 버튼이 된다
  iconRight?: IconName | "clear";
  // 피그마 Button. 기본은 회색 (assistive), 화면의 핵심 동작이면 초록 (primary). 예) 중복 확인
  button?: { label: string; onPress: () => void; color?: "assistive" | "primary" };
} & Pick<
    TextInputProps,
    "keyboardType" | "returnKeyType" | "autoCapitalize" | "onSubmitEditing" | "secureTextEntry"
  >;

// 피그마 #222222 글, #777777 안내 문구와 아이콘, #B7B7B7 비활성. 다크 값까지 맞는 토큰이다
const useTones = themed((c) => ({
  placeholder: c.gray.alternative,
  icon: c.gray.alternative,
  disabled: c.gray.disable,
  ...StyleSheet.create({
    value: { color: c.gray.normal },
    disabledValue: { color: c.gray.disable },
  }),
}));

// 한 줄 TextInput 에 lineHeight 를 주면 Android 가 글자 위아래를 자른다. 칸 높이가 가운데를 맞춘다
const SIZES = {
  // 피그마 높이 48, 좌우 16, 아이콘 20, 글자 16, 버튼 Large
  medium: {
    icon: 20,
    button: "large",
    ...StyleSheet.create({
      box: { minHeight: SPACING["48"], paddingHorizontal: SPACING["16"] },
      input: { ...TYPOGRAPHY["text-1rg"].regular, lineHeight: undefined },
    }),
  },
  // 피그마 높이 56 = 48 + 8, 좌우 20, 아이콘 24, 글자 18, 버튼 XLarge
  large: {
    icon: 24,
    button: "xlarge",
    ...StyleSheet.create({
      box: { minHeight: SPACING["48"] + SPACING["8"], paddingHorizontal: SPACING["20"] },
      input: { ...TYPOGRAPHY["text-1md"].regular, lineHeight: undefined },
    }),
  },
} as const;

export function Textfield({
  value,
  onChangeText,
  placeholder,
  label,
  accessibilityLabel,
  help,
  error,
  size = "medium",
  disabled = false,
  iconLeft,
  iconRight,
  button,
  returnKeyType = "done",
  autoCapitalize = "none",
  ...input
}: TextfieldProps) {
  const t = useTones();
  const sized = SIZES[size];
  const [isFocused, setIsFocused] = useState(false);
  const state = fieldState({ disabled, error: error !== undefined, focused: isFocused });
  const iconColor = disabled ? t.disabled : t.icon;
  const showClear = iconRight === "clear" && value !== "" && !disabled;
  const slop = touchSlop(sized.icon);
  return (
    <Field
      size={size}
      state={state}
      label={label}
      help={error ?? help}
      boxStyle={[styles.box, sized.box]}
      trailing={
        button && (
          <Button
            variant="solid"
            color={button.color ?? "assistive"}
            size={sized.button}
            label={button.label}
            onPress={button.onPress}
            disabled={disabled}
          />
        )
      }
    >
      {iconLeft && <Icon name={iconLeft} size={sized.icon} color={iconColor} />}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={disabled ? t.disabled : t.placeholder}
        editable={!disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        accessibilityLabel={accessibilityLabel ?? label}
        // 오류 글이나 도움말을 칸과 함께 읽는다
        accessibilityHint={error ?? help}
        accessibilityState={{ disabled }}
        returnKeyType={returnKeyType}
        autoCapitalize={autoCapitalize}
        {...input}
        style={[styles.input, sized.input, disabled ? t.disabledValue : t.value]}
      />
      {showClear && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="입력 지우기"
          onPress={() => onChangeText("")}
          hitSlop={slop}
        >
          <Icon name="circle-x" size={sized.icon} color={iconColor} />
        </Pressable>
      )}
      {iconRight && iconRight !== "clear" && (
        <Icon name={iconRight} size={sized.icon} color={iconColor} />
      )}
    </Field>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "center", gap: SPACING["8"] },
  // Android TextInput 의 기본 여백을 지우고 칸 높이를 채워 어디를 눌러도 초점이 온다
  input: { flex: 1, alignSelf: "stretch", padding: 0 },
});
