import { ScrollView, StyleSheet, Text, View } from "react-native";

import { CityPicker } from "@/components/CityPicker";
import { FigureValue } from "@/components/FigureValue";
import { Body, Card, Heading, SecondaryButton } from "@/components/ui";
import { FontFamily } from "@/constants/brand";
import { useColors } from "@/state/Theme";
import { cityById, cityFigures } from "@/data/cities";
import { signed, usd } from "@/lib/format";
import { CLOSE_COPY, canCompare, differenceIsSignificant } from "@/lib/reliability";
import { useAppState } from "@/state/AppState";

function shown(value: string, tierHide: boolean) {
  return tierHide ? "Not shown" : value;
}

export default function CompareScreen() {
  const colors = useColors();
  const { hereId, homeId, setHereId, setHomeId, swapCompare, detailsOpen, setDetailsOpen } = useAppState();
  const here = cityById(hereId);
  const home = cityById(homeId);
  const hereF = cityFigures(here);
  const homeF = cityFigures(home);

  const nppComparable = canCompare(hereF.npp.tier, homeF.npp.tier);
  const nppClear =
    nppComparable && differenceIsSignificant(here.npp, here.nppMoe, home.npp, home.nppMoe);

  const rows = [
    ["Real purchasing power (NPP)", hereF.npp, homeF.npp, here.npp - home.npp, usd],
    ["Black median household income", hereF.income, homeF.income, here.income - home.income, usd],
    ["Black population share", hereF.share, homeF.share, here.blackShare - home.blackShare, (v: number) => v.toFixed(1) + " pts"],
    ["Black homeownership", hereF.home, homeF.home, here.home - home.home, (v: number) => v.toFixed(1) + " pts"],
    ["Median gross rent", hereF.rent, homeF.rent, here.rent - home.rent, usd],
  ] as const;

  return (
    <ScrollView style={[styles.scroll, { backgroundColor: colors.bg }]} contentContainerStyle={styles.content}>
      <Heading>Here vs. Home</Heading>
      <CityPicker label="Here (where you're going)" value={hereId} onChange={setHereId} />
      <CityPicker label="Home (where you're from)" value={homeId} onChange={setHomeId} />
      <SecondaryButton label="Swap" onPress={swapCompare} />
      <Body>
        {nppComparable
          ? nppClear
            ? here.name +
              " gives a Black household " +
              usd(here.npp) +
              " in cost-adjusted purchasing power, " +
              signed(here.npp - home.npp, usd) +
              " compared with " +
              home.name +
              " at " +
              usd(home.npp) +
              "."
            : here.name + " purchasing power is " + usd(here.npp) + " and " + home.name + " is " + usd(home.npp) + ". " + CLOSE_COPY
          : "One of these purchasing-power figures is not reliable enough to compare."}
      </Body>

      <Card>
        <Heading>
          Side by side · {here.label} vs. {home.label}
        </Heading>
        <Body muted>Difference is Here minus Home. A difference is shown only when both figures are fully reliable.</Body>
        <View style={[styles.tableHead, { borderBottomColor: colors.line }]}>
          <Text style={[styles.th, styles.metric, { color: colors.muted }]}>Metric</Text>
          <Text style={[styles.th, { color: colors.muted }]}>Here</Text>
          <Text style={[styles.th, { color: colors.muted }]}>Home</Text>
          <Text style={[styles.th, { color: colors.muted }]}>Diff</Text>
        </View>
        {rows.map(([label, hereFig, homeFig, diff, format]) => {
          const comparable = canCompare(hereFig.tier, homeFig.tier);
          const clear =
            comparable &&
            hereFig.value != null &&
            homeFig.value != null &&
            hereFig.moe != null &&
            homeFig.moe != null &&
            differenceIsSignificant(hereFig.value, hereFig.moe, homeFig.value, homeFig.moe);
          return (
            <View key={label} style={[styles.tableRow, { borderBottomColor: colors.line }]}>
              <Text style={[styles.td, styles.metric, { color: colors.text }]}>{label}</Text>
              <Text style={[styles.td, { color: colors.text }]}>{shown(hereFig.display, hereFig.tier === "hide")}</Text>
              <Text style={[styles.td, { color: colors.text }]}>{shown(homeFig.display, homeFig.tier === "hide")}</Text>
              <Text style={[styles.td, { color: colors.text }]}>{comparable ? (clear ? signed(diff, format) : "Too close") : "—"}</Text>
            </View>
          );
        })}
        <SecondaryButton label={detailsOpen ? "Hide margins of error" : "Show margins of error"} onPress={() => setDetailsOpen(!detailsOpen)} />
        {detailsOpen
          ? rows.map(([label, hereFig]) => (
              <View key={label + "-moe"}>
                <Text style={[styles.moeLabel, { color: colors.muted }]}>{label}</Text>
                <FigureValue figure={hereFig} showMoe />
              </View>
            ))
          : null}
      </Card>

      <Body muted>
        NPP = Black median household income × 100 ÷ BEA regional price index. The price index is published for the metropolitan area, while income, share, homeownership, and rent are for the city itself. This comparison is information, not a recommendation.
      </Body>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: 16, gap: 12, paddingBottom: 180 },
  tableHead: {
    flexDirection: "row",
    gap: 6,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "transparent",
  },
  tableRow: {
    flexDirection: "row",
    gap: 6,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "transparent",
  },
  th: {
    flex: 1,
    fontFamily: FontFamily.semibold,
    color: undefined,
    fontSize: 11,
    textAlign: "right",
  },
  td: {
    flex: 1,
    fontFamily: FontFamily.medium,
    color: undefined,
    fontSize: 12,
    textAlign: "right",
  },
  metric: { flex: 1.6, textAlign: "left" },
  moeLabel: { fontFamily: FontFamily.medium, fontSize: 12, marginTop: 8 },
});
