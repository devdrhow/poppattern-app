import { ScrollView, StyleSheet, Text, View } from "react-native";

import { CityPicker } from "@/components/CityPicker";
import { Body, Card, Heading, SecondaryButton } from "@/components/ui";
import { Brand, FontFamily } from "@/constants/brand";
import { cityById } from "@/data/cities";
import { pct, signed, usd } from "@/lib/format";
import { useAppState } from "@/state/AppState";

function BarPair({
  label,
  here,
  home,
  format,
  max,
}: {
  label: string;
  here: number;
  home: number;
  format: (n: number) => string;
  max: number;
}) {
  return (
    <View style={styles.barBlock}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barRow}>
        <Text style={styles.barName}>Here</Text>
        <View style={styles.track}>
          <View style={[styles.fillHere, { width: `${Math.max(6, (here / max) * 100)}%` }]} />
        </View>
        <Text style={styles.barValue}>{format(here)}</Text>
      </View>
      <View style={styles.barRow}>
        <Text style={styles.barName}>Home</Text>
        <View style={styles.track}>
          <View style={[styles.fillHome, { width: `${Math.max(6, (home / max) * 100)}%` }]} />
        </View>
        <Text style={styles.barValue}>{format(home)}</Text>
      </View>
    </View>
  );
}

export default function CompareScreen() {
  const { hereId, homeId, setHereId, setHomeId, swapCompare } = useAppState();
  const here = cityById(hereId);
  const home = cityById(homeId);

  const rows = [
    ["Real purchasing power (NPP)", usd(here.npp), usd(home.npp), signed(here.npp - home.npp, usd)],
    ["Black median household income", usd(here.income), usd(home.income), signed(here.income - home.income, usd)],
    ["BEA regional price index", here.rpp.toFixed(1), home.rpp.toFixed(1), signed(here.rpp - home.rpp, (v) => v.toFixed(1))],
    [
      "Black population share",
      pct(here.blackShare),
      pct(home.blackShare),
      signed(here.blackShare - home.blackShare, (v) => v.toFixed(1) + " pts"),
    ],
    ["Black homeownership", pct(here.home), pct(home.home), signed(here.home - home.home, (v) => v.toFixed(1) + " pts")],
    ["Median gross rent", usd(here.rent), usd(home.rent), signed(here.rent - home.rent, usd)],
  ];

  const incomeMax = Math.max(here.income, home.income, here.npp, home.npp);
  const shareMax = Math.max(here.blackShare, home.blackShare, here.home, home.home, 1);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Heading>Here vs. Home</Heading>
      <CityPicker label="Here (where you're going)" value={hereId} onChange={setHereId} />
      <CityPicker label="Home (where you're from)" value={homeId} onChange={setHomeId} />
      <SecondaryButton label="Swap" onPress={swapCompare} />
      <Body>
        {here.name} gives a Black household {usd(here.npp)} in cost-adjusted purchasing power, {signed(here.npp - home.npp, usd)} compared with {home.name} at {usd(home.npp)}.
      </Body>

      <Card>
        <Heading>
          Side by side · {here.label} vs. {home.label}
        </Heading>
        <Body muted>Difference is Here minus Home.</Body>
        <View style={styles.tableHead}>
          <Text style={[styles.th, styles.metric]}>Metric</Text>
          <Text style={styles.th}>Here</Text>
          <Text style={styles.th}>Home</Text>
          <Text style={styles.th}>Diff</Text>
        </View>
        {rows.map((row) => (
          <View key={row[0]} style={styles.tableRow}>
            <Text style={[styles.td, styles.metric]}>{row[0]}</Text>
            <Text style={styles.td}>{row[1]}</Text>
            <Text style={styles.td}>{row[2]}</Text>
            <Text style={styles.td}>{row[3]}</Text>
          </View>
        ))}
      </Card>

      <Card>
        <Heading>Income before and after cost of living</Heading>
        <BarPair label="Black median income" here={here.income} home={home.income} format={usd} max={incomeMax} />
        <BarPair label="Cost-adjusted (NPP)" here={here.npp} home={home.npp} format={usd} max={incomeMax} />
      </Card>

      <Card>
        <Heading>Black population share and homeownership</Heading>
        <BarPair label="Black population share" here={here.blackShare} home={home.blackShare} format={pct} max={shareMax} />
        <BarPair label="Black homeownership" here={here.home} home={home.home} format={pct} max={shareMax} />
      </Card>

      <Body muted>
        NPP = Black median household income × 100 ÷ BEA regional price index. The price index is published for the metropolitan area, while income, share, homeownership, and rent are for the city itself.
      </Body>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Brand.navy },
  content: { padding: 16, gap: 12, paddingBottom: 180 },
  tableHead: {
    flexDirection: "row",
    gap: 6,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: Brand.line,
  },
  tableRow: {
    flexDirection: "row",
    gap: 6,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Brand.line,
  },
  th: {
    flex: 1,
    fontFamily: FontFamily.semibold,
    color: Brand.muted,
    fontSize: 11,
    textAlign: "right",
  },
  td: {
    flex: 1,
    fontFamily: FontFamily.medium,
    color: Brand.white,
    fontSize: 12,
    textAlign: "right",
  },
  metric: {
    flex: 1.6,
    textAlign: "left",
  },
  barBlock: { gap: 6, marginTop: 8 },
  barLabel: { fontFamily: FontFamily.medium, color: Brand.lightGray, fontSize: 13 },
  barRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  barName: { width: 42, fontFamily: FontFamily.medium, color: Brand.muted, fontSize: 12 },
  track: { flex: 1, height: 10, borderRadius: 999, backgroundColor: Brand.navyDeep, overflow: "hidden" },
  fillHere: { height: 10, backgroundColor: Brand.cobalt, borderRadius: 999 },
  fillHome: { height: 10, backgroundColor: Brand.amber, borderRadius: 999 },
  barValue: { width: 72, textAlign: "right", fontFamily: FontFamily.semibold, color: Brand.white, fontSize: 12 },
});
