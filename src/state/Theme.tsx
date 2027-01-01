import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Platform, useColorScheme } from "react-native";

import {
  colorsFor,
  type AppearancePreference,
  type ColorSchemeName,
  type ThemeColors,
} from "@/constants/theme";

const APPEARANCE_KEY = "poppattern.appearance";

interface ThemeValue {
  preference: AppearancePreference;
  scheme: ColorSchemeName;
  colors: ThemeColors;
  setPreference: (value: AppearancePreference) => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);

function readWebScheme(): ColorSchemeName | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return null;
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  if (window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
  return null;
}

function applyWebChrome(scheme: ColorSchemeName) {
  if (Platform.OS !== "web" || typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("pp-theme-dark", scheme === "dark");
  root.classList.toggle("pp-theme-light", scheme === "light");
  root.style.colorScheme = scheme;
  const background = scheme === "dark" ? "#0F172A" : "#FFFFFF";
  if (root.classList.contains("pp-splash-seen")) {
    root.style.backgroundColor = background;
    document.body.style.backgroundColor = background;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const nativeScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<AppearancePreference>("system");
  const [webScheme, setWebScheme] = useState<ColorSchemeName | null>(null);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(APPEARANCE_KEY)
      .then((stored) => {
        if (cancelled) return;
        if (stored === "light" || stored === "dark" || stored === "system") setPreferenceState(stored);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const sync = () => setWebScheme(readWebScheme());
    sync();
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const light = window.matchMedia("(prefers-color-scheme: light)");
    dark.addEventListener("change", sync);
    light.addEventListener("change", sync);
    return () => {
      dark.removeEventListener("change", sync);
      light.removeEventListener("change", sync);
    };
  }, []);

  const systemScheme: ColorSchemeName =
    Platform.OS === "web"
      ? webScheme ?? "light"
      : nativeScheme === "dark"
        ? "dark"
        : "light";

  const scheme: ColorSchemeName = preference === "system" ? systemScheme : preference;
  const colors = colorsFor(scheme);

  useEffect(() => {
    applyWebChrome(scheme);
  }, [scheme]);

  const setPreference = useCallback((value: AppearancePreference) => {
    setPreferenceState(value);
    AsyncStorage.setItem(APPEARANCE_KEY, value).catch(() => undefined);
  }, []);

  const value = useMemo<ThemeValue>(
    () => ({ preference, scheme, colors, setPreference }),
    [preference, scheme, colors, setPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider");
  return value;
}

export function useColors(): ThemeColors {
  return useTheme().colors;
}
