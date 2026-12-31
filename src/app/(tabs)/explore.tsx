import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { CityWheel } from "@/components/CityWheel";
import { FigureValue } from "@/components/FigureValue";
import { Body, Card, Heading, PrimaryButton, Row, SecondaryButton } from "@/components/ui";
import { Brand, FontFamily } from "@/constants/brand";
import { CITIES, cityById, cityFigures, headlineKeys } from "@/data/cities";
import { LAYERS } from "@/data/layers";
import type { RegionFilter } from "@/data/types";
import { cityStory } from "@/lib/stories";
import { useAppState } from "@/state/AppState";

const REGIONS: RegionFilter[] = ["All", "South", "Midwest", "Northeast", "West"];

function SearchIcon() {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Circle cx="11" cy="11" r="6.5" stroke={Brand.muted} strokeWidth="2" fill="none" />
      <Path d="M16 16.5 20.5 21" stroke={Brand.muted} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export default function ExploreScreen() {
  const { height } = useWindowDimensions();
  const compact = height < 740;
  const {
    query,
    setQuery,
    exRegion,
    setExRegion,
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
    setShareCityId,
    detailsOpen,
    setDetailsOpen,
  } = useAppState();
  const [snapshotOpen, setSnapshotOpen] = useState(false);
  const [azOpen, setAzOpen] = useState(false);

  const wheelCities = useMemo(() => {
    return CITIES.filter((city) => exRegion === "All" || city.region === exRegion).sort(
      (a, b) => a.name.localeCompare(b.name) || a.state.localeCompare(b.state),
    );
  }, [exRegion]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return CITIES.filter((city) => {
      const inRegion = exRegion === "All" || city.region === exRegion;
      const matches =
        city.label.toLowerCase().includes(q) ||
        city.name.toLowerCase().includes(q) ||
        city.stateName.toLowerCase().includes(q) ||
        city.state.toLowerCase() === q;
      return inRegion && matches;
    }).slice(0, 8);
  }, [query, exRegion]);

  const selectedId = wheelCities.some((city) => city.id === exSelected) ? exSelected : (wheelCities[0]?.id ?? exSelected);
  const selected = cityById(selectedId);
  const figures = cityFigures(selected);
  const story = cityStory(selected, homeId, stage);
  const headlines = headlineKeys(stage)
    .map((key) => figures[key])
    .filter((item) => item && item.tier !== "hide")
    .slice(0, 3);
  const activeLayers = LAYERS.filter((layer) => layers[layer.key]);
  const savedCities = savedIds.map((id) => cityById(id));

  const applyRegion = (region: RegionFilter) => {
    setExRegion(region);
    const next = CITIES.filter((city) => region === "All" || city.region === region).sort(
      (a, b) => a.name.localeCompare(b.name) || a.state.localeCompare(b.state),
    );
    if (!next.some((city) => city.id === exSelected) && next[0]) setExSelected(next[0].id);
  };

  const spinTo = (id: string) => {
    const city = cityById(id);
    if (exRegion !== "All" && city.region !== exRegion) setExRegion("All");
    setExSelected(id);
    setQuery("");
  };

  const openCity = (id: string) => {
    spinTo(id);
    setAzOpen(false);
    setSnapshotOpen(true);
  };

  if (snapshotOpen) {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.storyContent} keyboardShouldPersistTaps="handled">
        <Pressable
          onPress={() => setSnapshotOpen(false)}
          accessibilityRole="button"
          accessibilityLabel="Back to city wheel"
          style={styles.backBtn}
        >
          <Text style={styles.backBtnText}>← Back to wheel</Text>
        </Pressable>
        <Text style={styles.storyKicker}>City story</Text>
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

  return (
    <View style={styles.screen}>
      <View style={styles.top}>
        <Heading>Spin through cities</Heading>
        {compact ? null : <Body muted>Swipe up or down. Tap the center card to explore.</Body>}

        <View style={styles.search}>
          <SearchIcon />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search 88 cities or any state"
            placeholderTextColor={Brand.muted}
            style={styles.searchInput}
            autoCorrect={false}
            autoCapitalize="none"
            accessibilityLabel="Search 88 cities or any state"
          />
        </View>
        {results.length > 0 ? (
          <View style={styles.results} accessibilityRole="list">
            {results.map((city) => (
              <Pressable
                key={city.id}
                onPress={() => spinTo(city.id)}
                style={styles.result}
                accessibilityRole="button"
                accessibilityLabel={"Show " + city.label + " on the wheel"}
              >
                <Text style={styles.resultName}>{city.label}</Text>
                <Text style={styles.resultMeta}>{city.region}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipRow}
          contentContainerStyle={styles.chips}
        >
          {REGIONS.map((region) => {
            const selectedChip = exRegion === region;
            return (
              <Pressable
                key={region}
                onPress={() => applyRegion(region)}
                style={[styles.regionChip, selectedChip && styles.regionChipOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: selectedChip }}
                accessibilityLabel={region + " region"}
              >
                <Text style={[styles.regionChipText, selectedChip && styles.regionChipTextOn]}>{region}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {savedCities.length > 0 ? (
          <View style={styles.savedBlock}>
            <Text style={styles.savedLabel}>Saved</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chips}>
              {savedCities.map((city) => (
                <Pressable
                  key={city.id}
                  onPress={() => spinTo(city.id)}
                  style={styles.savedChip}
                  accessibilityRole="button"
                  accessibilityLabel={"Spin to saved city " + city.label}
                >
                  <Text style={styles.savedChipText}>{city.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}
      </View>

      <CityWheel
        cities={wheelCities}
        selectedId={selectedId}
        regionLabel={exRegion}
        savedIds={savedIds}
        compact={compact}
        onSelect={setExSelected}
        onSave={toggleSave}
        onOpen={openCity}
      />

      <Pressable onPress={() => setAzOpen((open) => !open)} accessibilityRole="button" accessibilityLabel="Show A to Z city list">
        <Text style={styles.azLink}>{azOpen ? "Hide A–Z list" : "A–Z"}</Text>
      </Pressable>
      {azOpen ? (
        <ScrollView style={styles.azList}>
          {[...wheelCities]
            .sort((a, b) => a.label.localeCompare(b.label))
            .map((city) => (
              <Pressable
                key={city.id}
                onPress={() => openCity(city.id)}
                style={styles.azRow}
                accessibilityRole="button"
                accessibilityLabel={city.label}
              >
                <Text style={styles.azName}>{city.label}</Text>
              </Pressable>
            ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Brand.navy, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, gap: 8 },
  top: { gap: 8, zIndex: 4, backgroundColor: Brand.navy, flexShrink: 0 },
  scroll: { flex: 1, backgroundColor: Brand.navy },
  storyContent: { padding: 16, gap: 12, paddingBottom: 180 },
  search: {
    minHeight: 48,
    borderRadius: 999,
    backgroundColor: Brand.white,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.medium,
    color: Brand.navy,
    fontSize: 16,
    minHeight: 48,
  },
  results: {
    backgroundColor: Brand.navyCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Brand.line,
    overflow: "hidden",
  },
  result: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Brand.line,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  resultName: { fontFamily: FontFamily.semibold, color: Brand.white, fontSize: 15 },
  resultMeta: { fontFamily: FontFamily.regular, color: Brand.muted, fontSize: 13 },
  chipRow: { flexGrow: 0, flexShrink: 0, height: 40 },
  chips: { gap: 8, alignItems: "center" },
  regionChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: Brand.navyRaised,
    paddingHorizontal: 11,
    paddingVertical: 7,
    minHeight: 34,
    justifyContent: "center",
  },
  regionChipOn: { backgroundColor: Brand.white, borderColor: Brand.white },
  regionChipText: { fontFamily: FontFamily.medium, color: Brand.lightGray, fontSize: 13 },
  regionChipTextOn: { color: Brand.navy, fontFamily: FontFamily.semibold },
  savedBlock: { gap: 6 },
  savedLabel: { fontFamily: FontFamily.semibold, color: Brand.white, fontSize: 16 },
  savedChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Brand.amber,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 40,
    justifyContent: "center",
  },
  savedChipText: { fontFamily: FontFamily.semibold, color: Brand.lightGray, fontSize: 13 },
  azLink: { fontFamily: FontFamily.semibold, color: Brand.cobalt, fontSize: 14, textAlign: "center" },
  azList: { maxHeight: 180 },
  azRow: { paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Brand.line },
  azName: { fontFamily: FontFamily.medium, color: Brand.white, fontSize: 15 },
  backBtn: {
    alignSelf: "flex-start",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  backBtnText: { fontFamily: FontFamily.semibold, color: Brand.cobalt, fontSize: 16 },
  storyKicker: { fontFamily: FontFamily.semibold, color: Brand.muted, fontSize: 12, textTransform: "uppercase" },
  story: { fontFamily: FontFamily.regular, color: Brand.white, fontSize: 16, lineHeight: 24 },
  source: { fontFamily: FontFamily.medium, color: Brand.cobalt, fontSize: 13, lineHeight: 19 },
  headlines: { gap: 10 },
  headline: { backgroundColor: Brand.navyRaised, borderRadius: 12, padding: 12, gap: 4 },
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
