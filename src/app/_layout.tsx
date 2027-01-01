import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { Onboarding } from "@/components/Onboarding";
import { SavedPanel } from "@/components/SavedPanel";
import { ShareCard } from "@/components/ShareCard";
import { Splash, splashAlreadySeen } from "@/components/Splash";
import { AppStateProvider } from "@/state/AppState";
import { ThemeProvider, useTheme } from "@/state/Theme";

SplashScreen.preventAutoHideAsync();

function markWebAppReady(): void {
  if (Platform.OS !== "web" || typeof window === "undefined") return;
  const mark = (window as Window & { __ppMarkAppReady?: () => void }).__ppMarkAppReady;
  mark?.();
}

function ThemedApp() {
  const { scheme, colors } = useTheme();
  return (
    <>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
      </Stack>
      <Onboarding />
      <SavedPanel />
      <ShareCard />
      <Splash />
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (!loaded) return;
    markWebAppReady();
    if (Platform.OS !== "web" && splashAlreadySeen()) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [loaded]);

  if (!loaded) {
    if (Platform.OS === "web") {
      return <View style={styles.bootWeb} />;
    }
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AppStateProvider>
          <ThemedApp />
        </AppStateProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  bootWeb: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
});
