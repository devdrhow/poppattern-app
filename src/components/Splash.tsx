import { Image } from "expo-image";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Platform, Pressable, StyleSheet } from "react-native";

const SEEN_KEY = "poppattern-splash-seen";
const PLAY_MS = 3000;
const FADE_MS = 400;
const REDUCED_MS = 800;

const GIF = require("@/assets/splash/poppattern-splash.gif");
const FINAL = require("@/assets/splash/splash-final.png");

let nativeSeen = false;

export function splashAlreadySeen(): boolean {
  if (Platform.OS === "web") {
    try {
      return sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      return false;
    }
  }
  return nativeSeen;
}

function markSeen(): void {
  nativeSeen = true;
  if (Platform.OS === "web") {
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* sessionStorage can throw when storage is blocked */
    }
  }
}

function hideBootSplash(): void {
  if (Platform.OS !== "web" || typeof window === "undefined") return;
  const hide = (window as Window & { __ppHideBootSplash?: () => void }).__ppHideBootSplash;
  hide?.();
}

export function Splash() {
  const [phase, setPhase] = useState<"show" | "leave" | "done">(() =>
    Platform.OS === "web" || splashAlreadySeen() ? "done" : "show",
  );
  const [reduceMotion, setReduceMotion] = useState(false);
  const [motionReady, setMotionReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (Platform.OS === "web") return;
    if (phase === "done" && splashAlreadySeen()) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [phase]);

  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (cancelled) return;
        setReduceMotion(enabled);
        setMotionReady(true);
      })
      .catch(() => {
        if (!cancelled) setMotionReady(true);
      });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      cancelled = true;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (phase !== "show" || !playing || !motionReady) return;
    markSeen();
    const hold = reduceMotion ? REDUCED_MS : PLAY_MS;
    const id = setTimeout(() => {
      setPhase(reduceMotion ? "done" : "leave");
    }, hold);
    return () => clearTimeout(id);
  }, [phase, playing, reduceMotion, motionReady]);

  useEffect(() => {
    if (phase !== "leave") return;
    const id = setTimeout(() => setPhase("done"), FADE_MS);
    return () => clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "done" || Platform.OS !== "web") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      markSeen();
      hideBootSplash();
      setPhase(reduceMotion ? "done" : "leave");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, reduceMotion]);

  if (phase === "done") return null;

  const skip = () => {
    markSeen();
    hideBootSplash();
    setPhase(reduceMotion ? "done" : "leave");
  };

  return (
    <Pressable
      onPress={skip}
      accessibilityRole="button"
      accessibilityLabel="Skip splash"
      style={[styles.splash, phase === "leave" && styles.leaving]}
    >
      <Image
        source={reduceMotion ? FINAL : GIF}
        style={styles.image}
        contentFit="contain"
        accessibilityLabel={reduceMotion ? "poppattern logo" : "poppattern splash animation"}
        onLoad={() => {
          setPlaying(true);
          SplashScreen.hideAsync().catch(() => undefined);
        }}
        onError={() => {
          markSeen();
          SplashScreen.hideAsync().catch(() => undefined);
          setPhase("done");
        }}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  splash: {
    ...StyleSheet.absoluteFill,
    zIndex: 50,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  leaving: {
    opacity: 0,
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
