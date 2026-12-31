import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AccessibilityInfo,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  clamp,
  Extrapolation,
  interpolate,
  makeMutable,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

import { Brand, FontFamily } from "@/constants/brand";
import { cityFigures } from "@/data/cities";
import type { City, Figure } from "@/data/types";
import { pct, usd } from "@/lib/format";
import { CAUTION_COPY, HIDDEN_COPY } from "@/lib/reliability";

const CARD_GAP = 152;
const COMPACT_GAP = 108;
const TOUCH_STEP = 64;
const COMPACT_TOUCH_STEP = 52;
const MOUSE_STEP = 120;
const SHORT_SWIPE_PX = 28;
const FLICK_VELOCITY = 420;
const LONG_DRAG_CARDS = 1.55;
const WINDOW = 3;
const POINTER_MOUSE = 2;

const wheelMotion = {
  position: makeMutable(0),
  dragStart: makeMutable(0),
  count: makeMutable(0),
  gap: makeMutable(CARD_GAP),
  dragStep: makeMutable(TOUCH_STEP),
  gestureLock: makeMutable(0),
  ignoreGesture: makeMutable(0),
  lastTouchAt: makeMutable(0),
  lastTranslationY: makeMutable(0),
};

function prefersReducedMotion() {
  if (Platform.OS === "web" && typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return false;
}

const DOTS = Array.from({ length: 48 }, (_, index) => ({
  x: 248 + (index % 8) * 14,
  y: 18 + Math.floor(index / 8) * 16,
}));

function formatFigure(figure: Figure): string {
  if (figure.value == null) return "Not shown";
  if (figure.kind === "dollars") return usd(figure.value);
  if (figure.kind === "percent") return pct(figure.value);
  return String(figure.value);
}

function wheelStats(city: City): { label: string; value: string; caution: boolean }[] {
  const figures = cityFigures(city);
  const preferred = [
    { key: "share", label: "Black residents" },
    { key: "npp", label: "Purchasing power" },
    { key: "home", label: "Black homeownership" },
  ];
  const fallback = ["income", "rent", "bachelors", "families", "rentBurden"];
  const used = new Set<string>();
  return preferred.map((item) => {
    const figure = figures[item.key];
    if (figure && figure.tier !== "hide" && figure.value != null) {
      used.add(item.key);
      return {
        label: item.label,
        value: formatFigure(figure),
        caution: figure.tier === "caution",
      };
    }
    const swapKey = fallback.find((key) => !used.has(key) && figures[key] && figures[key].tier !== "hide" && figures[key].value != null);
    if (!swapKey) return { label: item.label, value: "Not shown", caution: false };
    used.add(swapKey);
    const swap = figures[swapKey] as Figure;
    return {
      label: swap.label,
      value: formatFigure(swap),
      caution: swap.tier === "caution",
    };
  });
}

function shareLabel(city: City): string {
  const share = cityFigures(city).share;
  if (share.tier === "hide" || share.value == null) return "—";
  return pct(share.value) + (share.tier === "caution" ? " · caution" : "");
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path
        d="M7 3.5h10A1.5 1.5 0 0 1 18.5 5v16l-6.5-3.6L5.5 21V5A1.5 1.5 0 0 1 7 3.5Z"
        fill={filled ? Brand.white : "none"}
        stroke={Brand.white}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function MiniCard({ city }: { city: City }) {
  return (
    <View style={styles.mini}>
      <Text style={styles.miniName}>
        {city.name} <Text style={styles.miniState}>{city.state}</Text>
      </Text>
      <View>
        <Text style={styles.miniStat}>{shareLabel(city)}</Text>
        <Text style={styles.miniStatLabel}>Black residents</Text>
      </View>
    </View>
  );
}

function CenterCard({
  city,
  saved,
  compact,
  onSave,
  onOpen,
}: {
  city: City;
  saved: boolean;
  compact?: boolean;
  onSave: () => void;
  onOpen: () => void;
}) {
  const stats = wheelStats(city);
  return (
    <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={"View " + city.label} style={[styles.center, compact && styles.centerCompact]}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 360 280" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="wheelGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={Brand.cobalt} />
            <Stop offset="1" stopColor={Brand.cobaltDeep} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="360" height="280" rx="24" fill="url(#wheelGrad)" />
        {DOTS.map((dot) => (
          <Circle key={dot.x + "-" + dot.y} cx={dot.x} cy={dot.y} r="2.1" fill="rgba(255,255,255,0.22)" />
        ))}
      </Svg>
      <View style={styles.centerTop}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{city.region}</Text>
        </View>
        <Pressable
          onPress={onSave}
          accessibilityRole="button"
          accessibilityLabel={saved ? "Remove " + city.label + " from saved" : "Save " + city.label}
          style={styles.bookmark}
        >
          <BookmarkIcon filled={saved} />
        </Pressable>
      </View>
      <Text style={[styles.cityName, compact && styles.cityNameCompact]}>{city.name}</Text>
      <Text style={styles.stateName}>{city.stateName}</Text>
      <View style={styles.stats}>
        {stats.map((stat) => (
          <View key={stat.label} style={styles.stat}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
            {stat.caution ? <Text style={styles.caution}>{CAUTION_COPY}</Text> : null}
            {stat.value === "Not shown" ? <Text style={styles.caution}>{HIDDEN_COPY}</Text> : null}
          </View>
        ))}
      </View>
      <View style={styles.viewBtn}>
        <Text style={styles.viewBtnText}>View {city.name} →</Text>
      </View>
    </Pressable>
  );
}

function WheelSlot({
  city,
  cityIndex,
  position,
  active,
  saved,
  compact,
  onSave,
  onOpen,
}: {
  city: City;
  cityIndex: number;
  position: SharedValue<number>;
  active: boolean;
  saved: boolean;
  compact?: boolean;
  onSave: () => void;
  onOpen: () => void;
}) {
  const animatedStyle = useAnimatedStyle(() => {
    const offset = cityIndex - position.value;
    const distance = Math.abs(offset);
    return {
      opacity: interpolate(distance, [0, 1, 2.3], [1, 0.94, 0.28], Extrapolation.CLAMP),
      zIndex: 30 - Math.round(distance * 4),
      transform: [
        { perspective: 980 },
        { translateY: offset * wheelMotion.gap.value },
        { rotateX: interpolate(offset, [-2, 0, 2], [42, 0, -42], Extrapolation.CLAMP) + "deg" },
        { scale: interpolate(distance, [0, 2], [1, 0.84], Extrapolation.CLAMP) },
      ],
    };
  });

  return (
    <Animated.View pointerEvents={active ? "auto" : "none"} style={[styles.slot, animatedStyle]}>
      {active ? <CenterCard city={city} saved={saved} compact={compact} onSave={onSave} onOpen={onOpen} /> : <MiniCard city={city} />}
    </Animated.View>
  );
}

export function CityWheel({
  cities,
  selectedId,
  regionLabel,
  savedIds,
  onSelect,
  onSave,
  onOpen,
  compact = false,
}: {
  cities: City[];
  selectedId: string;
  regionLabel: string;
  savedIds: string[];
  onSelect: (id: string) => void;
  onSave: (id: string) => void;
  onOpen: (id: string) => void;
  compact?: boolean;
}) {
  const [reduceMotion, setReduceMotion] = useState(prefersReducedMotion);
  const index = Math.max(0, cities.findIndex((city) => city.id === selectedId));
  const [windowIndex, setWindowIndex] = useState(index);
  const position = wheelMotion.position;

  const selectIndex = useCallback(
    (next: number) => {
      const city = cities[next];
      if (city) onSelect(city.id);
    },
    [cities, onSelect],
  );

  useEffect(() => {
    wheelMotion.count.value = cities.length;
    wheelMotion.gap.value = compact ? COMPACT_GAP : CARD_GAP;
    const touchPrimary =
      Platform.OS !== "web" ||
      (typeof window !== "undefined" && (window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0));
    wheelMotion.dragStep.value = touchPrimary ? (compact ? COMPACT_TOUCH_STEP : TOUCH_STEP) : MOUSE_STEP;
    wheelMotion.position.value = withTiming(index, { duration: reduceMotion ? 0 : 280 });
  }, [cities.length, compact, index, reduceMotion]);

  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (!cancelled) setReduceMotion(enabled);
      })
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    const media =
      Platform.OS === "web" && typeof window !== "undefined"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    const onMedia = () => {
      if (media) setReduceMotion(media.matches);
    };
    if (media) {
      media.addEventListener("change", onMedia);
    }
    return () => {
      cancelled = true;
      sub.remove();
      media?.removeEventListener("change", onMedia);
    };
  }, []);

  useAnimatedReaction(
    () => Math.round(position.value),
    (next, previous) => {
      if (next !== previous) runOnJS(setWindowIndex)(next);
    },
  );

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        selectIndex(Math.min(cities.length - 1, index + 1));
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        selectIndex(Math.max(0, index - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cities.length, index, selectIndex]);

  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    failOffsetX: [-28, 28],
    onActivate: (event) => {
      const now = Date.now();
      const mouseAfterTouch = event.pointerType === POINTER_MOUSE && now - wheelMotion.lastTouchAt.value < 800;
      if (wheelMotion.gestureLock.value === 1 || mouseAfterTouch) {
        wheelMotion.ignoreGesture.value = 1;
        return;
      }
      wheelMotion.ignoreGesture.value = 0;
      wheelMotion.gestureLock.value = 1;
      wheelMotion.lastTranslationY.value = 0;
      if (event.pointerType !== POINTER_MOUSE) wheelMotion.lastTouchAt.value = now;
      wheelMotion.dragStart.value = Math.round(wheelMotion.position.value);
    },
    onUpdate: (event) => {
      if (wheelMotion.ignoreGesture.value === 1) return;
      if (event.translationY === wheelMotion.lastTranslationY.value) return;
      wheelMotion.lastTranslationY.value = event.translationY;
      const step = Math.max(1, wheelMotion.dragStep.value);
      wheelMotion.position.value = clamp(
        wheelMotion.dragStart.value - event.translationY / step,
        -0.35,
        Math.max(0, wheelMotion.count.value - 0.65),
      );
    },
    onDeactivate: (event) => {
      if (wheelMotion.ignoreGesture.value === 1) {
        wheelMotion.ignoreGesture.value = 0;
        return;
      }
      wheelMotion.gestureLock.value = 0;
      if (event.pointerType !== POINTER_MOUSE) wheelMotion.lastTouchAt.value = Date.now();
      const max = Math.max(0, wheelMotion.count.value - 1);
      const start = Math.round(clamp(wheelMotion.dragStart.value, 0, max));
      const dy = event.translationY;
      const step = Math.max(1, wheelMotion.dragStep.value);
      const draggedCards = Math.abs(dy) / step;
      let snapped = start;
      if (draggedCards >= LONG_DRAG_CARDS) {
        snapped = Math.round(clamp(start - dy / step, 0, max));
      } else {
        const flicked = Math.abs(event.velocityY) >= FLICK_VELOCITY;
        const swiped = Math.abs(dy) >= SHORT_SWIPE_PX;
        if (flicked || swiped) {
          const goingNext = dy < 0 || (Math.abs(dy) < SHORT_SWIPE_PX && event.velocityY < 0);
          snapped = clamp(start + (goingNext ? 1 : -1), 0, max);
        }
      }
      wheelMotion.position.value = withTiming(snapped, { duration: 220 });
      runOnJS(selectIndex)(snapped);
    },
  });

  const selected = cities[index] ?? cities[0];
  const nearby = useMemo(
    () =>
      cities
        .map((city, cityIndex) => ({ city, cityIndex }))
        .filter(
          (item) =>
            Math.abs(item.cityIndex - windowIndex) <= WINDOW || Math.abs(item.cityIndex - index) <= WINDOW,
        ),
    [cities, index, windowIndex],
  );

  const positionText =
    (selected ? index + 1 : 0) +
    " of " +
    cities.length +
    (regionLabel === "All" ? "" : " in the " + regionLabel);

  if (!selected) return <Text style={styles.empty}>No cities in this region.</Text>;

  if (reduceMotion) {
    return (
      <View style={styles.wrap}>
        <FlatList
          data={cities}
          keyExtractor={(item) => item.id}
          style={styles.flat}
          snapToInterval={84}
          decelerationRate="fast"
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                onSelect(item.id);
                onOpen(item.id);
              }}
              style={[styles.flatRow, item.id === selected.id && styles.flatOn]}
              accessibilityRole="button"
              accessibilityLabel={item.label}
            >
              <Text style={styles.flatName}>{item.label}</Text>
              <Text style={styles.flatMeta}>{item.region}</Text>
            </Pressable>
          )}
        />
        <Text style={styles.position} accessibilityLiveRegion="polite">
          {positionText}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.stageWrap}>
      <GestureDetector gesture={pan}>
        <Animated.View
          collapsable={false}
          style={styles.stage}
          accessibilityRole="adjustable"
          accessibilityLabel={"City wheel, " + selected.label}
          accessibilityHint="Swipe up or down to spin through cities"
          accessibilityValue={{ text: positionText }}
        >
          {nearby.map(({ city, cityIndex }) => (
            <WheelSlot
              key={city.id}
              city={city}
              cityIndex={cityIndex}
              position={position}
              active={cityIndex === index}
              saved={savedIds.includes(city.id)}
              compact={compact}
              onSave={() => onSave(city.id)}
              onOpen={() => onOpen(city.id)}
            />
          ))}
        </Animated.View>
      </GestureDetector>
      </View>
      <Text style={styles.position} accessibilityLiveRegion="polite">
        {positionText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, minHeight: 0 },
  stageWrap: { flex: 1, minHeight: 0 },
  stage: {
    flex: 1,
    minHeight: 0,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    ...(Platform.OS === "web" ? ({ touchAction: "none", userSelect: "none" } as object) : null),
  },
  slot: { position: "absolute", width: "100%", alignItems: "center" },
  center: {
    width: "100%",
    borderRadius: 24,
    padding: 14,
    gap: 5,
    overflow: "hidden",
    backgroundColor: Brand.cobaltDeep,
    borderWidth: 1,
    borderColor: Brand.cobalt,
  },
  centerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  badge: { backgroundColor: "rgba(15,23,42,0.35)", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontFamily: FontFamily.semibold, color: Brand.white, fontSize: 12 },
  bookmark: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(15,23,42,0.35)",
  },
  centerCompact: { padding: 12, gap: 4 },
  cityName: { fontFamily: FontFamily.bold, color: Brand.white, fontSize: 32, lineHeight: 36 },
  cityNameCompact: { fontSize: 28, lineHeight: 32 },
  stateName: { fontFamily: FontFamily.regular, color: Brand.lightGray, fontSize: 16 },
  stats: {
    flexDirection: "row",
    backgroundColor: "rgba(15,23,42,0.35)",
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 6,
    gap: 4,
  },
  stat: { flex: 1, alignItems: "center", gap: 2 },
  statValue: { fontFamily: FontFamily.bold, color: Brand.white, fontSize: 16 },
  statLabel: { fontFamily: FontFamily.regular, color: Brand.lightGray, fontSize: 11, textAlign: "center" },
  caution: { fontFamily: FontFamily.medium, color: Brand.amber, fontSize: 10, textAlign: "center" },
  viewBtn: {
    marginTop: 4,
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: Brand.white,
    alignItems: "center",
    justifyContent: "center",
  },
  viewBtnText: { fontFamily: FontFamily.semibold, color: Brand.navy, fontSize: 16 },
  mini: {
    width: "92%",
    minHeight: 56,
    borderRadius: 16,
    paddingHorizontal: 16,
    backgroundColor: "#243044",
    borderWidth: 1,
    borderColor: "#64748B",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  miniName: { fontFamily: FontFamily.semibold, color: Brand.white, fontSize: 16 },
  miniState: { fontFamily: FontFamily.medium, color: Brand.muted, fontSize: 13 },
  miniStat: { fontFamily: FontFamily.semibold, color: Brand.white, fontSize: 14, textAlign: "right" },
  miniStatLabel: { fontFamily: FontFamily.regular, color: Brand.muted, fontSize: 11, textAlign: "right" },
  position: { marginTop: 4, textAlign: "center", fontFamily: FontFamily.medium, color: Brand.muted, fontSize: 13 },
  empty: { fontFamily: FontFamily.regular, color: Brand.lightGray, textAlign: "center", padding: 24 },
  flat: { flex: 1 },
  flatRow: {
    minHeight: 76,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: Brand.navyCard,
    paddingHorizontal: 14,
    justifyContent: "center",
    marginBottom: 8,
  },
  flatOn: { borderColor: Brand.cobalt, backgroundColor: Brand.cobaltDeep },
  flatName: { fontFamily: FontFamily.semibold, color: Brand.white, fontSize: 16 },
  flatMeta: { fontFamily: FontFamily.regular, color: Brand.lightGray, fontSize: 12 },
});
