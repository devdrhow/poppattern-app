import { Link, Redirect } from "expo-router";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/Logo";
import { FontFamily } from "@/constants/brand";
import type { ThemeColors } from "@/constants/theme";
import { useColors } from "@/state/Theme";

export default function LandingScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const styles = makeStyles(colors);

  if (Platform.OS !== "web") {
    return <Redirect href="/explore" />;
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingTop: insets.top + 24 }]}>
      <View style={styles.nav}>
        <View style={styles.brand}>
          <Logo size={42} />
          <View>
            <Text style={styles.wordmark}>poppattern</Text>
            <Text style={styles.tag}>People. Data. A Bigger Picture.</Text>
          </View>
        </View>
        <Link href="/explore" asChild>
          <Pressable style={styles.navCta}>
            <Text style={styles.navCtaText}>Open the data</Text>
          </Pressable>
        </Link>
      </View>

      <View style={styles.hero}>
        <Text style={styles.kicker}>Free community information · 88 U.S. cities</Text>
        <Text style={styles.heroTitle}>Know the place before you make the move.</Text>
        <Text style={styles.heroBody}>
          poppattern shares Census and cost-of-living facts for Black communities and people relocating. It is information only, never a recommendation of where to live, and it has no realtor or lender partners.
        </Text>
        <View style={styles.heroActions}>
          <Link href="/explore" asChild>
            <Pressable style={styles.primary}>
              <Text style={styles.primaryText}>Explore 88 cities</Text>
            </Pressable>
          </Link>
          <Link href="/compare" asChild>
            <Pressable style={styles.secondary}>
              <Text style={styles.secondaryText}>Compare Here vs. Home</Text>
            </Pressable>
          </Link>
        </View>
      </View>

      <View style={styles.grid}>
        <View style={styles.tile}>
          <Text style={styles.tileTitle}>Explore</Text>
          <Text style={styles.tileBody}>Search cities, read a snapshot, and see real purchasing power from ACS 2020–2024 and BEA MARPP 2024.</Text>
        </View>
        <View style={styles.tile}>
          <Text style={styles.tileTitle}>Here vs. Home</Text>
          <Text style={styles.tileBody}>Put the city you are considering next to the city you know, with the difference spelled out.</Text>
        </View>
        <View style={styles.tile}>
          <Text style={styles.tileTitle}>Map</Text>
          <Text style={styles.tileBody}>See all 88 cities on a U.S. map with no paid map keys. Job-cluster beacons are a Phase 2 preview.</Text>
        </View>
        <View style={styles.tile}>
          <Text style={styles.tileTitle}>Always free</Text>
          <Text style={styles.tileBody}>No paywall, no ads, and no account required. Optional donations never lock a feature.</Text>
        </View>
      </View>

      <Text style={styles.footer}>
        Sources: U.S. Census Bureau ACS 5-year 2020–2024, BEA Regional Price Parities 2024, and Census Gazetteer city points. Phase 2 layers and Street AR are labeled previews.
      </Text>
    </ScrollView>
  );
}

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 48,
    gap: 28,
    maxWidth: 980,
    width: "100%",
    alignSelf: "center",
  },
  nav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  wordmark: { fontFamily: FontFamily.bold, color: colors.text, fontSize: 22 },
  tag: { fontFamily: FontFamily.regular, color: colors.muted, fontSize: 12 },
  navCta: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  navCtaText: { fontFamily: FontFamily.semibold, color: colors.textSecondary, fontSize: 13 },
  hero: { gap: 14, paddingVertical: 12 },
  kicker: {
    fontFamily: FontFamily.semibold,
    color: colors.amberText,
    fontSize: 13,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  heroTitle: {
    fontFamily: FontFamily.bold,
    color: colors.text,
    fontSize: 36,
    lineHeight: 42,
  },
  heroBody: {
    fontFamily: FontFamily.regular,
    color: colors.textSecondary,
    fontSize: 17,
    lineHeight: 26,
    maxWidth: 680,
  },
  heroActions: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 6 },
  primary: {
    backgroundColor: colors.cobaltDeep,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { fontFamily: FontFamily.semibold, color: colors.onAccent, fontSize: 16 },
  secondary: {
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
  },
  secondaryText: { fontFamily: FontFamily.semibold, color: colors.text, fontSize: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: {
    flexGrow: 1,
    flexBasis: 220,
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  tileTitle: { fontFamily: FontFamily.semibold, color: colors.text, fontSize: 18 },
  tileBody: { fontFamily: FontFamily.regular, color: colors.muted, fontSize: 14, lineHeight: 21 },
  footer: { fontFamily: FontFamily.regular, color: colors.muted, fontSize: 13, lineHeight: 20 },
});
}
