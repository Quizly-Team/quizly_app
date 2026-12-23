import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { TOUCH_MIN } from "../../layout/touchSlop";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { Icon, type IconName } from "../icon/Icon";
import { centeredScrollX, type TabRect } from "./tabScroll";

export type TabBarSize = "large" | "medium";

// 피그마 Layout. fill 은 폭을 똑같이 나눠 꽉 채우고, hug 는 왼쪽부터 놓고 넘치면 옆으로 넘긴다
export type TabBarLayout = "fill" | "hug";

interface TabItemBase {
  key: string;
  label: string;
  // 피그마 Notification. 이름 옆 빨간 점
  notification?: boolean;
  disabled?: boolean;
}

type TabItem = TabItemBase & { icon?: IconName };

// 피그마는 탭 최소 2개이고, 아이콘은 한 묶음 안에서 모두 켜거나 모두 끈다
type AtLeastTwo<T> = readonly [T, T, ...T[]];
export type TabItems =
  | AtLeastTwo<TabItemBase & { icon: IconName }>
  | AtLeastTwo<TabItemBase & { icon?: undefined }>;

export interface TabBarProps {
  items: TabItems;
  // 고른 탭의 key. 다음 값은 쓰는 쪽이 정한다
  value: string;
  onChange: (key: string) => void;
  size?: TabBarSize;
  layout?: TabBarLayout;
}

// Material Components TabLayout 의 밑줄 움직임. 250ms 는 mtrl_tab_indicator_anim_duration_ms, 곡선은 FAST_OUT_SLOW_IN_INTERPOLATOR 다. 양 끝을 같은 비율로 옮겨 (tabIndicatorAnimationMode linear) 폭도 같이 바뀐다
const MOTION = { duration: 250, easing: Easing.bezier(0.4, 0, 0.2, 1) };

// 알림 점은 글자가 없어 스크린 리더에는 이름 뒤에 붙여 읽힌다
const NOTIFICATION_LABEL = "새 내용 있음";

type Tone = "normal" | "pressed" | "selected" | "disabled";

// 같은 hex 의 토큰이 여럿이면 다크 값까지 보고 골랐다 (docs/ai/plan/72.md)
const useTones = themed((c) => {
  const fg = {
    normal: c.gray.alternative,
    pressed: c.gray.neutral,
    selected: c.gray.normal,
    disabled: c.gray.disable,
  };
  return {
    fg,
    label: StyleSheet.create({
      normal: { color: fg.normal },
      pressed: { color: fg.pressed },
      selected: { color: fg.selected },
      disabled: { color: fg.disabled },
    }),
    ...StyleSheet.create({
      pressed: { backgroundColor: c.interaction.neutral.pressed },
      dot: { backgroundColor: c.status.negative.normal },
      dotDisabled: { backgroundColor: c.gray.disable },
      indicator: { backgroundColor: c.gray.normal },
      indicatorDisabled: { backgroundColor: c.gray.disable },
      line: { backgroundColor: c.line.normal },
    }),
  };
});

// 글자 박스라 피그마 높이를 minHeight 로 둔다. 글자를 키우면 탭이 같이 커진다
const SIZES = {
  // 52 = 48 + 4, 글자 18
  large: {
    icon: 24,
    ...StyleSheet.create({
      item: { minHeight: SPACING["48"] + SPACING["4"] },
      normal: TYPOGRAPHY["text-1md"].medium,
      selected: TYPOGRAPHY["text-1md"].semibold,
    }),
  },
  // 48, 글자 16
  medium: {
    icon: 20,
    ...StyleSheet.create({
      item: { minHeight: SPACING["48"] },
      normal: TYPOGRAPHY["text-1rg"].medium,
      selected: TYPOGRAPHY["text-1rg"].semibold,
    }),
  },
} as const;

// 밑줄의 왼쪽 끝과 폭. 처음 잰 자리와 동작 줄이기는 끝 값으로 만든 새 값을 렌더에 실어 둘을 한 커밋에 그린다.
// 보이는 값을 setValue 로 바꾸면 left 와 width 가 따로 커밋되어 Android 가 사이 모양을 한 프레임 그린다 (src/shared/lib/useCheckMotion.ts 와 같다)
function useIndicator(target: TabRect | undefined, reduceMotion: boolean) {
  const [moving] = useState(() => new Animated.ValueXY());
  const [isPlaced, setIsPlaced] = useState(false);
  const still = useMemo(
    () => target && new Animated.ValueXY({ x: target.x, y: target.width }),
    [target],
  );
  useEffect(() => {
    if (!target) return;
    const to = { x: target.x, y: target.width };
    if (reduceMotion || !isPlaced) {
      // 지금 보이는 것은 still 이다. 동작 줄이기가 꺼지면 이 값이 이어 받는다
      moving.setValue(to);
      setIsPlaced(true);
      return;
    }
    // 새 timing 은 도는 timing 을 멈추고 지금 자리에서 잇는다. 폭은 native driver 가 받지 않는다
    Animated.timing(moving, { toValue: to, ...MOTION, useNativeDriver: false }).start();
  }, [target, reduceMotion, isPlaced, moving]);
  const pos = reduceMotion || !isPlaced ? still : moving;
  return useMemo(() => pos && { left: pos.x, width: pos.y }, [pos]);
}

export function TabBar({ items, value, onChange, size = "large", layout = "fill" }: TabBarProps) {
  const t = useTones();
  const sized = SIZES[size];
  const isHug = layout === "hug";
  const list: readonly TabItem[] = items;
  const current = list.find((item) => item.key === value);
  const [rects, setRects] = useState<Record<string, TabRect>>({});
  const target = current && rects[current.key];
  const reduceMotion = useReduceMotion();
  const indicator = useIndicator(target, reduceMotion);

  // 넘치는 줄은 고른 탭이 보이게 가운데로 옮긴다. 처음 자리는 움직이지 않는다 (TabLayout 이 놓이기 전에는 바로 옮긴다)
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [viewport, setViewport] = useState(0);
  const [content, setContent] = useState(0);
  const isFirstScroll = useRef(true);
  useEffect(() => {
    if (!isHug || !target || viewport === 0) return;
    scrollRef.current?.scrollTo({
      x: centeredScrollX(target, viewport, content),
      animated: !reduceMotion && !isFirstScroll.current,
    });
    isFirstScroll.current = false;
  }, [isHug, target, viewport, content, reduceMotion]);

  const measure = (key: string) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    setRects((prev) =>
      prev[key]?.x === x && prev[key]?.width === width ? prev : { ...prev, [key]: { x, width } },
    );
  };

  const row = (
    <View accessibilityRole="tablist" style={[styles.row, isHug && styles.hugRow]}>
      {list.map((item) => {
        const isSelected = item.key === value;
        const isDisabled = item.disabled ?? false;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected, disabled: isDisabled }}
            accessibilityLabel={
              item.notification ? `${item.label}, ${NOTIFICATION_LABEL}` : undefined
            }
            disabled={isDisabled}
            onPress={() => {
              if (!isSelected) onChange(item.key);
            }}
            onLayout={measure(item.key)}
            style={({ pressed }) => [
              styles.item,
              sized.item,
              !isHug && styles.fillItem,
              pressed && t.pressed,
            ]}
          >
            {({ pressed }) => {
              const tone: Tone = isDisabled
                ? "disabled"
                : isSelected
                  ? "selected"
                  : pressed
                    ? "pressed"
                    : "normal";
              return (
                <>
                  {item.icon && <Icon name={item.icon} size={sized.icon} color={t.fg[tone]} />}
                  <Text style={[isSelected ? sized.selected : sized.normal, t.label[tone]]}>
                    {item.label}
                  </Text>
                  {item.notification && (
                    <View style={[styles.dot, isDisabled ? t.dotDisabled : t.dot]} />
                  )}
                </>
              );
            }}
          </Pressable>
        );
      })}
      {/* value 가 어느 탭도 아니면 밑줄을 그리지 않는다 */}
      {target && indicator && (
        <Animated.View
          style={[
            styles.indicator,
            current?.disabled ? t.indicatorDisabled : t.indicator,
            indicator,
          ]}
        />
      )}
    </View>
  );

  return (
    <View>
      <View style={[styles.line, t.line]} />
      {isHug ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          onLayout={(e) => setViewport(e.nativeEvent.layout.width)}
          onContentSizeChange={(width) => setContent(width)}
        >
          {row}
        </ScrollView>
      ) : (
        row
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  // 피그마 Hug 의 탭 사이 4. Fill 은 사이가 없다
  hugRow: { gap: SPACING["4"] },
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING["4"],
    paddingHorizontal: SPACING["16"],
    minWidth: TOUCH_MIN,
    borderRadius: RADIUS.sm,
  },
  fillItem: { flex: 1 },
  // 피그마 알림 점 6 = 4 + 2
  dot: {
    width: SPACING["4"] + SPACING["2"],
    height: SPACING["4"] + SPACING["2"],
    borderRadius: RADIUS.full,
  },
  // 고른 탭의 폭만큼 바닥에 붙은 막대 2. 아래 선 위에 겹친다
  indicator: {
    position: "absolute",
    bottom: 0,
    height: SPACING["2"],
    borderRadius: RADIUS.full,
    pointerEvents: "none",
  },
  // 피그마 선 두께 1. 두께 토큰이 없다. 넘겨도 선은 줄 폭에 남는다
  line: { position: "absolute", left: 0, right: 0, bottom: 0, height: 1 },
});
