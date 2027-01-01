import { useEffect, useState } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

import { LOGO_DOTS, LOGO_VIEWBOX } from "@/constants/logoDots";
import { useColors } from "@/state/Theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const DOT_COUNT = LOGO_DOTS.length;
const STEP_MS = 90;
const HOLD_STEPS = 6;
const CYCLE = DOT_COUNT + HOLD_STEPS;

function LoaderDot({
  index,
  progress,
  reduceMotion,
  cobalt,
  amber,
}: {
  index: number;
  progress: SharedValue<number>;
  reduceMotion: boolean;
  cobalt: string;
  amber: string;
}) {
  const dot = LOGO_DOTS[index];
  const filled = index >= DOT_COUNT - 4 ? amber : cobalt;
  const animatedProps = useAnimatedProps(() => {
    if (reduceMotion) {
      return { opacity: 1, fill: filled };
    }
    const on = progress.value >= index + 1;
    return {
      opacity: on ? 1 : 0.18,
      fill: on ? filled : cobalt,
    };
  });

  return (
    <AnimatedCircle
      cx={dot.cx}
      cy={dot.cy}
      r={dot.r}
      animatedProps={animatedProps}
    />
  );
}

export function PLoader({
  size = 72,
  label = "Loading",
}: {
  size?: number;
  label?: string;
}) {
  const colors = useColors();
  const progress = useSharedValue(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const height = size * (LOGO_VIEWBOX.height / LOGO_VIEWBOX.width);

  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (!cancelled) setReduceMotion(enabled);
      })
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      cancelled = true;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = DOT_COUNT;
      return;
    }
    progress.value = 0;
    progress.value = withRepeat(
      withTiming(CYCLE, { duration: CYCLE * STEP_MS, easing: Easing.linear }),
      -1,
      false,
    );
  }, [progress, reduceMotion]);

  return (
    <View
      style={styles.wrap}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
    >
      <Svg width={size} height={height} viewBox={`0 0 ${LOGO_VIEWBOX.width} ${LOGO_VIEWBOX.height}`}>
        {LOGO_DOTS.map((_, index) => (
          <LoaderDot key={index} index={index} progress={progress} reduceMotion={reduceMotion} cobalt={colors.cobalt} amber={colors.amberText} />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
  },
});
