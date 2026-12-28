import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  GestureDetector,
  type PanGestureConfig,
  ScrollView,
  usePanGesture,
} from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RADIUS, SPACING, TYPOGRAPHY } from "../../constants/theme";
import { resolveWindowLayout } from "../../layout/windowLayout";
import { useReduceMotion } from "../../lib/useReduceMotion";
import { themed } from "../../theme/themed";
import { type BottomSheetAction, MOTION } from "../bottom-sheet/BottomSheet";
import { useSheetScroll } from "../bottom-sheet/useSheetScroll";
import { Button } from "../button/Button";
import { Icon } from "../icon/Icon";
import { type SheetStop, releaseStop, sheetStops } from "./sheetStops";

export type QuizResult = "correct" | "wrong";

export interface QuizSheetProps {
  // 피그마 State. 보조 버튼 (해설 보기), 끌기, 막 누름, 뒤로가기가 onExpandedChange 를 부른다. 쓰는 쪽이 값을 바꾼다
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  // 피그마 Result 와 Show Result. 없으면 결과 줄을 그리지 않는다 (실전 모의고사 응시 중)
  result?: QuizResult;
  // 피그마 접힘의 Content 슬롯 (Show Content). 응시 현황 같은 한 줄
  summary?: string;
  // 피그마 펼침의 Content 슬롯. Quiz / Explanation 을 넣는다. 길면 시트 안에서 스크롤된다
  children?: ReactNode;
  // 피그마 Show Handle. 끄면 손잡이 자리는 남고 끌기가 없다 (온보딩 체험)
  handle?: boolean;
  // 피그마 Primary 와 Secondary Button
  actions: { primary: BottomSheetAction; secondary?: BottomSheetAction };
  // 접힌 시트의 잰 높이 (아래 Safe Area 포함). 쓰는 쪽 본문이 시트 밑에 가리지 않게 아래 여백으로 쓴다
  onCollapsedLayout?: (height: number) => void;
}

const RESULT = {
  correct: { icon: "circle-check", label: "정답이에요" },
  wrong: { icon: "circle-x", label: "틀렸어요" },
} as const;

// Bottom Sheet 와 같은 끌기 문턱. Android ViewConfiguration 의 touch slop 8dp
const DRAG_SLOP = SPACING["8"];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// 높이, 끌기, 막 누름, 뒤로가기. 시트는 Modal 이 아니라 쓰는 쪽 화면 위에 겹친다. 접힘에서 뒤의 보기를 누를 수 있어야 해서다
function useQuizSheet(
  expanded: boolean,
  onExpandedChange: (expanded: boolean) => void,
  handle: boolean,
  onCollapsedLayout: ((height: number) => void) | undefined,
) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  // 겹친 자리의 크기와 접힌 시트의 잰 높이. 둘 다 재야 시트를 그린다
  const [stage, setStage] = useState<{ width: number; height: number } | null>(null);
  const [collapsed, setCollapsed] = useState<number | null>(null);
  const stops = useMemo(
    () => (stage && collapsed !== null ? sheetStops(stage, collapsed, insets.top) : null),
    [stage, collapsed, insets.top],
  );

  const [stop, setStop] = useState<SheetStop>(expanded ? "half" : "collapsed");
  const [prevExpanded, setPrevExpanded] = useState(expanded);
  if (expanded !== prevExpanded) {
    setPrevExpanded(expanded);
    setStop(expanded ? "half" : "collapsed");
  }
  const [dragging, setDragging] = useState(false);

  const target = stops ? stops[stop] : 0;
  const [height] = useState(() => new Animated.Value(0));
  // 처음 그릴 때와 동작 줄이기에서는 끝 값으로 만든 새 값을 그린다. 시트 높이와 막 색이 한 커밋에 바뀐다 (useCheckMotion 과 같은 까닭)
  const still = useMemo(() => new Animated.Value(target), [target]);
  const [placed, setPlaced] = useState(false);
  const ready = stops !== null;
  useEffect(() => {
    if (!ready || dragging) return;
    if (reduceMotion || !placed) {
      // 끌기를 시작하면 height 를 그린다. 그때 이어지도록 맞춰 둔다
      height.setValue(target);
      setPlaced(true);
      return;
    }
    // 자리 옮김은 Bottom Sheet 의 올라옴과 같은 Compose defaultSpatialSpec spring(0.9, 700). 높이는 native driver 가 받지 않아 JS 로 돈다
    Animated.spring(height, { toValue: target, ...MOTION.open, useNativeDriver: false }).start();
  }, [ready, target, dragging, reduceMotion, placed, height]);
  const live = dragging || (placed && !reduceMotion) ? height : still;

  // pan 콜백은 한 번 만들고 바뀌는 값은 여기서 읽는다
  const latest = useRef({ stops, stop, expanded, onExpandedChange });
  useEffect(() => {
    latest.current = { stops, stop, expanded, onExpandedChange };
  });
  const scroll = useSheetScroll();
  // 시트가 끌기를 가져간 때의 translationY. null 이면 아직 해설 스크롤 몫이다
  const taken = useRef<number | null>(null);
  const start = useRef(0);
  const [panConfig] = useState<PanGestureConfig>(() => {
    const settle = (to: SheetStop) => {
      setDragging(false);
      setStop(to);
      const open = to !== "collapsed";
      setPrevExpanded(open);
      if (open !== latest.current.expanded) latest.current.onExpandedChange(open);
    };
    const heightAt = (dy: number) => {
      const s = latest.current.stops;
      return s ? clamp(start.current - dy, s.collapsed, s.full) : 0;
    };
    return {
      // 콜백이 RN Animated 값을 JS 에서 옮긴다
      disableReanimated: true,
      activeOffsetY: [-DRAG_SLOP, DRAG_SLOP],
      onUpdate: (e) => {
        const { stops: s, stop: at } = latest.current;
        if (!s) return;
        if (taken.current === null) {
          // 최대가 아니면 올리는 끌기는 해설 스크롤보다 시트 펼침이 먼저다
          if (!scroll.takes(e.changeY, s[at] < s.full)) return;
          taken.current = e.translationY;
          scroll.lock(true);
          height.stopAnimation((value) => {
            start.current = value;
          });
          setDragging(true);
        }
        height.setValue(heightAt(e.translationY - taken.current));
      },
      onDeactivate: (e) => {
        const { stops: s, stop: from } = latest.current;
        if (taken.current === null || !s) return;
        // RNGH 의 속도는 초당이고 아래가 + 다. releaseStop 은 위가 + 다
        if (e.canceled) settle(from);
        else settle(releaseStop(s, from, heightAt(e.translationY - taken.current), -e.velocityY));
      },
      onFinalize: () => {
        taken.current = null;
        scroll.lock(false);
      },
    };
  });
  const pan = usePanGesture(
    useMemo(() => ({ ...panConfig, enabled: handle && ready }), [panConfig, handle, ready]),
  );

  // Android 뒤로가기는 펼친 시트를 먼저 접는다
  useEffect(() => {
    if (!expanded) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      latest.current.onExpandedChange(false);
      return true;
    });
    return () => sub.remove();
  }, [expanded]);

  // 접힘 내용 (결과 줄) 과 펼침 내용 (해설) 이 바뀌면 새 내용이 나타난다. 새 값은 바뀐 내용과 한 커밋에 간다
  const open = stop !== "collapsed" || dragging;
  const [shownOpen, setShownOpen] = useState(open);
  const [fade, setFade] = useState(() => new Animated.Value(1));
  if (open !== shownOpen) {
    setShownOpen(open);
    setFade(new Animated.Value(reduceMotion ? 1 : 0));
  }
  useEffect(() => {
    // 나타남은 Compose MotionScheme 의 defaultEffectsSpec spring(1, 1600). Bottom Sheet 의 막과 같은 값이다
    Animated.spring(fade, { toValue: 1, ...MOTION.scrim, useNativeDriver: true }).start();
  }, [fade]);

  const handlers = {
    stage: {
      onLayout: (e: LayoutChangeEvent) =>
        setStage({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height }),
    },
    measure: {
      onLayout: (e: LayoutChangeEvent) => {
        setCollapsed(e.nativeEvent.layout.height);
        onCollapsedLayout?.(e.nativeEvent.layout.height);
      },
    },
    sheet: scroll.sheet,
    scroll: { ...scroll.scroll, simultaneousWith: pan },
  };
  // 피그마 공통 규칙: 한 줄 모양은 가로이고 높이가 낮을 때만. 넓은 화면은 본문과 같은 폭으로 가운데에 둔다.
  // 창이 아니라 겹친 자리 크기로 고른다. Storybook 의 폰 틀 안에서도 기기와 같게 놓인다
  const layout = stage ? resolveWindowLayout(stage.width, stage.height) : null;
  const landscape = layout?.lowLandscape ?? false;
  const side = stage && layout?.contentMax ? Math.max(0, (stage.width - layout.contentMax) / 2) : 0;
  return { stops, stop, open, live, fade, landscape, side, pan, handlers };
}

const useTones = themed((c) => ({
  // 막은 접힘에서 없고, 펼침 (화면 반) 에서 dimmer/weak, 최대에서 dimmer/normal 이다
  scrim: { clear: "transparent", weak: c.dimmer.weak, normal: c.dimmer.normal },
  result: { correct: c.status.positive.normal, wrong: c.status.negative.normal },
  resultLabel: StyleSheet.create({
    correct: { color: c.status.positive.normal },
    wrong: { color: c.status.negative.normal },
  }),
  ...StyleSheet.create({
    // 피그마 면: background/elevated 에 shadow/sheet (0 −4 24, shadow/key). 다크의 shadow/key 는 투명이다
    sheet: {
      backgroundColor: c.background.elevated,
      boxShadow: [
        { offsetX: 0, offsetY: -SPACING["4"], blurRadius: SPACING["24"], color: c.shadow.key },
      ],
    },
    grabber: { backgroundColor: c.fill.border },
    summary: { color: c.gray.alternative },
  }),
}));

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ActionsProps {
  actions: QuizSheetProps["actions"];
  // 피그마 Orientation. 세로는 XLarge 56, 가로는 Large 48
  size: "xlarge" | "large";
  // 주요 버튼이 남은 폭을 채운다. 가로 접힘에서만 글자 폭이다
  fill: boolean;
}

function Actions({ actions, size, fill }: ActionsProps) {
  return (
    <View style={styles.actions}>
      {actions.secondary && (
        <Button
          variant="outlined"
          color="assistive"
          size={size}
          label={actions.secondary.label}
          onPress={actions.secondary.onPress}
        />
      )}
      <View style={fill && styles.fill}>
        <Button size={size} label={actions.primary.label} onPress={actions.primary.onPress} />
      </View>
    </View>
  );
}

// 피그마 Quiz/Bottom Sheet (393:2101). 쓰는 쪽 화면의 마지막 자식으로 둔다. 화면 전체에 겹쳐 아래에 붙는다
export function QuizSheet({
  expanded,
  onExpandedChange,
  result,
  summary,
  children,
  handle = true,
  actions,
  onCollapsedLayout,
}: QuizSheetProps) {
  const t = useTones();
  const insets = useSafeAreaInsets();
  const { stops, stop, open, live, fade, landscape, side, pan, handlers } = useQuizSheet(
    expanded,
    onExpandedChange,
    handle,
    onCollapsedLayout,
  );
  // 피그마 여백: 좌우 20, 기기 Safe Area 가 더 크면 그 값. 아래에 Safe Area 를 붙인다. 가운데에 놓이면 바깥 자리만큼 Safe Area 를 덜 피한다
  const frame = useMemo(
    () =>
      StyleSheet.create({
        sheet: {
          left: side,
          right: side,
          paddingLeft: Math.max(SPACING["20"], insets.left - side),
          paddingRight: Math.max(SPACING["20"], insets.right - side),
          paddingBottom: SPACING["16"] + insets.bottom,
        },
      }),
    [insets, side],
  );
  const moving = useMemo(() => {
    if (!stops) return null;
    const twoStep = stops.half < stops.full;
    return {
      scrim: {
        backgroundColor: live.interpolate({
          inputRange: twoStep
            ? [stops.collapsed, stops.half, stops.full]
            : [stops.collapsed, stops.full],
          outputRange: twoStep
            ? [t.scrim.clear, t.scrim.weak, t.scrim.normal]
            : [t.scrim.clear, t.scrim.normal],
          extrapolate: "clamp",
        }),
      },
      // 용수철이 최대를 살짝 넘어도 시트가 화면 위로 넘치지 않는다
      sheet: {
        height: live.interpolate({
          inputRange: [stops.collapsed, stops.full],
          outputRange: [stops.collapsed, stops.full],
          extrapolate: "clamp",
        }),
      },
    };
  }, [stops, live, t]);

  const grabber = (
    <View aria-hidden style={styles.handle}>
      <View style={[styles.grabber, handle && t.grabber]} />
    </View>
  );
  const resultRow = result && (
    <View style={styles.result}>
      <Icon name={RESULT[result].icon} color={t.result[result]} />
      <Text style={[styles.resultLabel, t.resultLabel[result]]}>{RESULT[result].label}</Text>
    </View>
  );
  const summaryText = summary !== undefined && (
    <Text style={[styles.summary, t.summary]}>{summary}</Text>
  );
  // 피그마 Landscape 접힘은 결과, 내용, 버튼이 한 줄이다
  const collapsedBlock = landscape ? (
    <View style={styles.inline}>
      <View style={styles.inlineText}>
        {resultRow}
        {summaryText}
      </View>
      <Actions actions={actions} size="large" fill={false} />
    </View>
  ) : (
    <View style={styles.block}>
      {resultRow}
      {summaryText}
      <Actions actions={actions} size="xlarge" fill />
    </View>
  );

  return (
    <View {...handlers.stage} style={styles.stage}>
      {moving && (
        <AnimatedPressable
          accessibilityRole="button"
          accessibilityLabel="시트 접기"
          aria-hidden={stop === "collapsed"}
          onPress={() => onExpandedChange(false)}
          style={[StyleSheet.absoluteFill, moving.scrim, stop === "collapsed" && styles.inert]}
        />
      )}
      {/* 접힌 높이를 재는 보이지 않는 사본. 결과, 내용, 방향이 바뀌면 다시 잰다 */}
      <View
        {...handlers.measure}
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.sheet, styles.docked, frame.sheet, styles.measure]}
      >
        {grabber}
        {collapsedBlock}
      </View>
      {moving && (
        <GestureDetector gesture={pan}>
          <Animated.View
            {...handlers.sheet}
            style={[styles.sheet, t.sheet, styles.docked, frame.sheet, moving.sheet]}
          >
            {grabber}
            {/* 높이가 바뀌는 동안 접힘 내용은 바닥에 붙어 버튼이 제자리에 있다 */}
            <Animated.View style={[styles.body, { opacity: fade }]}>
              {open ? (
                <View style={styles.expanded}>
                  <ScrollView {...handlers.scroll} style={styles.scroll}>
                    {children}
                  </ScrollView>
                  <Actions actions={actions} size={landscape ? "large" : "xlarge"} fill />
                </View>
              ) : (
                collapsedBlock
              )}
            </Animated.View>
          </Animated.View>
        </GestureDetector>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { ...StyleSheet.absoluteFill, pointerEvents: "box-none" },
  inert: { pointerEvents: "none" },
  // 피그마 위쪽 모서리만 radius/xl, 위 12, 칸 사이 16
  sheet: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingTop: SPACING["12"],
    gap: SPACING["16"],
  },
  docked: { position: "absolute", left: 0, right: 0, bottom: 0 },
  measure: { opacity: 0, pointerEvents: "none" },
  handle: { alignItems: "center" },
  // 피그마 36 x 4 = (32 + 4) x 4
  grabber: { width: SPACING["32"] + SPACING["4"], height: SPACING["4"], borderRadius: RADIUS.full },
  body: { flex: 1, justifyContent: "flex-end" },
  block: { gap: SPACING["16"] },
  inline: { flexDirection: "row", alignItems: "center", gap: SPACING["12"] },
  inlineText: { flex: 1, flexDirection: "row", alignItems: "center", gap: SPACING["12"] },
  expanded: { flex: 1, gap: SPACING["16"] },
  scroll: { flex: 1 },
  result: { flexDirection: "row", alignItems: "center", gap: SPACING["8"] },
  resultLabel: TYPOGRAPHY["text-1md"].semibold,
  summary: TYPOGRAPHY["text-2sm"].medium,
  actions: { flexDirection: "row", alignItems: "center", gap: SPACING["8"] },
  fill: { flex: 1 },
});
