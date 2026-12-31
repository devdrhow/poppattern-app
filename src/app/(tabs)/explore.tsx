import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

import { Body, Card, Chip, Field, Heading, KV, PrimaryButton, Row } from "@/components/ui";
import { Brand, FontFamily } from "@/constants/brand";
import { CITIES, cityById, homeWide, incomeWide } from "@/data/cities";
import { LAYERS } from "@/data/layers";
import type { RegionFilter, SortKey } from "@/data/types";
import { num, pct, usd } from "@/lib/format";
import { useAppState } from "@/state/AppState";

const REGIONS: RegionFilter[] = ["All", "South", "Northeast", "Midwest", "West"];
const SORTS: { value: SortKey; label: string }[] = [
  { value: "npp", label: "Purchasing power" },
  { value: "share", label: "Black share" },
  { value: "home", label: "Homeownership" },
  { value: "rent", label: "Lowest rent" },
];

export default function ExploreScreen() {
  const {
    query,
    setQuery,
    exRegion,
    setExRegion,
    sort,
    setSort,
    exSelected,
    setExSelected,
    layers,
    setLayer,
    compareCity,
  } = useAppState();

  const list = (() => {
    const q = query.trim().toLowerCase();
    const filtered = CITIES.filter(
      (city) => (exRegion === "All" || city.region === exRegion) && (q === "" || city.label.toLowerCase().includes(q)),
    );
    return [...filtered].sort((a, b) => {
      if (sort === "npp") return b.npp - a.npp;
      if (sort === "share") return b.blackShare - a.blackShare;
      if (sort === "home") return b.home - a.home;
      return a.rent - b.rent;
    });
  })();

  const selected = cityById(exSelected);
  const rank = [...CITIES].sort((a, b) => b.npp - a.npp).findIndex((city) => city.id === selected.id) + 1;
  const activeLayers = LAYERS.filter((layer) => layers[layer.key]);
  const wide = incomeWide(selected) || homeWide(selected);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Heading>Find a city</Heading>
      <Field label="Search" value={query} onChange={setQuery} placeholder="City or state" />
      <Text style={styles.group}>Region</Text>
      <Row>
        {REGIONS.map((region) => (
          <Chip key={region} label={region === "All" ? "All regions" : region} selected={exRegion === region} onPress={() => setExRegion(region)} />
        ))}
      </Row>
      <Text style={styles.group}>Sort by</Text>
      <Row>
        {SORTS.map((item) => (
          <Chip key={item.value} label={item.label} selected={sort === item.value} onPress={() => setSort(item.value)} />
        ))}
      </Row>
      <Body muted>
        Showing {list.length} of 88 cities. Tap a city name to load its snapshot. NPP is the Black median household income adjusted by the BEA regional price index (U.S. = 100).
      </Body>

      <Card>
        <Heading>Cities</Heading>
        {list.length === 0 ? (
          <Body>No city matches this search. Clear the search or switch the region back to All.</Body>
        ) : (
          list.map((city) => {
            const caution = incomeWide(city) || homeWide(city);
            const on = city.id === selected.id;
            return (
              <Pressable key={city.id} onPress={() => setExSelected(city.id)} style={[styles.cityRow, on && styles.cityOn]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cityName, on && styles.cityNameOn]}>{city.label}</Text>
                  <Text style={styles.cityMeta}>
                    NPP {usd(city.npp)} · {pct(city.blackShare)} Black · {pct(city.home)} own · rent {usd(city.rent)}
                  </Text>
                </View>
                <Text style={[styles.precision, caution && styles.caution]}>{caution ? "Wider MOE" : "Standard"}</Text>
              </Pressable>
            );
          })
        )}
      </Card>

      <Card>
        <Heading>City snapshot · {selected.label}</Heading>
        <KV label="Region" value={selected.region} />
        <KV label="Real purchasing power (NPP)" value={usd(selected.npp) + "  ·  #" + rank + " of 88"} />
        <KV label="Black median household income" value={usd(selected.income) + " ± " + usd(selected.incomeMoe)} />
        <KV label="BEA regional price index, 2024" value={selected.rpp.toFixed(1) + " (U.S. = 100)"} />
        <KV
          label="Black population share"
          value={pct(selected.blackShare) + "  ·  " + num(selected.blackPop) + " of " + num(selected.totalPop)}
        />
        <KV label="Black homeownership" value={pct(selected.home) + " ± " + selected.homeMoe.toFixed(1) + " pts"} />
        <KV label="Median gross rent (all renters)" value={usd(selected.rent)} />
        <KV
          label="Precision"
          value={
            wide
              ? "Wider margin of error on " +
                (incomeWide(selected) && homeWide(selected)
                  ? "income and homeownership"
                  : incomeWide(selected)
                    ? "income"
                    : "homeownership")
              : "Standard margin of error"
          }
        />
        <Body muted>
          Wider MOE means a margin of error above 15% of the estimate. Median rent is for all renter households, because the ACS does not publish it for Black householders alone.
        </Body>
        <PrimaryButton label="Compare in Here vs. Home" onPress={() => compareCity(selected.id)} />
      </Card>

      <Card>
        <Heading>Opt-in Phase 2 layers</Heading>
        <Body muted>All layers are off by default. Turning one on shows what it will surface; its data is not loaded yet.</Body>
        {LAYERS.map((layer) => (
          <View key={layer.key} style={styles.switchRow}>
            <Text style={styles.switchLabel}>{layer.label}</Text>
            <Switch
              value={!!layers[layer.key]}
              onValueChange={(value) => setLayer(layer.key, value)}
              trackColor={{ false: Brand.line, true: Brand.cobaltDeep }}
              thumbColor={Brand.white}
            />
          </View>
        ))}
        {activeLayers.length === 0 ? (
          <Body>No Phase 2 layers are on. The view stays on the core Census and BEA metrics.</Body>
        ) : (
          activeLayers.map((layer) => (
            <Card key={layer.key} style={styles.nested}>
              <Heading>
                {layer.label} · {selected.label}
              </Heading>
              <KV label="Status" value="Phase 2 specification preview" />
              <KV label="Source" value={layer.source} />
              <KV label="What it surfaces" value={layer.surfaces} />
              <KV label="Geography" value={layer.geography} />
              <KV label={"Values for " + selected.name} value="Not loaded yet. No figures are shown until the source data is joined." />
              <Body muted>{layer.note}</Body>
            </Card>
          ))
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Brand.navy },
  content: { padding: 16, gap: 12, paddingBottom: 180 },
  group: {
    fontFamily: FontFamily.medium,
    color: Brand.muted,
    fontSize: 12,
    textTransform: "uppercase",
    marginTop: 4,
  },
  cityRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Brand.line,
  },
  cityOn: {
    backgroundColor: Brand.navyRaised,
    marginHorizontal: -8,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  cityName: {
    fontFamily: FontFamily.medium,
    color: Brand.white,
    fontSize: 15,
  },
  cityNameOn: {
    fontFamily: FontFamily.semibold,
  },
  cityMeta: {
    fontFamily: FontFamily.regular,
    color: Brand.muted,
    fontSize: 12,
    marginTop: 2,
  },
  precision: {
    fontFamily: FontFamily.medium,
    color: Brand.muted,
    fontSize: 11,
  },
  caution: {
    color: Brand.warning,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 6,
  },
  switchLabel: {
    flex: 1,
    fontFamily: FontFamily.medium,
    color: Brand.lightGray,
    fontSize: 14,
  },
  nested: {
    backgroundColor: Brand.navyRaised,
  },
});
