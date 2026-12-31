import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

import { FigureValue } from "@/components/FigureValue";
import { Body, Card, Chip, Field, Heading, PrimaryButton, Row, SecondaryButton } from "@/components/ui";
import { Brand, FontFamily } from "@/constants/brand";
import { CITIES, cityById, cityFigures, cityHasFlag, headlineKeys } from "@/data/cities";
import { LAYERS } from "@/data/layers";
import type { RegionFilter, SortKey } from "@/data/types";
import { cityStory } from "@/lib/stories";
import { canDisplay } from "@/lib/reliability";
import { useAppState } from "@/state/AppState";

const REGIONS: RegionFilter[] = ["All", "South", "Northeast", "Midwest", "West"];
const SORTS: { value: SortKey; label: string }[] = [
  { value: "npp", label: "Purchasing power" },
  { value: "share", label: "Black share" },
  { value: "home", label: "Homeownership" },
  { value: "rent", label: "Lowest rent" },
];

function sortValue(city: (typeof CITIES)[number], sort: SortKey): number | null {
  const figures = cityFigures(city);
  const key = sort === "share" ? "share" : sort === "home" ? "home" : sort === "rent" ? "rent" : "npp";
  if (!canDisplay(figures[key].tier) || figures[key].tier === "caution") {
    return figures[key].tier === "show" || figures[key].tier === "controlled" ? figures[key].value : null;
  }
  return figures[key].value;
}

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
    stage,
    homeId,
    isSaved,
    toggleSave,
    savedIds,
    setSavedOpen,
    setShareCityId,
    detailsOpen,
    setDetailsOpen,
  } = useAppState();

  const list = (() => {
    const q = query.trim().toLowerCase();
    const filtered = CITIES.filter(
      (city) => (exRegion === "All" || city.region === exRegion) && (q === "" || city.label.toLowerCase().includes(q)),
    );
    return [...filtered].sort((a, b) => {
      const av = sortValue(a, sort);
      const bv = sortValue(b, sort);
      if (av == null && bv == null) return a.label.localeCompare(b.label);
      if (av == null) return 1;
      if (bv == null) return -1;
      return sort === "rent" ? av - bv : bv - av;
    });
  })();

  const selected = cityById(exSelected);
  const figures = cityFigures(selected);
  const story = cityStory(selected, homeId, stage);
  const headlines = headlineKeys(stage)
    .map((key) => figures[key])
    .filter((item) => item && item.tier !== "hide")
    .slice(0, 3);
  const activeLayers = LAYERS.filter((layer) => layers[layer.key]);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Row>
        <View style={{ flex: 1 }}>
          <Heading>Find a city</Heading>
        </View>
        <SecondaryButton label={"Saved (" + savedIds.length + ")"} onPress={() => setSavedOpen(true)} />
      </Row>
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
        Showing {list.length} of 88 cities. Figures that fail the reliability rule are left out of sorting. poppattern is information only, never a recommendation of where to live.
      </Body>

      <Card>
        <Heading>Cities</Heading>
        {list.length === 0 ? (
          <Body>No city matches this search. Clear the search or switch the region back to All.</Body>
        ) : (
          list.map((city) => {
            const on = city.id === selected.id;
            const flagged = cityHasFlag(city);
            const npp = cityFigures(city).npp;
            return (
              <View key={city.id} style={[styles.cityRow, on && styles.cityOn]}>
                <Pressable onPress={() => setExSelected(city.id)} style={{ flex: 1 }}>
                  <Text style={[styles.cityName, on && styles.cityNameOn]}>{city.label}</Text>
                  <Text style={styles.cityMeta}>
                    {npp.tier === "hide" ? "Purchasing power not shown" : "NPP " + npp.display}
                    {flagged ? " · reliability flag" : ""}
                  </Text>
                </Pressable>
                <Pressable onPress={() => toggleSave(city.id)} style={styles.saveChip}>
                  <Text style={styles.saveChipText}>{isSaved(city.id) ? "Saved" : "Save"}</Text>
                </Pressable>
              </View>
            );
          })
        )}
      </Card>

      <Card>
        <Heading>{selected.label}</Heading>
        {story.sentences.map((sentence) => (
          <Text key={sentence} style={styles.story}>
            {sentence}
          </Text>
        ))}
        <Pressable onPress={() => setDetailsOpen(!detailsOpen)}>
          <Text style={styles.source}>{story.source} Tap for margins of error.</Text>
        </Pressable>
        <View style={styles.headlines}>
          {headlines.map((item) => (
            <View key={item.key} style={styles.headline}>
              <Text style={styles.headlineLabel}>{item.label}</Text>
              <FigureValue figure={item} showMoe={detailsOpen} />
            </View>
          ))}
        </View>
        <Row>
          <PrimaryButton label={isSaved(selected.id) ? "Saved" : "Save"} onPress={() => toggleSave(selected.id)} />
          <SecondaryButton label="Share" onPress={() => setShareCityId(selected.id)} />
          <SecondaryButton label="Compare" onPress={() => compareCity(selected.id)} />
        </Row>
      </Card>

      <Card>
        <Heading>City snapshot · {selected.label}</Heading>
        {Object.values(figures).map((item) => (
          <View key={item.key} style={styles.detailRow}>
            <Text style={styles.detailLabel}>{item.label}</Text>
            <FigureValue figure={item} showMoe={detailsOpen} />
          </View>
        ))}
        <Body muted>
          Median rent is for all renter households, because the ACS does not publish it for Black householders alone. BEA prices describe a metro area and have no published margin in this dataset.
        </Body>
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
  cityName: { fontFamily: FontFamily.medium, color: Brand.white, fontSize: 15 },
  cityNameOn: { fontFamily: FontFamily.semibold },
  cityMeta: { fontFamily: FontFamily.regular, color: Brand.muted, fontSize: 12, marginTop: 2 },
  saveChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Brand.line,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 36,
    justifyContent: "center",
  },
  saveChipText: { fontFamily: FontFamily.semibold, color: Brand.lightGray, fontSize: 12 },
  story: { fontFamily: FontFamily.regular, color: Brand.white, fontSize: 16, lineHeight: 24 },
  source: { fontFamily: FontFamily.medium, color: Brand.cobalt, fontSize: 13, lineHeight: 19 },
  headlines: { gap: 10 },
  headline: {
    backgroundColor: Brand.navyRaised,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  headlineLabel: { fontFamily: FontFamily.medium, color: Brand.muted, fontSize: 12 },
  detailRow: {
    gap: 2,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Brand.line,
  },
  detailLabel: { fontFamily: FontFamily.medium, color: Brand.muted, fontSize: 12 },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 6,
  },
  switchLabel: { flex: 1, fontFamily: FontFamily.medium, color: Brand.lightGray, fontSize: 14 },
  nested: { backgroundColor: Brand.navyRaised },
});
