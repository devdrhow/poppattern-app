import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FontFamily } from "@/constants/brand";
import { useAppState } from "@/state/AppState";
import { useColors } from "@/state/Theme";
import { Logo } from "./Logo";

export function AppHeader() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { reopenTour } = useAppState();
  return (
    <View
      style={{
        backgroundColor: colors.bg,
        paddingTop: insets.top + 8,
        paddingHorizontal: 16,
        paddingBottom: 10,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.line,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
        <Logo size={28} />
        <View>
          <Text style={{ fontFamily: FontFamily.bold, color: colors.text, fontSize: 18 }}>poppattern</Text>
          <Text style={{ fontFamily: FontFamily.regular, color: colors.muted, fontSize: 11 }}>People. Data. A Bigger Picture.</Text>
        </View>
      </View>
      <Pressable onPress={reopenTour} style={{ borderRadius: 999, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 12, paddingVertical: 8 }}>
        <Text style={{ fontFamily: FontFamily.semibold, color: colors.textSecondary, fontSize: 13 }}>How to use</Text>
      </Pressable>
    </View>
  );
}
