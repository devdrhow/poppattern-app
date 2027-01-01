import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = process.argv[2] || "/tmp/gazetteer/2024_Gaz_place_national.txt";
const lines = readFileSync(source, "utf8").split(/\r?\n/).filter(Boolean);
const header = lines[0].split("\t").map((cell) => cell.trim());
const idx = Object.fromEntries(header.map((name, i) => [name, i]));

const SUFFIX = /\s+(city|town|village|borough|city and borough|municipality|CDP|comunidad|zona urbana|urbana|township)$/i;

function cleanName(name) {
  return name.replace(SUFFIX, "").trim();
}

const places = [];
const byGeoid = new Map();
for (const line of lines.slice(1)) {
  const cols = line.split("\t");
  const state = (cols[idx.USPS] || "").trim();
  const geoid = (cols[idx.GEOID] || "").trim();
  const name = cleanName((cols[idx.NAME] || "").trim());
  const lat = Number(cols[idx.INTPTLAT]);
  const lon = Number(cols[idx.INTPTLONG]);
  if (!state || !name || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
  const row = [name, state, Number(lat.toFixed(4)), Number(lon.toFixed(4))];
  places.push(row);
  byGeoid.set(geoid, row);
}

const cities = JSON.parse(readFileSync(join(root, "src/data/app-data.json"), "utf8")).cities;
const coords = {};
const missing = [];
for (const city of cities) {
  const geoid = String(city.stateFips).padStart(2, "0") + String(city.placeFips).padStart(5, "0");
  const row = byGeoid.get(geoid);
  if (!row) {
    missing.push(city.name + ", " + city.state + " " + geoid);
    continue;
  }
  coords[city.name + ", " + city.state] = [row[2], row[3]];
}

if (missing.length) {
  throw new Error("Missing Gazetteer coordinates for: " + missing.join("; "));
}

mkdirSync(join(root, "src/data"), { recursive: true });
const placesPath = join(root, "src/data/us-places.json");
const coordsPath = join(root, "src/data/city-coords.json");
writeFileSync(placesPath, JSON.stringify(places));
writeFileSync(coordsPath, JSON.stringify(coords));
console.log("places", places.length, "bytes", readFileSync(placesPath).length);
console.log("coords", Object.keys(coords).length, "bytes", readFileSync(coordsPath).length);
const gastonia = places.find((row) => row[0] === "Gastonia" && row[1] === "NC");
const charlotte = coords["Charlotte, NC"];
console.log("Gastonia", gastonia, "Charlotte", charlotte);
