import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "src/data/app-data.json"), "utf8"));

function npp(city) {
  return Math.round((city.medianIncomeBlack.value * 100) / city.rpp.allItems);
}

function city(name, state) {
  const found = data.cities.find((row) => row.name === name && row.state === state);
  if (!found) throw new Error("Missing " + name + ", " + state);
  return found;
}

if (data.cities.length !== 88) {
  throw new Error("Expected 88 cities, found " + data.cities.length);
}

const atlanta = city("Atlanta", "GA");
const charlotte = city("Charlotte", "NC");
const chicago = city("Chicago", "IL");

const atlantaShare = (atlanta.blackShare.value * 100).toFixed(1);
if (atlantaShare !== "46.0") throw new Error("Atlanta Black share " + atlantaShare);
if (atlanta.medianIncomeBlack.value !== 51197) throw new Error("Atlanta income");
if (npp(atlanta) !== 51167) throw new Error("Atlanta NPP " + npp(atlanta));
if (npp(charlotte) !== 60714) throw new Error("Charlotte NPP " + npp(charlotte));
if (npp(chicago) !== 44253) throw new Error("Chicago NPP " + npp(chicago));

console.log("Sanity checks passed:");
console.log("  Atlanta GA 46.0% Black share, $51,197 median income, NPP $51,167");
console.log("  Charlotte NC NPP $60,714 vs Chicago IL NPP $44,253");
