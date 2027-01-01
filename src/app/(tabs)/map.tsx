import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

import { MAP_MAX_ZOOM, UsMap } from "@/components/UsMap";
import { Body, Card, Chip, Heading, KV, PrimaryButton, Row, SecondaryButton } from "@/components/ui";
import { FontFamily } from "@/constants/brand";
import type { ThemeColors } from "@/constants/theme";
import { useColors } from "@/state/Theme";
import { CITIES, cityById, cityFigures } from "@/data/cities";
import type { MapMetric, RegionFilter } from "@/data/types";
import { canDisplay } from "@/lib/reliability";
import { useAppState } from "@/state/AppState";

const METRICS: { value: MapMetric; label: string }[] = [
  { value: "npp", label: "Purchasing power" },
  { value: "share", label: "Black share" },
  { value: "home", label: "Homeownership" },
  { value: "rent", label: "Lowest rent" },
];
const REGIONS: RegionFilter[] = ["All", "South", "Northeast", "Midwest", "West"];

function metricKey(metric: MapMetric) {
  if (metric === "share") return "share";
  if (metric === "home") return "home";
  if (metric === "rent") return "rent";
  return "npp";
}

function metricNumber(city: ReturnType<typeof cityById>, metric: MapMetric) {
  const figure = cityFigures(city)[metricKey(metric)];
  if (!canDisplay(figure.tier) || figure.value == null) return null;
  return figure.value;
}

function metricLabel(city: ReturnType<typeof cityById>, metric: MapMetric) {
  const figure = cityFigures(city)[metricKey(metric)];
  if (figure.tier === "hide") return "Not enough reliable data to show this.";
  if (figure.tier === "caution") return figure.display + " · Use caution: less precise.";
  return figure.display;
}

export default function MapScreen() {
  const colors = useColors();
  const styles = makeStyles(colors);
  const {
    mapMetric,
    setMapMetric,
    mapLayer,
    setMapLayer,
    mapRegion,
    setMapRegion,
    mapSelected,
    setMapSelected,
    mapZoom,
    setMapZoom,
    compareCity,
  } = useAppState();

  const shown = CITIES.filter((city) => mapRegion === "All" || city.region === mapRegion);
  const ranked = [...shown]
    .filter((city) => metricNumber(city, mapMetric) != null)
    .sort((a, b) => {
      const av = metricNumber(a, mapMetric) ?? 0;
      const bv = metricNumber(b, mapMetric) ?? 0;
      return mapMetric === "rent" ? av - bv : bv - av;
    });
  const selected = cityById(mapSelected);
  const selRank = ranked.findIndex((city) => city.id === selected.id) + 1;
  const selShown = shown.some((city) => city.id === selected.id);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Heading>3D Map & Jobs</Heading>
      <Body muted>
        Self-contained U.S. map drawn from Census state outlines, with each city placed at its Census Gazetteer point. Amber marks the top quarter of the cities shown for the chosen metric.
      </Body>
      <Row>
        {METRICS.map((item) => (
          <Chip key={item.value} label={item.label} selected={mapMetric === item.value} onPress={() => setMapMetric(item.value)} />
        ))}
      </Row>
      <Row>
        {REGIONS.map((region) => (
          <Chip
            key={region}
            label={region === "All" ? "All regions" : region}
            selected={mapRegion === region}
            onPress={() => {
              setMapRegion(region);
              setMapZoom(1);
            }}
          />
        ))}
      </Row>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>LEHD/LODES Job Clusters (Phase 2)</Text>
        <Switch
          value={mapLayer === "jobs"}
          onValueChange={(value) => setMapLayer(value ? "jobs" : "cities")}
          trackColor={{ false: colors.line, true: colors.violet }}
          thumbColor={colors.white}
        />
      </View>
      <Row>
        <SecondaryButton label="Zoom in" onPress={() => setMapZoom(Math.min(mapZoom * 1.5, MAP_MAX_ZOOM))} />
        <SecondaryButton label="Zoom out" onPress={() => setMapZoom(Math.max(mapZoom / 1.5, 1))} />
        <SecondaryButton
          label="Reset"
          onPress={() => {
            setMapZoom(1);
            setMapRegion("All");
          }}
        />
      </Row>

      <UsMap
        metric={mapMetric}
        layer={mapLayer}
        region={mapRegion}
        selectedId={mapSelected}
        zoom={mapZoom}
        onSelect={setMapSelected}
        onZoomChange={setMapZoom}
      />

      <Row>
        <View style={styles.legend}>
          <View style={[styles.dot, { backgroundColor: colors.pinAmber }]} />
          <Text style={styles.legendText}>{mapMetric === "rent" ? "Lowest-rent quarter" : "Top quarter"}</Text>
        </View>
        <View style={styles.legend}>
          <View style={[styles.dot, { backgroundColor: colors.pinCobalt }]} />
          <Text style={styles.legendText}>Other cities</Text>
        </View>
        {mapLayer === "jobs" ? (
          <View style={styles.legend}>
            <View style={[styles.beacon, { backgroundColor: colors.violet }]} />
            <Text style={styles.legendText}>Job-cluster preview beacon (12 largest cities shown, by population)</Text>
          </View>
        ) : null}
      </Row>
      {!selShown ? <Body>{selected.label} is outside the current region filter. Choose All regions to see it on the map.</Body> : null}

      <Card>
        <Heading>Selected city · {selected.label}</Heading>
        <KV label="Real purchasing power (NPP)" value={metricLabel(selected, "npp")} />
        <KV label="Black median household income" value={cityFigures(selected).income.display} />
        <KV label="Black population share" value={cityFigures(selected).share.tier === "hide" ? "Not enough reliable data to show this." : cityFigures(selected).share.display} />
        <KV label="Black homeownership" value={metricLabel(selected, "home")} />
        <KV label="Median gross rent" value={metricLabel(selected, "rent")} />
        <KV
          label="Rank on this metric"
          value={selRank > 0 ? "#" + selRank + " of " + ranked.length + " shown" : "Outside the current region filter"}
        />
        <PrimaryButton label="Compare this city" onPress={() => compareCity(selected.id)} />
      </Card>

      {mapLayer === "jobs" ? (
        <Card>
          <Heading>LEHD/LODES Job Clusters · Phase 2 preview</Heading>
          <KV label="Status" value="Concept preview, data not loaded" />
          <KV label="Source" value="U.S. Census Bureau, Longitudinal Employer-Household Dynamics (LEHD), LODES workplace jobs" />
          <KV
            label="What it surfaces"
            value="Where jobs concentrate inside and around a metro, as clusters on the 3D Map, so a move can be weighed against where work is."
          />
          <KV
            label="Beacons on the map"
            value="Violet beacons mark the 12 largest cities shown, by total population, to preview where the layer will appear. They are not LODES job counts."
          />
          <KV label="Where it lives" value="Inside the Phase 2 3D Map only" />
          <KV label="Left out on purpose" value="Standalone commute tooling and FCC broadband layers" />
          <KV label={"Values for " + selected.name} value="Not loaded yet. No job counts are shown until LODES is joined." />
        </Card>
      ) : (
        <Card>
          <Heading>Leaders on this metric</Heading>
          {ranked.slice(0, 8).map((city, index) => (
            <Pressable key={city.id} onPress={() => setMapSelected(city.id)} style={styles.leader}>
              <Text style={styles.rank}>{index + 1}</Text>
              <Text style={styles.leaderName}>{city.label}</Text>
              <Text style={styles.leaderValue}>{metricLabel(city, mapMetric)}</Text>
            </Pressable>
          ))}
        </Card>
      )}
    </ScrollView>
  );
}

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 12, paddingBottom: 180 },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  switchLabel: {
    flex: 1,
    fontFamily: FontFamily.medium,
    color: colors.textSecondary,
    fontSize: 14,
  },
  legend: { flexDirection: "row", alignItems: "center", gap: 6, maxWidth: "100%" },
  legendText: { fontFamily: FontFamily.regular, color: colors.muted, fontSize: 12, flexShrink: 1 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  beacon: { width: 6, height: 12, borderRadius: 3 },
  leader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  rank: { width: 20, fontFamily: FontFamily.semibold, color: colors.muted },
  leaderName: { flex: 1, fontFamily: FontFamily.medium, color: colors.text, fontSize: 14 },
  leaderValue: { fontFamily: FontFamily.semibold, color: colors.textSecondary, fontSize: 13 },
});
}
