import { StyleSheet, Text, View } from "react-native";

import { Brand, FontFamily } from "@/constants/brand";
import { figureNote } from "@/data/cities";
import type { Figure } from "@/data/types";
import { HIDDEN_COPY } from "@/lib/reliability";

export function FigureValue({ figure, showMoe }: { figure: Figure; showMoe?: boolean }) {
  const note = figureNote(figure.tier);
  return (
    <View style={styles.wrap}>
      <Text style={[styles.value, figure.tier === "hide" && styles.hidden]}>
        {figure.tier === "hide" ? HIDDEN_COPY : figure.display}
      </Text>
      {note ? <Text style={[styles.note, figure.tier === "caution" && styles.caution]}>{note}</Text> : null}
      {showMoe && figure.tier !== "hide" && figure.moe != null ? (
        <Text style={styles.moe}>
          Margin of error: {figure.kind === "percent" ? figure.moe.toFixed(1) + " pts" : figure.moe.toLocaleString("en-US")}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 2 },
  value: { fontFamily: FontFamily.semibold, color: Brand.white, fontSize: 15, lineHeight: 21 },
  hidden: { color: Brand.muted },
  note: { fontFamily: FontFamily.medium, color: Brand.muted, fontSize: 12 },
  caution: { color: Brand.amber },
  moe: { fontFamily: FontFamily.regular, color: Brand.muted, fontSize: 12 },
});
