import type { Region } from "./map-geometry";

const NORTHEAST = new Set(["CT", "ME", "MA", "NH", "RI", "VT", "NJ", "NY", "PA"]);
const MIDWEST = new Set(["IL", "IN", "MI", "OH", "WI", "IA", "KS", "MN", "MO", "NE", "ND", "SD"]);
const SOUTH = new Set(["DE", "FL", "GA", "MD", "NC", "SC", "VA", "DC", "WV", "AL", "KY", "MS", "TN", "AR", "LA", "OK", "TX"]);
const WEST = new Set(["AZ", "CO", "ID", "MT", "NV", "NM", "UT", "WY", "AK", "CA", "HI", "OR", "WA"]);

export function regionForState(state: string): Region {
  if (NORTHEAST.has(state)) return "Northeast";
  if (MIDWEST.has(state)) return "Midwest";
  if (SOUTH.has(state)) return "South";
  if (WEST.has(state)) return "West";
  throw new Error("No Census region for state " + state);
}
