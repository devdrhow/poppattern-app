import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { Body, Card, Chip, Heading, KV, PrimaryButton, Row, SecondaryButton } from "@/components/ui";
import { FontFamily } from "@/constants/brand";
import type { ThemeColors } from "@/constants/theme";
import { useColors } from "@/state/Theme";
import { cityById, cityFigures } from "@/data/cities";
import type { ArScene } from "@/data/types";
import { signed, usd } from "@/lib/format";
import { canCompare, differenceIsSignificant } from "@/lib/reliability";
import { useAppState } from "@/state/AppState";

const SCENES: { value: ArScene; label: string }[] = [
  { value: "atlanta", label: "Atlanta, GA · Street Scan" },
  { value: "charlotte", label: "Charlotte vs. Chicago · Here vs. Home" },
  { value: "houston", label: "Houston, TX · Opt-In Layers" },
];

const IMAGES = {
  atlanta: require("@/assets/ar/atlanta.jpg"),
  charlotte: require("@/assets/ar/charlotte.jpg"),
  houston: require("@/assets/ar/houston.jpg"),
};

export default function StreetArScreen() {
  const colors = useColors();
  const styles = makeStyles(colors);
  const { arPermission, setArPermission, scene, setScene, openPrivacy } = useAppState();
  const declined = arPermission === "declined";

  if (arPermission !== "granted") {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Heading>Before you open Street AR</Heading>
        <View style={styles.permission}>
          <View style={styles.permissionHead}>
            <Text style={styles.kicker}>poppattern · Street AR</Text>
            <Text style={styles.permissionTitle}>
              {declined ? "Street AR needs your camera and location" : "See your city's numbers around you"}
            </Text>
          </View>
          <View style={styles.permissionBody}>
            {declined ? (
              <Body>
                No problem. Street AR needs access to your camera and location to show you the street view, so it stays off for now. You can still use Explore, Here vs. Home, and 3D Map & Jobs.
              </Body>
            ) : (
              <>
                <View style={styles.permItem}>
                  <Text style={styles.permTitle}>Camera</Text>
                  <Body muted>{"Use your camera to place city stats on the street you're looking at."}</Body>
                </View>
                <View style={[styles.permItem, styles.permLoc]}>
                  <Text style={styles.permTitle}>Location</Text>
                  <Body muted>{"Use your location to know which city and block you're on, only while using Street AR."}</Body>
                </View>
              </>
            )}
            <Text style={styles.never}>We never sell your location.</Text>
            <Row>
              {declined ? (
                <PrimaryButton label="Try again" onPress={() => setArPermission("ask")} />
              ) : (
                <>
                  <PrimaryButton label="Allow and continue" onPress={() => setArPermission("granted")} />
                  <SecondaryButton label="Not now" onPress={() => setArPermission("declined")} />
                </>
              )}
            </Row>
            {declined ? (
              <Text onPress={openPrivacy} style={styles.link}>
                Help → Your privacy
              </Text>
            ) : null}
            <Body muted>
              Street-level AR is coming soon. Choosing Allow shows the concept preview and does not turn on your camera or location.
            </Body>
          </View>
        </View>
      </ScrollView>
    );
  }

  const atl = cityById("Atlanta, GA");
  const clt = cityById("Charlotte, NC");
  const chi = cityById("Chicago, IL");
  const hou = cityById("Houston, TX");

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Row>
        <Text style={styles.status}>Camera & location preview · Manage in Help</Text>
      </Row>
      <Heading>Phase 3 · 3D street-level AR</Heading>
      <View style={styles.soon}>
        <Text style={styles.soonText}>Coming soon</Text>
      </View>
      <Body muted>
        Concept previews of a Pokémon GO-style view: tilted 3D buildings, a live location beacon, and glowing pins anchored to blocks. Real ARKit and ARCore are not in this first version.
      </Body>
      <Row>
        {SCENES.map((item) => (
          <Chip key={item.value} label={item.label} selected={scene === item.value} onPress={() => setScene(item.value)} />
        ))}
      </Row>
      <Image source={IMAGES[scene]} style={styles.preview} contentFit="contain" accessibilityLabel="Street AR concept preview" />

      {scene === "atlanta" ? (
        <Card>
          <Heading>Atlanta, GA · Street Scan</Heading>
          <KV label="Black population share" value={cityFigures(atl).share.display} />
          <KV label="Black median household income" value={cityFigures(atl).income.display} />
          <KV label="Real purchasing power (NPP)" value={cityFigures(atl).npp.display} />
          <KV label="Black homeownership" value={cityFigures(atl).home.display} />
          <KV label="Median gross rent" value={cityFigures(atl).rent.display} />
          <Body muted>
            The card on the phone shows the live ACS figures. The block pins for job clusters, Black-owned corridors, and community investment are Phase 2 and 3 spatial previews, not loaded data.
          </Body>
        </Card>
      ) : scene === "charlotte" ? (
        <Card>
          <Heading>Charlotte, NC (Here) vs. Chicago, IL (Home)</Heading>
          <KV
            label="NPP"
            value={
              canCompare(cityFigures(clt).npp.tier, cityFigures(chi).npp.tier) &&
              differenceIsSignificant(clt.npp, clt.nppMoe, chi.npp, chi.nppMoe)
                ? "Charlotte " + usd(clt.npp) + " · Chicago " + usd(chi.npp) + " · " + signed(clt.npp - chi.npp, usd)
                : "Charlotte " + cityFigures(clt).npp.display + " · Chicago " + cityFigures(chi).npp.display
            }
          />
          <KV
            label="Black median household income"
            value={"Charlotte " + cityFigures(clt).income.display + " · Chicago " + cityFigures(chi).income.display}
          />
          <KV
            label="BEA regional price index"
            value={"Charlotte " + clt.rpp.toFixed(1) + " · Chicago " + chi.rpp.toFixed(1)}
          />
          <KV
            label="Black homeownership"
            value={"Charlotte " + cityFigures(clt).home.display + " · Chicago " + cityFigures(chi).home.display}
          />
          <KV label="Median gross rent" value={"Charlotte " + cityFigures(clt).rent.display + " · Chicago " + cityFigures(chi).rent.display} />
          <Body muted>
            {'Ties to the "I\'m Making the Move" story: "It\'s a lot different from home." The comparison uses the same real figures as the Here vs. Home tab.'}
          </Body>
        </Card>
      ) : (
        <Card>
          <Heading>Houston, TX · Opt-In Layers</Heading>
          <KV label="Black population share" value={cityFigures(hou).share.display} />
          <KV label="Black median household income" value={cityFigures(hou).income.display} />
          <KV label="Real purchasing power (NPP)" value={cityFigures(hou).npp.display} />
          <KV label="Black homeownership" value={cityFigures(hou).home.display} />
          <KV label="Median gross rent" value={cityFigures(hou).rent.display} />
          <Body muted>
            The camera view stays uncluttered, and the frosted drawer lets the user opt into Housing Access (HMDA), Hidden Costs (Tax and FEMA Risk), Policing and Safety Equity, and Public Investment (LIHTC/SVI).
          </Body>
        </Card>
      )}

      <Card>
        <Heading>Long-term roadmap · AR smart glasses</Heading>
        <KV
          label="Phase 3A · Mobile 3D street-level AR · Next"
          value="The phone view shown above: 3D neighborhood buildings, live location, and spatial pins for jobs, business corridors, investment, and opt-in layers."
        />
        <KV
          label="Phase 3B / 4 · AR smart glasses · Long term"
          value="The same spatial data layer and a light heads-up display on AR-capable glasses: hands-free neighborhood scouting, Here vs. Home overlays, and opt-in block-level signals while walking a city."
        />
      </Card>
    </ScrollView>
  );
}

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 12, paddingBottom: 180 },
  permission: {
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  permissionHead: {
    backgroundColor: colors.bg,
    padding: 18,
    borderBottomWidth: 3,
    borderBottomColor: colors.amber,
    gap: 6,
  },
  kicker: { fontFamily: FontFamily.medium, color: colors.textSecondary, fontSize: 13 },
  permissionTitle: { fontFamily: FontFamily.semibold, color: colors.text, fontSize: 22, lineHeight: 28 },
  permissionBody: { padding: 18, gap: 14 },
  permItem: { borderLeftWidth: 3, borderLeftColor: colors.cobalt, paddingLeft: 12, gap: 4 },
  permLoc: { borderLeftColor: colors.violet },
  permTitle: { fontFamily: FontFamily.semibold, color: colors.text, fontSize: 16 },
  never: { fontFamily: FontFamily.medium, color: colors.text, fontSize: 14 },
  link: { fontFamily: FontFamily.medium, color: colors.text, textDecorationLine: "underline", fontSize: 14 },
  status: { fontFamily: FontFamily.medium, color: colors.success, fontSize: 13 },
  soon: {
    alignSelf: "flex-start",
    backgroundColor: colors.amber,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  soonText: { fontFamily: FontFamily.bold, color: colors.navy, fontSize: 12 },
  preview: {
    width: "100%",
    height: 520,
    borderRadius: 16,
    backgroundColor: colors.bgDeep,
  },
});
}
