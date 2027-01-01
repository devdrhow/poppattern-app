import { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { FigureValue } from "@/components/FigureValue";
import { Body, Card, Heading, PrimaryButton, Row, SecondaryButton } from "@/components/ui";
import { FontFamily } from "@/constants/brand";
import type { ThemeColors } from "@/constants/theme";
import { useColors } from "@/state/Theme";
import { CITIES, cityById, cityFigures, headlineKeys } from "@/data/cities";
import { LAYERS } from "@/data/layers";
import type { RegionFilter } from "@/data/types";
import { findUncoveredPlace, formatMiles, nearestCoveredCities } from "@/lib/places";
import { cityStory } from "@/lib/stories";
import { useAppState } from "@/state/AppState";

const REGIONS: RegionFilter[] = ["All", "South", "Midwest", "Northeast", "West"];

function SearchIcon({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Circle cx="11" cy="11" r="6.5" stroke={color} strokeWidth="2" fill="none" />
      <Path d="M16 16.5 20.5 21" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export default function ExploreScreen() {
  const colors = useColors();
  const styles = makeStyles(colors);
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
  const [browseOpen, setBrowseOpen] = useState(false);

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

  const uncovered = useMemo(() => {
    const q = query.trim();
    if (q.length < 2) return null;
    const place = findUncoveredPlace(q);
    if (!place) return null;
    const coveredExact = results.some(
      (city) => city.name.toLowerCase() === place.name.toLowerCase() && city.state === place.state,
    );
    const queryNamesState = /,\s*[a-z]{2}\b/i.test(q) || /\s[a-z]{2}$/i.test(q);
    if (results.length > 0 && !queryNamesState) return null;
    if (coveredExact) return null;
    const nearby = nearestCoveredCities(place.lat, place.lon, exRegion, 5);
    return { place, nearby };
  }, [query, exRegion, results]);

  const browseCities = useMemo(() => {
    return CITIES.filter((city) => exRegion === "All" || city.region === exRegion).sort((a, b) =>
      a.label.localeCompare(b.label),
    );
  }, [exRegion]);

  const selected = cityById(exSelected);
  const figures = cityFigures(selected);
  const story = cityStory(selected, homeId, stage);
  const headlines = headlineKeys(stage)
    .map((key) => figures[key])
    .filter((item) => item && item.tier !== "hide")
    .slice(0, 3);
  const activeLayers = LAYERS.filter((layer) => layers[layer.key]);
  const savedCities = savedIds.map((id) => cityById(id));
  const trimmed = query.trim();
  const showNoMatch = trimmed.length >= 2 && results.length === 0 && !uncovered;

  const openCity = (id: string) => {
    setExSelected(id);
    setQuery("");
    setBrowseOpen(false);
    setSnapshotOpen(true);
  };

  if (snapshotOpen) {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.storyContent} keyboardShouldPersistTaps="handled">
        <Pressable
          onPress={() => setSnapshotOpen(false)}
          accessibilityRole="button"
          accessibilityLabel="Back to search"
          style={styles.backBtn}
        >
          <Text style={styles.backBtnText}>← Back to search</Text>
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
                trackColor={{ false: colors.line, true: colors.cobaltDeep }}
                thumbColor={colors.white}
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
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Heading>Find a city</Heading>
      <Body muted>Search a city or state. If we do not cover that place yet, the nearest cities we do cover appear automatically.</Body>

      <View style={styles.search}>
        <SearchIcon color={colors.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search a city or state"
          placeholderTextColor={colors.muted}
          style={styles.searchInput}
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Search a city or state"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chips}>
        {REGIONS.map((region) => {
          const selectedChip = exRegion === region;
          return (
            <Pressable
              key={region}
              onPress={() => setExRegion(region)}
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

      {results.length > 0 ? (
        <View style={styles.results} accessibilityRole="list">
          {results.map((city) => (
            <Pressable
              key={city.id}
              onPress={() => openCity(city.id)}
              style={styles.result}
              accessibilityRole="button"
              accessibilityLabel={"Open " + city.label}
            >
              <Text style={styles.resultName}>{city.label}</Text>
              <Text style={styles.resultMeta}>{city.region}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      {uncovered ? (
        <View style={styles.nearby}>
          <Text style={styles.nearbyTitle}>
            No data for {uncovered.place.label} yet. Nearest cities we cover:
          </Text>
          {uncovered.nearby.length === 0 ? (
            <Body muted>No covered cities in this region. Choose All to see the nearest cities.</Body>
          ) : (
            uncovered.nearby.map((item, index) => {
              const previous = uncovered.nearby[index - 1];
              const showBand = !previous || previous.band !== item.band;
              return (
                <View key={item.city.id}>
                  {showBand ? <Text style={styles.band}>{item.band}</Text> : null}
                  <Pressable
                    onPress={() => openCity(item.city.id)}
                    style={styles.result}
                    accessibilityRole="button"
                    accessibilityLabel={"Open " + item.city.label + ", " + formatMiles(item.miles) + " away"}
                  >
                    <Text style={styles.resultName}>{item.city.label}</Text>
                    <Text style={styles.resultMeta}>{formatMiles(item.miles)}</Text>
                  </Pressable>
                </View>
              );
            })
          )}
          <Text style={styles.footnote}>Distances are straight-line miles, not driving distance.</Text>
        </View>
      ) : null}

      {showNoMatch ? (
        <View style={styles.nearby}>
          <Text style={styles.nearbyTitle}>No match for “{trimmed}”.</Text>
          <Body muted>Check the spelling, or try a city and state, such as Gastonia, NC. You can also browse all cities.</Body>
        </View>
      ) : null}

      {savedCities.length > 0 ? (
        <View style={styles.savedBlock}>
          <Text style={styles.savedLabel}>Saved</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chips}>
            {savedCities.map((city) => (
              <Pressable
                key={city.id}
                onPress={() => openCity(city.id)}
                style={styles.savedChip}
                accessibilityRole="button"
                accessibilityLabel={"Open saved city " + city.label}
              >
                <Text style={styles.savedChipText}>{city.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}

      <Pressable
        onPress={() => setBrowseOpen((open) => !open)}
        accessibilityRole="button"
        accessibilityLabel="Browse all cities"
      >
        <Text style={styles.browseLink}>{browseOpen ? "Hide city list" : "Browse all cities"}</Text>
      </Pressable>
      {browseOpen ? (
        <View style={styles.results}>
          {browseCities.map((city) => (
            <Pressable
              key={city.id}
              onPress={() => openCity(city.id)}
              style={styles.result}
              accessibilityRole="button"
              accessibilityLabel={city.label}
            >
              <Text style={styles.resultName}>{city.label}</Text>
              <Text style={styles.resultMeta}>{city.region}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 120, gap: 12 },
  storyContent: { padding: 16, gap: 12, paddingBottom: 180 },
  search: {
    minHeight: 52,
    borderRadius: 999,
    backgroundColor: colors.searchBg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.medium,
    color: colors.searchText,
    fontSize: 16,
    minHeight: 52,
  },
  results: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
  },
  result: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  resultName: { fontFamily: FontFamily.semibold, color: colors.text, fontSize: 15, flexShrink: 1 },
  resultMeta: { fontFamily: FontFamily.regular, color: colors.muted, fontSize: 13 },
  chipRow: { flexGrow: 0, flexShrink: 0, height: 40 },
  chips: { gap: 8, alignItems: "center" },
  regionChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.raised,
    paddingHorizontal: 11,
    paddingVertical: 7,
    minHeight: 34,
    justifyContent: "center",
  },
  regionChipOn: { backgroundColor: colors.chipOnBg, borderColor: colors.chipOnBg },
  regionChipText: { fontFamily: FontFamily.medium, color: colors.textSecondary, fontSize: 13 },
  regionChipTextOn: { color: colors.chipOnText, fontFamily: FontFamily.semibold },
  nearby: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
    paddingTop: 12,
    gap: 4,
  },
  nearbyTitle: {
    fontFamily: FontFamily.semibold,
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    paddingHorizontal: 14,
  },
  band: {
    fontFamily: FontFamily.semibold,
    color: colors.amberText,
    fontSize: 12,
    paddingHorizontal: 14,
    paddingTop: 8,
  },
  footnote: {
    fontFamily: FontFamily.regular,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    paddingHorizontal: 14,
    paddingBottom: 12,
    paddingTop: 4,
  },
  savedBlock: { gap: 6 },
  savedLabel: { fontFamily: FontFamily.semibold, color: colors.text, fontSize: 16 },
  savedChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.amber,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 40,
    justifyContent: "center",
  },
  savedChipText: { fontFamily: FontFamily.semibold, color: colors.textSecondary, fontSize: 13 },
  browseLink: { fontFamily: FontFamily.medium, color: colors.muted, fontSize: 14, textAlign: "center" },
  backBtn: {
    alignSelf: "flex-start",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  backBtnText: { fontFamily: FontFamily.semibold, color: colors.cobalt, fontSize: 16 },
  storyKicker: { fontFamily: FontFamily.semibold, color: colors.muted, fontSize: 12, textTransform: "uppercase" },
  story: { fontFamily: FontFamily.regular, color: colors.text, fontSize: 16, lineHeight: 24 },
  source: { fontFamily: FontFamily.medium, color: colors.cobalt, fontSize: 13, lineHeight: 19 },
  headlines: { gap: 10 },
  headline: { backgroundColor: colors.raised, borderRadius: 12, padding: 12, gap: 4 },
  headlineLabel: { fontFamily: FontFamily.medium, color: colors.muted, fontSize: 12 },
  detailRow: {
    gap: 2,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  detailLabel: { fontFamily: FontFamily.medium, color: colors.muted, fontSize: 12 },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 6,
  },
  switchLabel: { flex: 1, fontFamily: FontFamily.medium, color: colors.textSecondary, fontSize: 14 },
  nested: { backgroundColor: colors.raised },
});
}
