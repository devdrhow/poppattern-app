import rawPlaces from "@/data/us-places.json";
import cityCoords from "@/data/city-coords.json";
import { CITIES } from "@/data/cities";
import type { City, RegionFilter } from "@/data/types";

type PlaceRow = [string, string, number, number];

export interface PlaceHit {
  name: string;
  state: string;
  lat: number;
  lon: number;
  label: string;
}

export interface NearbyCity {
  city: City;
  miles: number;
  band: string;
}

const PLACES = rawPlaces as PlaceRow[];
const COORDS = cityCoords as unknown as Record<string, [number, number]>;

const STATE_NAMES: Record<string, string> = {
  alabama: "AL",
  alaska: "AK",
  arizona: "AZ",
  arkansas: "AR",
  california: "CA",
  colorado: "CO",
  connecticut: "CT",
  delaware: "DE",
  "district of columbia": "DC",
  florida: "FL",
  georgia: "GA",
  hawaii: "HI",
  idaho: "ID",
  illinois: "IL",
  indiana: "IN",
  iowa: "IA",
  kansas: "KS",
  kentucky: "KY",
  louisiana: "LA",
  maine: "ME",
  maryland: "MD",
  massachusetts: "MA",
  michigan: "MI",
  minnesota: "MN",
  mississippi: "MS",
  missouri: "MO",
  montana: "MT",
  nebraska: "NE",
  nevada: "NV",
  "new hampshire": "NH",
  "new jersey": "NJ",
  "new mexico": "NM",
  "new york": "NY",
  "north carolina": "NC",
  "north dakota": "ND",
  ohio: "OH",
  oklahoma: "OK",
  oregon: "OR",
  pennsylvania: "PA",
  "rhode island": "RI",
  "south carolina": "SC",
  "south dakota": "SD",
  tennessee: "TN",
  texas: "TX",
  utah: "UT",
  vermont: "VT",
  virginia: "VA",
  washington: "WA",
  "west virginia": "WV",
  wisconsin: "WI",
  wyoming: "WY",
};

const COVERED = new Set(CITIES.map((city) => city.name.toLowerCase() + "|" + city.state));

export function cityCoordinates(city: City): [number, number] | null {
  return COORDS[city.id] ?? null;
}

export function haversineMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function distanceBand(miles: number): string {
  if (miles <= 5) return "Within 5 mi";
  if (miles <= 10) return "Within 10 mi";
  if (miles <= 15) return "Within 15 mi";
  if (miles <= 25) return "Within 25 mi";
  if (miles <= 50) return "Within 50 mi";
  if (miles <= 100) return "Within 100 mi";
  return "100+ mi";
}

function parseQuery(query: string): { text: string; state: string | null } {
  const raw = query.trim().toLowerCase().replace(/\s+/g, " ");
  const comma = raw.match(/^(.*?),\s*([a-z]{2}|[a-z ]+)$/);
  if (comma) {
    const state = comma[2].length === 2 ? comma[2].toUpperCase() : STATE_NAMES[comma[2]] ?? null;
    return { text: comma[1].trim(), state };
  }
  const parts = raw.split(" ");
  const last = parts[parts.length - 1];
  if (parts.length > 1 && last.length === 2 && Object.values(STATE_NAMES).includes(last.toUpperCase())) {
    return { text: parts.slice(0, -1).join(" "), state: last.toUpperCase() };
  }
  for (const [name, abbr] of Object.entries(STATE_NAMES)) {
    if (raw.endsWith(" " + name)) {
      return { text: raw.slice(0, -(name.length + 1)).trim(), state: abbr };
    }
  }
  return { text: raw, state: null };
}

export function findUncoveredPlace(query: string): PlaceHit | null {
  const { text, state } = parseQuery(query);
  if (text.length < 2) return null;
  const matches = PLACES.filter((row) => {
    if (row[0].toLowerCase() !== text) return false;
    if (state && row[1] !== state) return false;
    return true;
  });
  if (matches.length === 0) return null;
  const uncovered = matches.filter((row) => !COVERED.has(row[0].toLowerCase() + "|" + row[1]));
  const chosen = (state ? matches : uncovered.length ? uncovered : matches)[0];
  if (!chosen) return null;
  if (COVERED.has(chosen[0].toLowerCase() + "|" + chosen[1])) return null;
  if (!state && uncovered.length > 1) {
    // Prefer a single unambiguous place. If several states share the name, use the first and keep its state in the label.
  }
  return {
    name: chosen[0],
    state: chosen[1],
    lat: chosen[2],
    lon: chosen[3],
    label: chosen[0] + ", " + chosen[1],
  };
}

export function nearestCoveredCities(
  lat: number,
  lon: number,
  region: RegionFilter,
  limit = 5,
): NearbyCity[] {
  return CITIES.filter((city) => region === "All" || city.region === region)
    .map((city) => {
      const coords = cityCoordinates(city);
      if (!coords) return null;
      const miles = haversineMiles(lat, lon, coords[0], coords[1]);
      return { city, miles, band: distanceBand(miles) };
    })
    .filter((row): row is NearbyCity => row != null)
    .sort((a, b) => a.miles - b.miles || a.city.label.localeCompare(b.city.label))
    .slice(0, limit);
}

export function formatMiles(miles: number): string {
  if (miles < 10) return miles.toFixed(1).replace(/\.0$/, "") + " mi";
  return Math.round(miles) + " mi";
}
