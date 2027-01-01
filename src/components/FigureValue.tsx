import { Text, View } from "react-native";

import { FontFamily } from "@/constants/brand";
import { figureNote } from "@/data/cities";
import type { Figure } from "@/data/types";
import { HIDDEN_COPY } from "@/lib/reliability";
import { useColors } from "@/state/Theme";

export function FigureValue({ figure, showMoe }: { figure: Figure; showMoe?: boolean }) {
  const colors = useColors();
  const note = figureNote(figure.tier);
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ fontFamily: FontFamily.semibold, color: figure.tier === "hide" ? colors.muted : colors.text, fontSize: 15, lineHeight: 21 }}>
        {figure.tier === "hide" ? HIDDEN_COPY : figure.display}
      </Text>
      {note ? (
        <Text style={{ fontFamily: FontFamily.medium, color: figure.tier === "caution" ? colors.amberText : colors.muted, fontSize: 12 }}>{note}</Text>
      ) : null}
      {showMoe && figure.tier !== "hide" && figure.moe != null ? (
        <Text style={{ fontFamily: FontFamily.regular, color: colors.muted, fontSize: 12 }}>
          Margin of error: {figure.kind === "percent" ? figure.moe.toFixed(1) + " pts" : figure.moe.toLocaleString("en-US")}
        </Text>
      ) : null}
    </View>
  );
}
