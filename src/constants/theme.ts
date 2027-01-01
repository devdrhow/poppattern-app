export type AppearancePreference = "system" | "light" | "dark";
export type ColorSchemeName = "light" | "dark";

export interface ThemeColors {
  bg: string;
  bgDeep: string;
  card: string;
  raised: string;
  text: string;
  textSecondary: string;
  muted: string;
  line: string;
  cobalt: string;
  cobaltDeep: string;
  amber: string;
  amberText: string;
  violet: string;
  success: string;
  white: string;
  navy: string;
  onAccent: string;
  mapBg: string;
  mapState: string;
  mapStateMuted: string;
  mapStroke: string;
  pinStroke: string;
  pinCobalt: string;
  pinAmber: string;
  overlay: string;
  searchBg: string;
  searchText: string;
  chipOnBg: string;
  chipOnText: string;
}

export const lightColors: ThemeColors = {
  bg: "#FFFFFF",
  bgDeep: "#F8FAFC",
  card: "#FFFFFF",
  raised: "#F1F5F9",
  text: "#0F172A",
  textSecondary: "#1E293B",
  muted: "#475569",
  line: "#CBD5E1",
  cobalt: "#1D4ED8",
  cobaltDeep: "#1D4ED8",
  amber: "#F59E0B",
  amberText: "#92400E",
  violet: "#6D28D9",
  success: "#047857",
  white: "#FFFFFF",
  navy: "#0F172A",
  onAccent: "#FFFFFF",
  mapBg: "#E2E8F0",
  mapState: "#F8FAFC",
  mapStateMuted: "#E2E8F0",
  mapStroke: "#64748B",
  pinStroke: "#FFFFFF",
  pinCobalt: "#1D4ED8",
  pinAmber: "#B45309",
  overlay: "rgba(15,23,42,0.45)",
  searchBg: "#F8FAFC",
  searchText: "#0F172A",
  chipOnBg: "#0F172A",
  chipOnText: "#FFFFFF",
};

export const darkColors: ThemeColors = {
  bg: "#0F172A",
  bgDeep: "#0B1220",
  card: "#1E293B",
  raised: "#162033",
  text: "#FFFFFF",
  textSecondary: "#E5E7EB",
  muted: "#94A3B8",
  line: "#334155",
  cobalt: "#3B82F6",
  cobaltDeep: "#1D4ED8",
  amber: "#F59E0B",
  amberText: "#F59E0B",
  violet: "#8B5CF6",
  success: "#34D399",
  white: "#FFFFFF",
  navy: "#0F172A",
  onAccent: "#FFFFFF",
  mapBg: "#0B1220",
  mapState: "#1E293B",
  mapStateMuted: "#162033",
  mapStroke: "#475569",
  pinStroke: "#0B1220",
  pinCobalt: "#3B82F6",
  pinAmber: "#F59E0B",
  overlay: "rgba(15,23,42,0.92)",
  searchBg: "#FFFFFF",
  searchText: "#0F172A",
  chipOnBg: "#FFFFFF",
  chipOnText: "#0F172A",
};

export function colorsFor(scheme: ColorSchemeName): ThemeColors {
  return scheme === "dark" ? darkColors : lightColors;
}
