import { useRef, useState } from "react";
import {
  type HostInstance,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  type TextStyle,
} from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { themed } from "../../theme/themed";
import { Icon, type IconName } from "../icon/Icon";
import { Menu } from "../menu/Menu";
import { type FieldCommonProps, fieldState } from "./fieldState";
import { Field } from "./Field";

// 피그마 Select/Option 한 줄. Icon Left 는 한 목록 안에서 모두 주거나 모두 뺀다
export interface SelectOption<T extends string> {
  value: T;
  label: string;
  icon?: IconName;
  disabled?: boolean;
}

export type SelectProps<T extends string> = FieldCommonProps & {
  options: readonly SelectOption<T>[];
  // 고른 값. 아직 안 골랐으면 null 이고 placeholder 가 보인다
  value: T | null;
  onChange: (value: T) => void;
  // 피그마 Value 기본값 "선택해 주세요"
  placeholder: string;
};

// 피그마 Select/Menu "항목이 많으면 안에서 스크롤". 몇 줄까지인지는 없어 다섯 줄 반을 보인다. 반 줄이 더 있음을 알린다
const VISIBLE_ROWS = 5.5;

// 피그마 #222222 글과 옵션, #777777 안내 문구와 화살표, #B7B7B7 비활성, 초록 체크, 눌림 rgba(17,17,17,0.14). Hover 는 터치 기기에 없어 옮기지 않았다
const useTones = themed((c) => ({
  arrow: c.gray.alternative,
  check: c.primary.normal,
  optionIcon: c.gray.normal,
  disabled: c.gray.disable,
  ...StyleSheet.create({
    value: { color: c.gray.normal },
    placeholder: { color: c.gray.alternative },
    disabledValue: { color: c.gray.disable },
    pressed: { backgroundColor: c.interaction.neutral.pressed },
  }),
}));

const sized = (o: {
  height: number;
  paddingHorizontal: number;
  icon: 20 | 24;
  font: { regular: TextStyle; medium: TextStyle };
  optionRadius: number;
}) => ({
  icon: o.icon,
  ...StyleSheet.create({
    list: { maxHeight: o.height * VISIBLE_ROWS },
    box: { minHeight: o.height, paddingHorizontal: o.paddingHorizontal },
    value: o.font.regular,
    option: {
      minHeight: o.height,
      paddingHorizontal: o.paddingHorizontal,
      borderRadius: o.optionRadius,
    },
    selected: o.font.medium,
  }),
});

// 칸과 옵션 줄 높이가 같다. 옵션 줄 48 과 56 은 iOS 44, Android 48 하한 이상이라 hitSlop 이 필요 없다
const SIZES = {
  // 피그마 높이 48, 좌우 16, 아이콘 20, 글자 16, 옵션 라운드 8
  medium: sized({
    height: SPACING["48"],
    paddingHorizontal: SPACING["16"],
    icon: 20,
    font: TYPOGRAPHY["text-1rg"],
    optionRadius: RADIUS.sm,
  }),
  // 피그마 높이 56 = 48 + 8, 좌우 20, 아이콘 24, 글자 18, 옵션 라운드 12
  large: sized({
    height: SPACING["48"] + SPACING["8"],
    paddingHorizontal: SPACING["20"],
    icon: 24,
    font: TYPOGRAPHY["text-1md"],
    optionRadius: RADIUS.md,
  }),
};

export function Select<T extends string>({
  options,
  value,
  onChange,
  placeholder,
  label,
  accessibilityLabel,
  help,
  error,
  size = "medium",
  disabled = false,
}: SelectProps<T>) {
  const t = useTones();
  const sz = SIZES[size];
  const boxRef = useRef<HostInstance | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [width, setWidth] = useState<number | undefined>(undefined);
  const selected = options.find((o) => o.value === value);
  const state = fieldState({ disabled, error: error !== undefined, focused: isOpen });
  const close = () => setIsOpen(false);
  // Menu 는 Pressable 밖에 둔다. 안에 두면 판의 빈 곳을 누른 것이 React 트리를 따라 칸의 onPress 로 올라온다
  return (
    <>
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityValue={{ text: selected?.label ?? placeholder }}
        // 오류 글이나 도움말을 칸과 함께 읽는다
        accessibilityHint={error ?? help}
        accessibilityState={{ disabled, expanded: isOpen }}
        disabled={disabled}
        onPress={() => setIsOpen(true)}
        // Menu 를 칸 폭에 맞춘다. 라벨과 도움말이 위아래로 쌓여 칸 폭이 이 폭이다
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        <Field
          size={size}
          state={state}
          label={label}
          help={error ?? help}
          boxRef={boxRef}
          boxStyle={[styles.box, sz.box]}
        >
          <Text
            numberOfLines={1}
            style={[
              styles.fill,
              sz.value,
              disabled ? t.disabledValue : selected ? t.value : t.placeholder,
            ]}
          >
            {selected?.label ?? placeholder}
          </Text>
          <Icon
            name={isOpen ? "chevron-up" : "chevron-down"}
            size={sz.icon}
            color={disabled ? t.disabled : t.arrow}
          />
        </Field>
      </Pressable>
      <Menu visible={isOpen} anchorRef={boxRef} onClose={close} width={width}>
        <ScrollView style={sz.list}>
          {options.map((o) => {
            const isSelected = o.value === value;
            const fg = o.disabled ? t.disabled : t.optionIcon;
            return (
              <Pressable
                key={o.value}
                accessibilityRole="menuitem"
                accessibilityState={{ selected: isSelected, disabled: o.disabled }}
                disabled={o.disabled}
                onPress={() => {
                  onChange(o.value);
                  close();
                }}
                style={({ pressed }) => [styles.option, sz.option, pressed && t.pressed]}
              >
                {o.icon && <Icon name={o.icon} size={sz.icon} color={fg} />}
                <Text
                  style={[
                    styles.fill,
                    sz.value,
                    isSelected && sz.selected,
                    o.disabled ? t.disabledValue : t.value,
                  ]}
                >
                  {o.label}
                </Text>
                {isSelected && (
                  <Icon name="check" size={sz.icon} color={o.disabled ? t.disabled : t.check} />
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      </Menu>
    </>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "center", gap: SPACING["8"] },
  option: { flexDirection: "row", alignItems: "center", gap: SPACING["8"] },
  fill: { flex: 1 },
});
