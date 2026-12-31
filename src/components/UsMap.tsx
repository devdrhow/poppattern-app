import { useMemo } from "react";
import { Platform, StyleSheet, View } from "react-native";
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";

import { Brand } from "@/constants/brand";
import { CITIES, cityById, cityFigures } from "@/data/cities";
import { CITY_XY, REGION_BOX, US_STATES, fitBox } from "@/data/map-geometry";
import type { City, MapLayer, MapMetric, RegionFilter } from "@/data/types";
import { canDisplay } from "@/lib/reliability";

function metricKey(metric: MapMetric) {
  if (metric === "share") return "share";
  if (metric === "home") return "home";
  if (metric === "rent") return "rent";
  return "npp";
}

function metricValue(city: City, metric: MapMetric): string {
  const figure = cityFigures(city)[metricKey(metric)];
  if (figure.tier === "hide") return "Not enough reliable data";
  return figure.label + " " + figure.display;
}

function metricNumber(city: City, metric: MapMetric): number | null {
  const figure = cityFigures(city)[metricKey(metric)];
  if (!canDisplay(figure.tier) || figure.value == null) return null;
  return figure.value;
}

function xyOf(city: City): [number, number] {
  return CITY_XY[city.id] ?? [480, 300];
}

export function UsMap({
  metric,
  layer,
  region,
  selectedId,
  zoom,
  onSelect,
}: {
  metric: MapMetric;
  layer: MapLayer;
  region: RegionFilter;
  selectedId: string;
  zoom: number;
  onSelect: (id: string) => void;
}) {
  const model = useMemo(() => {
    const shown = CITIES.filter((city) => region === "All" || city.region === region);
    const ranked = [...shown]
      .filter((city) => metricNumber(city, metric) != null && cityFigures(city)[metricKey(metric)].tier === "show")
      .sort((a, b) => {
        const av = metricNumber(a, metric) ?? 0;
        const bv = metricNumber(b, metric) ?? 0;
        return metric === "rent" ? av - bv : bv - av;
      });
    const topCut = Math.ceil(ranked.length / 4);
    const topIds = new Set(ranked.slice(0, topCut).map((city) => city.id));
    const jobIds = new Set(
      [...shown].sort((a, b) => b.totalPop - a.totalPop).slice(0, 12).map((city) => city.id),
    );
    const selected = cityById(selectedId);
    const base = fitBox(REGION_BOX[region]);
    const vw = base[2] / zoom;
    const vh = base[3] / zoom;
    let vx = base[0] + (base[2] - vw) / 2;
    let vy = base[1] + (base[3] - vh) / 2;
    if (zoom > 1 && shown.some((city) => city.id === selected.id)) {
      const [sx, sy] = xyOf(selected);
      vx = Math.min(Math.max(sx - vw / 2, base[0] - 40), base[0] + base[2] + 40 - vw);
      vy = Math.min(Math.max(sy - vh / 2, base[1] - 40), base[1] + base[3] + 40 - vh);
    }
    const u = 2.2 * Math.sqrt(vw / 960);
    const vals = shown.map((city) => metricNumber(city, metric)).filter((value): value is number => value != null);
    const vmin = vals.length ? Math.min(...vals) : 0;
    const vmax = vals.length ? Math.max(...vals) : 1;
    const pinR = (city: City) => {
      const value = metricNumber(city, metric);
      if (value == null) return 4 * u;
      const t = vmax > vmin ? (value - vmin) / (vmax - vmin) : 0.5;
      const s = metric === "rent" ? 1 - t : t;
      return (4 + 4 * s) * u;
    };
    const ordered = [...shown].sort((a, b) => (a.id === selected.id ? 1 : b.id === selected.id ? -1 : 0));
    const [selX, selY] = xyOf(selected);
    const selShown = shown.some((city) => city.id === selected.id);
    const pillText = selected.name + " · " + metricValue(selected, metric);
    const pillW = (pillText.length * 6.6 + 18) * u;
    const pillH = 24 * u;
    let pillX = selX - pillW / 2;
    pillX = Math.min(Math.max(pillX, vx + 4 * u), vx + vw - pillW - 4 * u);
    const pillAbove = selY - 46 * u - pillH > vy;
    const pillY = pillAbove ? selY - 30 * u - pillH : selY + 30 * u;
    return {
      shown,
      topIds,
      jobIds,
      selected,
      vx,
      vy,
      vw,
      vh,
      u,
      pinR,
      ordered,
      selX,
      selY,
      selShown,
      pillText,
      pillW,
      pillH,
      pillX,
      pillY,
      pillAbove,
    };
  }, [metric, region, selectedId, zoom]);

  const {
    shown,
    topIds,
    jobIds,
    selected,
    vx,
    vy,
    vw,
    vh,
    u,
    pinR,
    ordered,
    selX,
    selY,
    selShown,
    pillText,
    pillW,
    pillH,
    pillX,
    pillY,
    pillAbove,
  } = model;

  return (
    <View style={styles.wrap}>
      <Svg
        viewBox={`${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`}
        width="100%"
        height="100%"
        accessibilityLabel="Map of the contiguous United States with poppattern cities"
      >
        <Rect x={-2000} y={-2000} width={5000} height={5000} fill={Brand.navyDeep} />
        {US_STATES.map((state) => (
          <Path
            key={state.abbr}
            d={state.d}
            fill={region === "All" || state.region === region ? Brand.navyCard : Brand.navyRaised}
            stroke="#475569"
            strokeWidth={0.9 * u}
            strokeLinejoin="round"
          />
        ))}
        {layer === "jobs"
          ? shown
              .filter((city) => jobIds.has(city.id))
              .map((city) => {
                const [x, y] = xyOf(city);
                const hgt = (26 + 30 * (city.totalPop / 8500000)) * u * 1.2;
                return (
                  <G key={"job-" + city.id}>
                    <Ellipse cx={x} cy={y} rx={14 * u} ry={6 * u} fill="none" stroke={Brand.violet} strokeWidth={2 * u} />
                    <Ellipse cx={x} cy={y} rx={11 * u} ry={4.5 * u} fill={Brand.violet} fillOpacity={0.28} />
                    <Rect
                      x={x - 3.2 * u}
                      y={y - hgt}
                      width={6.4 * u}
                      height={hgt}
                      rx={3 * u}
                      fill={Brand.violet}
                      fillOpacity={0.7}
                    />
                    <Ellipse cx={x} cy={y - hgt} rx={3.2 * u} ry={1.4 * u} fill={Brand.violet} />
                  </G>
                );
              })
          : null}
        {ordered.map((city) => {
          const [x, y] = xyOf(city);
          const top = topIds.has(city.id);
          const isSel = city.id === selected.id;
          const r = pinR(city) * (isSel ? 1.25 : 1);
          return (
            <G
              key={city.id}
              {...(Platform.OS === "web"
                ? { onClick: () => onSelect(city.id) }
                : { onPress: () => onSelect(city.id) })}
            >
              {isSel ? <Circle cx={x} cy={y} r={r + 9 * u} fill={top ? Brand.amber : Brand.cobalt} fillOpacity={0.22} /> : null}
              {isSel ? (
                <Circle
                  cx={x}
                  cy={y}
                  r={r + 4.5 * u}
                  fill="none"
                  stroke={top ? Brand.amber : Brand.cobalt}
                  strokeWidth={2.2 * u}
                />
              ) : null}
              <Circle cx={x} cy={y} r={r} fill={top ? Brand.amber : Brand.cobalt} stroke={Brand.navyDeep} strokeWidth={1.4 * u} />
              <Circle cx={x} cy={y} r={Math.max(14 * u, r + 6 * u)} fill="transparent" />
            </G>
          );
        })}
        {selShown ? (
          <G>
            <Line
              x1={selX}
              y1={pillAbove ? selY - 14 * u : selY + 14 * u}
              x2={selX}
              y2={pillAbove ? pillY + pillH : pillY}
              stroke={Brand.muted}
              strokeWidth={1.2 * u}
            />
            <Rect
              x={pillX}
              y={pillY}
              width={pillW}
              height={pillH}
              rx={pillH / 2}
              fill={Brand.navyCard}
              stroke={topIds.has(selected.id) ? Brand.amber : Brand.cobalt}
              strokeWidth={1.5 * u}
            />
            <SvgText
              x={pillX + pillW / 2}
              y={pillY + pillH / 2}
              textAnchor="middle"
              alignmentBaseline="central"
              fontSize={12.5 * u}
              fontWeight="600"
              fill={Brand.white}
            >
              {pillText}
            </SvgText>
          </G>
        ) : null}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    aspectRatio: 960 / 600,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Brand.line,
    backgroundColor: Brand.navyDeep,
  },
});
