import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const places = JSON.parse(readFileSync(join(root, "src/data/us-places.json"), "utf8"));
const coords = JSON.parse(readFileSync(join(root, "src/data/city-coords.json"), "utf8"));
const bytes = readFileSync(join(root, "src/data/us-places.json")).length;

if (bytes > 1.5 * 1024 * 1024) {
  throw new Error("us-places.json is " + bytes + " bytes, over the 1.5 MB budget");
}
if (Object.keys(coords).length !== 88) {
  throw new Error("Expected coordinates for 88 covered cities");
}

function miles(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
}

const gastonia = places.find((row) => row[0] === "Gastonia" && row[1] === "NC");
if (!gastonia) throw new Error("Gastonia, NC is missing from the place lookup");
const ranked = Object.entries(coords)
  .map(([label, point]) => ({ label, miles: miles(gastonia[2], gastonia[3], point[0], point[1]) }))
  .sort((a, b) => a.miles - b.miles);
if (ranked[0].label !== "Charlotte, NC") {
  throw new Error("Nearest covered city to Gastonia should be Charlotte, got " + ranked[0].label);
}
if (ranked[0].miles < 15 || ranked[0].miles > 30) {
  throw new Error("Gastonia to Charlotte straight-line miles look wrong: " + ranked[0].miles);
}

console.log("Place lookup check passed:");
console.log("  " + places.length + " places, " + bytes + " bytes");
console.log("  Gastonia, NC nearest is Charlotte, NC at " + ranked[0].miles.toFixed(1) + " mi");
