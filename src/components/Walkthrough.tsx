import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Brand, FontFamily } from "@/constants/brand";
import { TUTORIAL } from "@/data/tutorial";
import { useAppState } from "@/state/AppState";

export function Walkthrough() {
  const insets = useSafeAreaInsets();
  const { tourOpen, tourStep, goToStep, nextStep, closeTour } = useAppState();
  if (!tourOpen) return null;
  const step = TUTORIAL[tourStep];
  const last = tourStep === TUTORIAL.length - 1;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) + 64 }]}>
      <View style={styles.card} accessibilityRole="summary" accessibilityLabel="poppattern walkthrough">
        <View style={styles.top}>
          <Text style={styles.kicker}>
            Step {tourStep + 1} of {TUTORIAL.length} · poppattern walkthrough
          </Text>
          <Pressable onPress={closeTour} accessibilityLabel="Close walkthrough" hitSlop={8}>
            <Text style={styles.close}>×</Text>
          </Pressable>
        </View>
        <Text style={styles.title}>{step.title}</Text>
        <Text style={styles.body}>{step.body}</Text>
        <View style={styles.dots}>
          {TUTORIAL.map((_, index) => (
            <View key={index} style={[styles.dot, index <= tourStep && styles.dotOn]} />
          ))}
        </View>
        <View style={styles.actions}>
          <Pressable onPress={closeTour}>
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
          <View style={styles.nav}>
            {tourStep > 0 ? (
              <Pressable onPress={() => goToStep(tourStep - 1)} style={styles.back}>
                <Text style={styles.backText}>Back</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={nextStep} style={styles.next}>
              <Text style={styles.nextText}>{last ? "Done" : "Next"}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    paddingHorizontal: 12,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: Brand.navyCard,
    borderColor: Brand.line,
    borderWidth: 1,
    borderTopWidth: 3,
    borderTopColor: Brand.cobalt,
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  kicker: {
    fontFamily: FontFamily.semibold,
    color: Brand.muted,
    fontSize: 12,
    flex: 1,
  },
  close: {
    fontFamily: FontFamily.medium,
    color: Brand.white,
    fontSize: 24,
    lineHeight: 24,
    paddingHorizontal: 6,
  },
  title: {
    fontFamily: FontFamily.semibold,
    color: Brand.white,
    fontSize: 17,
  },
  body: {
    fontFamily: FontFamily.regular,
    color: Brand.lightGray,
    fontSize: 14,
    lineHeight: 20,
  },
  dots: {
    flexDirection: "row",
    gap: 4,
    marginTop: 4,
  },
  dot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Brand.line,
  },
  dotOn: {
    backgroundColor: Brand.cobalt,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  skip: {
    fontFamily: FontFamily.medium,
    color: Brand.muted,
    fontSize: 14,
    paddingVertical: 8,
  },
  nav: {
    flexDirection: "row",
    gap: 8,
  },
  back: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Brand.line,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  backText: {
    fontFamily: FontFamily.semibold,
    color: Brand.white,
    fontSize: 14,
  },
  next: {
    borderRadius: 999,
    backgroundColor: Brand.cobalt,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  nextText: {
    fontFamily: FontFamily.semibold,
    color: Brand.white,
    fontSize: 14,
  },
});
