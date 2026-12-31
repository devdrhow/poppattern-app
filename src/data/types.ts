import type { Region } from "./map-geometry";
import type { ReliabilityTier } from "@/lib/reliability";

export type { Region, RegionFilter } from "./map-geometry";

export interface Metric {
  value: number | null;
  moe: number | null;
  relativeMoe: number | null;
  caution: boolean;
}

export type LifeStage = "student" | "grad" | "family" | "retiree" | "all";

export interface City {
  id: string;
  placeId: string;
  name: string;
  state: string;
  stateName: string;
  censusName: string;
  label: string;
  region: Region;
  totalPop: number;
  populationMoe: number | null;
  blackPop: number;
  blackPopMoe: number | null;
  blackShare: number;
  blackShareMoe: number | null;
  income: number;
  incomeMoe: number;
  incomeRelativeMoe: number | null;
  npp: number;
  nppMoe: number;
  rpp: number;
  rppGeography: string;
  home: number;
  homeMoe: number;
  homeRelativeMoe: number | null;
  rent: number;
  rentMoe: number | null;
  bachelors: number | null;
  bachelorsMoe: number | null;
  families: number | null;
  familiesMoe: number | null;
  rentBurden: number | null;
  rentBurdenMoe: number | null;
}

export interface Figure {
  key: string;
  label: string;
  value: number | null;
  moe: number | null;
  kind: "count" | "dollars" | "percent";
  tier: ReliabilityTier;
  display: string;
}

export type ViewName = "explore" | "compare" | "map" | "ar" | "help";
export type SortKey = "npp" | "share" | "home" | "rent";
export type MapMetric = "npp" | "share" | "home" | "rent";
export type MapLayer = "cities" | "jobs";
export type ArScene = "atlanta" | "charlotte" | "houston";
export type ArPermission = "ask" | "granted" | "declined";

export interface Layer {
  key: string;
  label: string;
  source: string;
  surfaces: string;
  geography: string;
  note: string;
}
