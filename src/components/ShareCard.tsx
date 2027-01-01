import { useState } from "react";
import { Modal, Platform, Pressable, Share, StyleSheet, Text, View } from "react-native";

import { Logo } from "@/components/Logo";
import { PLoader } from "@/components/PLoader";
import { PrimaryButton, SecondaryButton } from "@/components/ui";
import { FontFamily } from "@/constants/brand";
import type { ThemeColors } from "@/constants/theme";
import { useColors } from "@/state/Theme";
import { cityById, cityFigures, headlineKeys } from "@/data/cities";
import { shareSentence } from "@/lib/stories";
import { isReliable } from "@/lib/reliability";
import { useAppState } from "@/state/AppState";

const SITE = "https://devdrhow.github.io/poppattern-app/";

async function downloadWebCard(cityLabel: string, sentence: string, figures: { label: string; value: string }[], colors: ThemeColors) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = colors.textSecondary;
  ctx.font = "600 32px Inter, sans-serif";
  ctx.fillText("poppattern · People. Data. A Bigger Picture.", 72, 110);
  ctx.fillStyle = colors.text;
  ctx.font = "700 64px Inter, sans-serif";
  ctx.fillText(cityLabel, 72, 220);
  ctx.fillStyle = colors.textSecondary;
  ctx.font = "400 34px Inter, sans-serif";
  wrapText(ctx, sentence, 72, 300, 930, 46);
  figures.slice(0, 3).forEach((figure, index) => {
    const x = 72 + index * 320;
    ctx.fillStyle = index === 1 ? colors.pinAmber : colors.pinCobalt;
    ctx.fillRect(x, 520, 280, 8);
    ctx.fillStyle = colors.text;
    ctx.font = "700 48px Inter, sans-serif";
    ctx.fillText(figure.value, x, 590);
    ctx.fillStyle = colors.muted;
    ctx.font = "400 24px Inter, sans-serif";
    wrapText(ctx, figure.label, x, 640, 280, 32);
  });
  ctx.fillStyle = colors.muted;
  ctx.font = "400 22px Inter, sans-serif";
  wrapText(
    ctx,
    "Sources: U.S. Census ACS 2020–2024; BEA 2024. Free community information, not a recommendation.",
    72,
    1180,
    930,
    32,
  );
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;
  const file = new File([blob], cityLabel.replace(/[^a-z0-9]+/gi, "-").toLowerCase() + "-poppattern.png", {
    type: "image/png",
  });
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: cityLabel, text: sentence, url: SITE });
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(" ");
  let line = "";
  let top = y;
  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (ctx.measureText(next).width > maxWidth) {
      ctx.fillText(line, x, top);
      line = word;
      top += lineHeight;
    } else {
      line = next;
    }
  }
  if (line) ctx.fillText(line, x, top);
}

export function ShareCard() {
  const colors = useColors();
  const { shareCityId, setShareCityId, stage } = useAppState();
  const [busy, setBusy] = useState(false);
  if (!shareCityId) return null;
  const city = cityById(shareCityId);
  const figures = cityFigures(city);
  const keys = headlineKeys(stage).filter((key) => figures[key] && isReliable(figures[key].tier)).slice(0, 3);
  const sentence = shareSentence(city);

  const share = async () => {
    setBusy(true);
    try {
      if (Platform.OS === "web") {
        await downloadWebCard(
          city.label,
          sentence,
          keys.map((key) => ({ label: figures[key].label, value: figures[key].display })),
          colors,
        );
      } else {
        await Share.share({
          title: city.label,
          message: city.label + "\n" + sentence + "\n" + SITE + "\nFree community information, not a recommendation.",
        });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible animationType="slide" onRequestClose={() => setShareCityId(null)}>
      <View style={[styles.modal, { backgroundColor: colors.bg }]}>
        <View style={[styles.card, { backgroundColor: colors.bg, borderColor: colors.line }]}>
          <View style={styles.head}>
            <Logo size={28} />
            <Text style={[styles.brand, { color: colors.textSecondary }]}>poppattern · People. Data. A Bigger Picture.</Text>
          </View>
          <Text style={[styles.city, { color: colors.text }]}>{city.label}</Text>
          <Text style={[styles.sentence, { color: colors.textSecondary }]}>{sentence}</Text>
          <View style={styles.figures}>
            {keys.map((key, index) => (
              <View key={key} style={[styles.figure, { borderTopColor: index === 1 ? colors.pinAmber : colors.pinCobalt }]}>
                <Text style={[styles.figureValue, { color: colors.text }]}>{figures[key].display}</Text>
                <Text style={[styles.figureLabel, { color: colors.muted }]}>{figures[key].label}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.source, { color: colors.muted }]}>
            Sources: U.S. Census ACS 2020–2024; BEA 2024. Estimates with margins of error available in the app. Free community information, not a recommendation.
          </Text>
        </View>
        {busy ? <PLoader size={48} label="Preparing share card" /> : null}
        <PrimaryButton label={Platform.OS === "web" ? "Download or share card" : "Share"} onPress={share} />
        <SecondaryButton label="Close" onPress={() => setShareCityId(null)} />
        <Pressable onPress={() => setShareCityId(null)}>
          <Text style={[styles.note, { color: colors.muted }]}>Shared cards leave out your home city and interests.</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1, padding: 16, paddingTop: 48, gap: 12 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 14,
  },
  head: { flexDirection: "row", alignItems: "center", gap: 10 },
  brand: { flex: 1, fontFamily: FontFamily.semibold, fontSize: 13 },
  city: { fontFamily: FontFamily.bold, fontSize: 28 },
  sentence: { fontFamily: FontFamily.regular, fontSize: 17, lineHeight: 25 },
  figures: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  figure: { flexGrow: 1, flexBasis: 140, borderTopWidth: 4, paddingTop: 8, gap: 4 },
  figureValue: { fontFamily: FontFamily.bold, fontSize: 22 },
  figureLabel: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 17 },
  source: { fontFamily: FontFamily.regular, fontSize: 12, lineHeight: 18 },
  note: { fontFamily: FontFamily.regular, fontSize: 12, textAlign: "center" },
});
