// react-native 를 import 하지 않는다. vitest 가 이 파일을 본다

// 피그마 Size. Medium 은 패널과 팝업, Large 는 화면에 칸이 하나뿐일 때
export type FieldSize = "medium" | "large";

// 피그마 State. Select 의 Open 은 focus 와 같은 모양이다
export type FieldState = "default" | "focus" | "error" | "disabled";

// 라벨을 숨기면 (피그마 Show Label 끔) 스크린 리더가 읽을 이름을 따로 받는다
export type FieldLabel =
  | { label: string; accessibilityLabel?: string }
  | { label?: undefined; accessibilityLabel: string };

// Textfield, Textarea, Select 가 같이 받는 것. error 글이 있으면 help 자리에 빨간 글로 뜬다
export type FieldCommonProps = FieldLabel & {
  size?: FieldSize;
  help?: string;
  error?: string;
  disabled?: boolean;
};

// 피그마에 Error 와 Focus 가 겹친 조합이 없다. 입력 중에 글자 수를 넘으면 빨간 테두리라 (Textarea 오류 설명) 오류가 이긴다
export function fieldState(s: { disabled: boolean; error: boolean; focused: boolean }): FieldState {
  if (s.disabled) return "disabled";
  if (s.error) return "error";
  return s.focused ? "focus" : "default";
}

// 테두리 색 자리. 움직이는 값 하나를 이 자리로 보내 색을 섞는다. 비활성 테두리는 기본과 같은 색이다
export const BORDER_STEP: Record<FieldState, 0 | 1 | 2> = {
  default: 0,
  disabled: 0,
  focus: 1,
  error: 2,
};

const withCommas = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// 피그마 Count "0/2,000". 길이는 JS 문자열 길이 (UTF-16) 로 RN maxLength 와 같은 단위다
export function countLabel(length: number, max: number): string {
  return `${withCommas(length)}/${withCommas(max)}`;
}
