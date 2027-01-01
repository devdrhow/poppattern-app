import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "src/components/UsMap.tsx"), "utf8");

if (!source.includes("onPress={() => onSelect(city.id)}")) {
  throw new Error("Map pins must use onPress so react-native-svg keeps the tap handler on web and native.");
}
if (source.includes("onClick:")) {
  throw new Error("Map pins must not pass onClick. react-native-svg overwrites onClick with onPress, which drops the handler when onPress is missing.");
}
if (source.includes("<G") && source.includes('accessibilityRole="button"') && source.includes("<G\n              onPress") && source.includes('accessibilityRole="button"\n              accessibilityLabel={"Select "')) {
  throw new Error("Do not put accessibilityRole=button on SVG pin groups. On web that renders an HTML button and the pins collapse to zero size.");
}
if (!source.includes("vw / Math.max(size.w, 1)")) {
  throw new Error("Map markers must be sized in screen pixels so zooming in does not enlarge the pins.");
}
if (!source.includes("clusterMarkers")) {
  throw new Error("Map markers that still overlap must be grouped.");
}
if (!source.includes("Zoom to fit these cities") || !source.includes("maxHeight: popoverMaxH") || !source.includes("height: popoverListH") || !source.includes("openCluster.cities.length * 44")) {
  throw new Error("The city-group list must stay inside the map so Zoom to fit remains tappable.");
}
if (!source.includes("separateZoom") || !source.includes("Math.max(size.w, 1)")) {
  throw new Error("Zoom to fit must use the map width so nearby cities separate on a phone-sized map.");
}
if (!source.includes("pairPxAtFit") || !source.includes("comfortableZoom") || !source.includes("groupFitsWhenSeparated")) {
  throw new Error("Zoom to fit must separate nearby cities and keep a wide group framed when separation would hide it.");
}
if (!source.includes("GROUP_PX = 48")) {
  throw new Error("Cities must stay grouped until their 44px tap targets no longer overlap.");
}

console.log("Map pin handler check passed: pins use onPress.");
