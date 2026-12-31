import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Brand, FontFamily } from "@/constants/brand";
import { useAppState } from "@/state/AppState";
import { Logo } from "./Logo";

export function AppHeader() {
  const insets = useSafeAreaInsets();
  const { reopenTour } = useAppState();
  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 8 }]}>
      <View style={styles.brand}>
        <Logo size={28} />
        <View>
          <Text style={styles.name}>poppattern</Text>
          <Text style={styles.tag}>People. Data. A Bigger Picture.</Text>
        </View>
      </View>
      <Pressable onPress={reopenTour} style={styles.how}>
        <Text style={styles.howText}>How to use</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: Brand.navy,
    paddingHorizontal: 16,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Brand.line,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  name: {
    fontFamily: FontFamily.bold,
    color: Brand.white,
    fontSize: 18,
  },
  tag: {
    fontFamily: FontFamily.regular,
    color: Brand.muted,
    fontSize: 11,
  },
  how: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Brand.line,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  howText: {
    fontFamily: FontFamily.semibold,
    color: Brand.lightGray,
    fontSize: 13,
  },
});
