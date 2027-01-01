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

console.log("Map pin handler check passed: pins use onPress.");
