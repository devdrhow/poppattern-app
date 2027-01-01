import { useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from "react-native";
import Svg, { Circle, Ellipse, G, Line, Path, Rect, Text as SvgText } from "react-native-svg";

import { FontFamily } from "@/constants/brand";
import type { ThemeColors } from "@/constants/theme";
import { useColors } from "@/state/Theme";
import { CITIES, cityById, cityFigures } from "@/data/cities";
import { CITY_XY, REGION_BOX, US_STATES, fitBox } from "@/data/map-geometry";
import type { City, MapLayer, MapMetric, RegionFilter } from "@/data/types";
import { canDisplay } from "@/lib/reliability";

const MAX_ZOOM = 48;
const GROUP_PX = 48;
const HIT_PX = 22;

function metricKey(metric: MapMetric) {
  if (metric === "share") return "share";
  if (metric === "home") return "home";
  if (metric === "rent") return "rent";
  return "npp";
}

function metricValue(city: City, metric: MapMetric): string {
  const figure = cityFigures(city)[metricKey(metric)];
  if (figure.tier === "hide") return "Not enough reliable data";
  return figure.display;
}

function metricNumber(city: City, metric: MapMetric): number | null {
  const figure = cityFigures(city)[metricKey(metric)];
  if (!canDisplay(figure.tier) || figure.value == null) return null;
  return figure.value;
}

function xyOf(city: City): [number, number] {
  return CITY_XY[city.id] ?? [480, 300];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

interface Marker {
  city: City;
  x: number;
  y: number;
  sx: number;
  sy: number;
}

interface Cluster {
  id: string;
  cities: City[];
  x: number;
  y: number;
  sx: number;
  sy: number;
}

function clusterMarkers(markers: Marker[]): Cluster[] {
  const parent = markers.map((_, index) => index);
  const find = (index: number): number => (parent[index] === index ? index : (parent[index] = find(parent[index])));
  for (let i = 0; i < markers.length; i++) {
    for (let j = i + 1; j < markers.length; j++) {
      const dx = markers[i].sx - markers[j].sx;
      const dy = markers[i].sy - markers[j].sy;
      if (dx * dx + dy * dy <= GROUP_PX * GROUP_PX) parent[find(j)] = find(i);
    }
  }
  const groups = new Map<number, Marker[]>();
  markers.forEach((marker, index) => {
    const root = find(index);
    const list = groups.get(root) ?? [];
    list.push(marker);
    groups.set(root, list);
  });
  return [...groups.values()].map((list) => {
    const x = list.reduce((sum, item) => sum + item.x, 0) / list.length;
    const y = list.reduce((sum, item) => sum + item.y, 0) / list.length;
    const sx = list.reduce((sum, item) => sum + item.sx, 0) / list.length;
    const sy = list.reduce((sum, item) => sum + item.sy, 0) / list.length;
    return {
      id: list.map((item) => item.city.id).sort().join("|"),
      cities: list.map((item) => item.city).sort((a, b) => a.label.localeCompare(b.label)),
      x,
      y,
      sx,
      sy,
    };
  });
}

export function UsMap({
  metric,
  layer,
  region,
  selectedId,
  zoom,
  onSelect,
  onZoomChange,
}: {
  metric: MapMetric;
  layer: MapLayer;
  region: RegionFilter;
  selectedId: string;
  zoom: number;
  onSelect: (id: string) => void;
  onZoomChange: (zoom: number) => void;
}) {
  const colors = useColors();
  const styles = makeStyles(colors);
  const [size, setSize] = useState({ w: 640, h: 400 });
  const [center, setCenter] = useState<[number, number] | null>(null);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const wrapRef = useRef<View | null>(null);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null);
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const model = useMemo(() => {
    const shown = CITIES.filter((city) => region === "All" || city.region === region);
    const ranked = [...shown]
      .filter((city) => metricNumber(city, metric) != null && cityFigures(city)[metricKey(metric)].tier === "show")
      .sort((a, b) => {
        const av = metricNumber(a, metric) ?? 0;
        const bv = metricNumber(b, metric) ?? 0;
        return metric === "rent" ? av - bv : bv - av;
      });
    const topIds = new Set(ranked.slice(0, Math.ceil(ranked.length / 4)).map((city) => city.id));
    const jobIds = new Set([...shown].sort((a, b) => b.totalPop - a.totalPop).slice(0, 12).map((city) => city.id));
    const selected = cityById(selectedId);
    const base = fitBox(REGION_BOX[region]);
    const vw = base[2] / zoom;
    const vh = base[3] / zoom;
    const selectedShown = shown.some((city) => city.id === selected.id);
    const fallback: [number, number] = selectedShown ? xyOf(selected) : [base[0] + base[2] / 2, base[1] + base[3] / 2];
    const cx = center?.[0] ?? fallback[0];
    const cy = center?.[1] ?? fallback[1];
    const vx = clamp(cx - vw / 2, base[0] - 40, base[0] + base[2] + 40 - vw);
    const vy = clamp(cy - vh / 2, base[1] - 40, base[1] + base[3] + 40 - vh);
    const unit = vw / Math.max(size.w, 1);
    const markers: Marker[] = shown.map((city) => {
      const [x, y] = xyOf(city);
      return { city, x, y, sx: ((x - vx) / vw) * size.w, sy: ((y - vy) / vh) * size.h };
    });
    const clusters = clusterMarkers(markers);
    const [selX, selY] = xyOf(selected);
    const pillText = selected.name + " · " + metricValue(selected, metric);
    const pillW = Math.max(120, pillText.length * 7.2 + 18) * unit;
    const pillH = 24 * unit;
    let pillX = selX - pillW / 2;
    pillX = clamp(pillX, vx + 4 * unit, vx + vw - pillW - 4 * unit);
    const pillAbove = selY - 36 * unit - pillH > vy;
    const pillY = pillAbove ? selY - 28 * unit - pillH : selY + 28 * unit;
    return {
      shown,
      topIds,
      jobIds,
      selected,
      base,
      vx,
      vy,
      vw,
      vh,
      unit,
      clusters,
      selX,
      selY,
      selectedShown,
      pillText,
      pillW,
      pillH,
      pillX,
      pillY,
      pillAbove,
    };
  }, [center, metric, region, selectedId, size.h, size.w, zoom]);

  useEffect(() => {
    setCenter(null);
    setOpenGroup(null);
  }, [region]);

  useEffect(() => {
    if (Platform.OS !== "web") return;
    const node = wrapRef.current as unknown as HTMLElement | null;
    if (!node || typeof node.addEventListener !== "function") return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = node.getBoundingClientRect();
      const next = clamp(zoomRef.current * (event.deltaY < 0 ? 1.12 : 1 / 1.12), 1, MAX_ZOOM);
      const base = fitBox(REGION_BOX[region]);
      const vw = base[2] / zoomRef.current;
      const vh = base[3] / zoomRef.current;
      const nextW = base[2] / next;
      const nextH = base[3] / next;
      const fx = (event.clientX - rect.left) / Math.max(rect.width, 1);
      const fy = (event.clientY - rect.top) / Math.max(rect.height, 1);
      const shown = CITIES.filter((city) => region === "All" || city.region === region);
      const selected = cityById(selectedId);
      const selectedShown = shown.some((city) => city.id === selected.id);
      const fallback: [number, number] = selectedShown ? xyOf(selected) : [base[0] + base[2] / 2, base[1] + base[3] / 2];
      const mapX = (center?.[0] ?? fallback[0]) - vw / 2 + fx * vw;
      const mapY = (center?.[1] ?? fallback[1]) - vh / 2 + fy * vh;
      setCenter([mapX - (fx - 0.5) * nextW, mapY - (fy - 0.5) * nextH]);
      onZoomChange(next);
      setOpenGroup(null);
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [center, onZoomChange, region, selectedId]);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) setSize({ w: width, h: height });
  };

  const touchDistance = (event: GestureResponderEvent) => {
    const touches = event.nativeEvent.touches;
    if (!touches || touches.length < 2) return 0;
    const dx = touches[0].pageX - touches[1].pageX;
    const dy = touches[0].pageY - touches[1].pageY;
    return Math.hypot(dx, dy);
  };

  const zoomToCities = (cities: City[]) => {
    const points = cities.map((city) => xyOf(city));
    const xs = points.map((point) => point[0]);
    const ys = points.map((point) => point[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    let minPair = Infinity;
    let closeA: [number, number] = [(minX + maxX) / 2, (minY + maxY) / 2];
    let closeB: [number, number] = closeA;
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const dist = Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
        if (dist < minPair) {
          minPair = dist;
          closeA = points[i];
          closeB = points[j];
        }
      }
    }
    const base = fitBox(REGION_BOX[region]);
    const spanX = Math.max(maxX - minX, 2);
    const spanY = Math.max(maxY - minY, 2);
    const fitZoom = Math.min((base[2] * 0.62) / spanX, (base[3] * 0.62) / spanY);
    const separateZoom =
      Number.isFinite(minPair) && minPair > 0.05 ? ((GROUP_PX + 20) * base[2]) / (minPair * Math.max(size.w, 1)) : fitZoom;
    const comfortableZoom =
      Number.isFinite(minPair) && minPair > 0.05 ? (132 * base[2]) / (minPair * Math.max(size.w, 1)) : fitZoom;
    const pairPxAtFit = Number.isFinite(minPair) ? (minPair * fitZoom * Math.max(size.w, 1)) / base[2] : GROUP_PX;
    const separatedZoom = clamp(Math.min(Math.max(fitZoom, separateZoom), Math.max(separateZoom, comfortableZoom)), 1, MAX_ZOOM);
    const groupFitsWhenSeparated = (spanX * separatedZoom) / base[2] <= 0.84 && (spanY * separatedZoom) / base[3] <= 0.84;
    const canFrameSeparated = pairPxAtFit >= GROUP_PX + 8 || groupFitsWhenSeparated;
    const next = canFrameSeparated ? clamp(pairPxAtFit >= GROUP_PX + 8 ? fitZoom : Math.max(fitZoom, separatedZoom), 1, MAX_ZOOM) : separatedZoom;
    const nearby = points.filter(
      (point) => Math.hypot(point[0] - closeA[0], point[1] - closeA[1]) <= 4.5 || Math.hypot(point[0] - closeB[0], point[1] - closeB[1]) <= 4.5,
    );
    const localFocus: [number, number] = [
      nearby.reduce((sum, point) => sum + point[0], 0) / Math.max(nearby.length, 1),
      nearby.reduce((sum, point) => sum + point[1], 0) / Math.max(nearby.length, 1),
    ];
    const focus: [number, number] = canFrameSeparated ? [(minX + maxX) / 2, (minY + maxY) / 2] : localFocus;
    setCenter(focus);
    onZoomChange(next);
    setOpenGroup(null);
  };

  const {
    topIds,
    jobIds,
    selected,
    shown,
    vx,
    vy,
    vw,
    vh,
    unit,
    clusters,
    selX,
    selY,
    selectedShown,
    pillText,
    pillW,
    pillH,
    pillX,
    pillY,
    pillAbove,
  } = model;

  const openCluster = clusters.find((cluster) => cluster.id === openGroup) ?? null;
  const px = (value: number) => value * unit;
  const popoverMaxH = Math.max(132, size.h - 16);
  const popoverListCap = Math.max(72, Math.min(popoverMaxH - 96, size.h - 112));
  const popoverListH = openCluster ? Math.min(popoverListCap, Math.max(44, openCluster.cities.length * 44)) : 44;
  const popoverH = Math.min(popoverMaxH, 78 + popoverListH);
  const popoverLeft = openCluster ? clamp(openCluster.sx - 110, 8, Math.max(8, size.w - 228)) : 8;
  const popoverBelow = openCluster ? openCluster.sy + 18 : 8;
  const popoverTop = openCluster
    ? popoverBelow + popoverH <= size.h - 8
      ? popoverBelow
      : clamp(openCluster.sy - 18 - popoverH, 8, Math.max(8, size.h - popoverH - 8))
    : 8;

  return (
    <View
      ref={wrapRef as never}
      style={[styles.wrap, openGroup ? styles.wrapOpen : null]}
      onLayout={onLayout}
      onTouchStart={(event) => {
        const dist = touchDistance(event);
        if (dist > 0) pinch.current = { dist, zoom };
      }}
      onTouchMove={(event) => {
        const dist = touchDistance(event);
        if (pinch.current && dist > 0) {
          onZoomChange(clamp(pinch.current.zoom * (dist / pinch.current.dist), 1, MAX_ZOOM));
          setOpenGroup(null);
        }
      }}
      onTouchEnd={() => {
        pinch.current = null;
      }}
      onStartShouldSetResponder={() => false}
    >
      <View
        style={[StyleSheet.absoluteFill, styles.mapClip]}
        onStartShouldSetResponder={() => false}
        onMoveShouldSetResponder={(event) => {
          if (!drag.current) {
            drag.current = {
              x: event.nativeEvent.pageX,
              y: event.nativeEvent.pageY,
              cx: vx + vw / 2,
              cy: vy + vh / 2,
              moved: false,
            };
          }
          return true;
        }}
        onResponderGrant={(event) => {
          drag.current = {
            x: event.nativeEvent.pageX,
            y: event.nativeEvent.pageY,
            cx: vx + vw / 2,
            cy: vy + vh / 2,
            moved: false,
          };
        }}
        onResponderMove={(event) => {
          if (!drag.current || pinch.current) return;
          const dx = event.nativeEvent.pageX - drag.current.x;
          const dy = event.nativeEvent.pageY - drag.current.y;
          if (Math.hypot(dx, dy) < 6) return;
          drag.current.moved = true;
          setOpenGroup(null);
          setCenter([drag.current.cx - (dx / size.w) * vw, drag.current.cy - (dy / size.h) * vh]);
        }}
        onResponderRelease={() => {
          drag.current = null;
        }}
      >
        <Svg
          viewBox={`${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`}
          width="100%"
          height="100%"
          accessibilityLabel="Map of the contiguous United States with poppattern cities"
        >
          <Rect x={-2000} y={-2000} width={5000} height={5000} fill={colors.mapBg} onPress={() => setOpenGroup(null)} />
          {US_STATES.map((state) => (
            <Path
              key={state.abbr}
              d={state.d}
              fill={region === "All" || state.region === region ? colors.mapState : colors.mapStateMuted}
              stroke={colors.mapStroke}
              strokeWidth={px(1.1)}
              strokeLinejoin="round"
            />
          ))}
          {layer === "jobs"
            ? shown
                .filter((city) => jobIds.has(city.id))
                .map((city) => {
                  const [x, y] = xyOf(city);
                  const bx = x + px(16);
                  const by = y - px(18);
                  const hgt = px(22 + 16 * (city.totalPop / 8500000));
                  return (
                    <G key={"job-" + city.id} pointerEvents="none">
                      <Ellipse cx={bx} cy={by} rx={px(8)} ry={px(3.5)} fill="none" stroke={colors.violet} strokeWidth={px(1.6)} />
                      <Rect x={bx - px(2.2)} y={by - hgt} width={px(4.4)} height={hgt} rx={px(2)} fill={colors.violet} fillOpacity={0.75} />
                      <Ellipse cx={bx} cy={by - hgt} rx={px(2.2)} ry={px(1.1)} fill={colors.violet} />
                    </G>
                  );
                })
            : null}
          {clusters.map((cluster) => {
            if (cluster.cities.length > 1) {
              return (
                <G
                  key={cluster.id}
                  onPress={() => setOpenGroup(cluster.id)}
                  accessibilityLabel={cluster.cities.length + " cities close together: " + cluster.cities.map((city) => city.label).join(", ")}
                >
                  <Circle cx={cluster.x} cy={cluster.y} r={px(11)} fill={colors.card} stroke={colors.pinAmber} strokeWidth={px(1.6)} />
                  <SvgText
                    x={cluster.x}
                    y={cluster.y}
                    textAnchor="middle"
                    alignmentBaseline="central"
                    fontSize={px(11)}
                    fontWeight="700"
                    fill={colors.text}
                  >
                    {String(cluster.cities.length)}
                  </SvgText>
                  <Circle cx={cluster.x} cy={cluster.y} r={px(HIT_PX)} fill="transparent" />
                </G>
              );
            }
            const city = cluster.cities[0];
            const top = topIds.has(city.id);
            const isSel = city.id === selected.id;
            const r = px(isSel ? 8 : 6.5);
            return (
              <G key={city.id} onPress={() => onSelect(city.id)} accessibilityLabel={"Select " + city.label}>
                {isSel ? (
                  <Circle cx={cluster.x} cy={cluster.y} r={px(13)} fill="none" stroke={top ? colors.pinAmber : colors.pinCobalt} strokeWidth={px(2)} pointerEvents="none" />
                ) : null}
                <Circle cx={cluster.x} cy={cluster.y} r={r} fill={top ? colors.pinAmber : colors.pinCobalt} stroke={colors.pinStroke} strokeWidth={px(1.2)} />
                <Circle cx={cluster.x} cy={cluster.y} r={px(HIT_PX)} fill="transparent" />
              </G>
            );
          })}
          {selectedShown ? (
            <G pointerEvents="none">
              <Line
                x1={selX}
                y1={pillAbove ? selY - px(12) : selY + px(12)}
                x2={selX}
                y2={pillAbove ? pillY + pillH : pillY}
                stroke={colors.muted}
                strokeWidth={px(1.2)}
              />
              <Rect
                x={pillX}
                y={pillY}
                width={pillW}
                height={pillH}
                rx={pillH / 2}
                fill={colors.card}
                stroke={topIds.has(selected.id) ? colors.pinAmber : colors.pinCobalt}
                strokeWidth={px(1.4)}
              />
              <SvgText
                x={pillX + pillW / 2}
                y={pillY + pillH / 2}
                textAnchor="middle"
                alignmentBaseline="central"
                fontSize={px(12)}
                fontWeight="600"
                fill={colors.text}
              >
                {pillText}
              </SvgText>
            </G>
          ) : null}
        </Svg>
      </View>
      {openCluster ? (
        <View style={[styles.popover, { left: popoverLeft, top: popoverTop, maxHeight: popoverMaxH }]}>
          <Text style={styles.popoverTitle}>{openCluster.cities.length} cities here</Text>
          <View style={{ height: popoverListH, overflow: "hidden" }}>
            <ScrollView style={{ flex: 1 }} nestedScrollEnabled>
              {openCluster.cities.map((city) => (
                <Pressable
                  key={city.id}
                  onPress={() => {
                    onSelect(city.id);
                    setOpenGroup(null);
                  }}
                  style={styles.popoverRow}
                  accessibilityRole="button"
                  accessibilityLabel={"Select " + city.label}
                >
                  <Text style={styles.popoverName}>{city.label}</Text>
                  <Text style={styles.popoverStat}>{metricValue(city, metric)}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
          <Pressable onPress={() => zoomToCities(openCluster.cities)} style={styles.zoomFit} accessibilityRole="button" accessibilityLabel="Zoom to fit these cities">
            <Text style={styles.zoomFitText}>Zoom to fit</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

export const MAP_MAX_ZOOM = MAX_ZOOM;

function makeStyles(colors: ThemeColors) {
  return StyleSheet.create({
  wrap: {
    width: "100%",
    aspectRatio: 960 / 600,
    borderRadius: 16,
    overflow: "visible",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.mapBg,
    zIndex: 1,
  },
  wrapOpen: {
    zIndex: 20,
  },
  mapClip: {
    overflow: "hidden",
    borderRadius: 16,
  },
  popover: {
    position: "absolute",
    width: 220,
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 6,
    zIndex: 30,
    overflow: "hidden",
  },
  popoverTitle: { fontFamily: FontFamily.semibold, color: colors.text, fontSize: 13 },
  popoverRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, minHeight: 44, paddingVertical: 8 },
  popoverName: { flex: 1, fontFamily: FontFamily.medium, color: colors.text, fontSize: 13 },
  popoverStat: { fontFamily: FontFamily.semibold, color: colors.textSecondary, fontSize: 12 },
  zoomFit: { marginTop: 4, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 8, backgroundColor: colors.cobaltDeep },
  zoomFitText: { fontFamily: FontFamily.semibold, color: colors.onAccent, fontSize: 13 },
});
}
