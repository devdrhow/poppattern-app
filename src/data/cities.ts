import raw from "./app-data.json";
import { regionForState } from "./regions";
import { realPurchasingPower, pct, usd, num } from "@/lib/format";
import {
  CAUTION_COPY,
  CONTROLLED_COPY,
  HIDDEN_COPY,
  reliabilityTier,
  type MetricKind,
  type ReliabilityTier,
} from "@/lib/reliability";
import type { City, Figure, LifeStage } from "./types";

interface RawMetric {
  value: number | null;
  moe: number | null;
  relativeMoe: number | null;
  caution: boolean;
}

interface RawCity {
  id: string;
  name: string;
  state: string;
  stateName: string;
  censusName: string;
  population: RawMetric;
  blackPopulation: RawMetric;
  blackShare: RawMetric;
  medianIncomeBlack: RawMetric;
  medianRentAll: RawMetric;
  homeownershipBlack: RawMetric;
  bachelorsBlack: RawMetric;
  familiesWithChildrenBlack: RawMetric;
  rentBurdenBlack: RawMetric;
  rpp: {
    allItems: number;
    housing: number;
    year: number;
    geographyName: string;
  };
}

interface RawFile {
  meta: {
    acsSpan: string;
    rppYear: number;
    geographyNote: string;
    raceNote: string;
  };
  us: {
    blackShare: RawMetric;
    medianIncomeBlack: RawMetric;
    homeownershipBlack: RawMetric;
    medianRentAll: RawMetric;
    bachelorsBlack: RawMetric;
    familiesWithChildrenBlack: RawMetric;
    rentBurdenBlack: RawMetric;
  };
  cities: RawCity[];
}

const data = raw as RawFile;

function requireNumber(metric: RawMetric, label: string, city: string): number {
  if (metric.value == null) {
    throw new Error(city + " is missing " + label);
  }
  return metric.value;
}

function pctOrNull(metric: RawMetric): number | null {
  return metric.value == null ? null : metric.value * 100;
}

function moePct(metric: RawMetric): number | null {
  return metric.moe == null ? null : metric.moe * 100;
}

export const DATA_META = data.meta;

export const CITIES: City[] = data.cities.map((row) => {
  const label = row.name + ", " + row.state;
  const income = requireNumber(row.medianIncomeBlack, "Black median household income", label);
  const incomeMoe = row.medianIncomeBlack.moe ?? 0;
  const rpp = row.rpp.allItems;
  const home = requireNumber(row.homeownershipBlack, "Black homeownership", label) * 100;
  const homeMoe = (row.homeownershipBlack.moe ?? 0) * 100;
  return {
    id: label,
    placeId: row.id,
    name: row.name,
    state: row.state,
    stateName: row.stateName,
    censusName: row.censusName,
    label,
    region: regionForState(row.state),
    totalPop: requireNumber(row.population, "population", label),
    populationMoe: row.population.moe,
    blackPop: requireNumber(row.blackPopulation, "Black population", label),
    blackPopMoe: row.blackPopulation.moe,
    blackShare: requireNumber(row.blackShare, "Black population share", label) * 100,
    blackShareMoe: moePct(row.blackShare),
    income,
    incomeMoe,
    incomeRelativeMoe: row.medianIncomeBlack.relativeMoe,
    npp: realPurchasingPower(income, rpp),
    nppMoe: rpp === 0 ? incomeMoe : (incomeMoe * 100) / rpp,
    rpp,
    rppGeography: row.rpp.geographyName,
    home,
    homeMoe,
    homeRelativeMoe: row.homeownershipBlack.relativeMoe,
    rent: requireNumber(row.medianRentAll, "median rent", label),
    rentMoe: row.medianRentAll.moe,
    bachelors: pctOrNull(row.bachelorsBlack),
    bachelorsMoe: moePct(row.bachelorsBlack),
    families: pctOrNull(row.familiesWithChildrenBlack),
    familiesMoe: moePct(row.familiesWithChildrenBlack),
    rentBurden: pctOrNull(row.rentBurdenBlack),
    rentBurdenMoe: moePct(row.rentBurdenBlack),
  };
});

const BY_ID: Record<string, City> = {};
for (const city of CITIES) BY_ID[city.id] = city;

export function cityById(id: string): City {
  return BY_ID[id] ?? CITIES[0];
}

export function findCity(query: string): City | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    CITIES.find((city) => city.label.toLowerCase() === q) ??
    CITIES.find((city) => city.name.toLowerCase() === q) ??
    CITIES.find((city) => city.label.toLowerCase().includes(q)) ??
    null
  );
}

function figure(
  key: string,
  label: string,
  value: number | null,
  moe: number | null,
  kind: MetricKind,
  format: (n: number) => string,
): Figure {
  const tier = reliabilityTier(value, moe, kind);
  let display = HIDDEN_COPY;
  if (tier !== "hide" && value != null) {
    display = format(value);
    if (tier === "caution" && moe != null) {
      display += kind === "percent" ? " ± " + moe.toFixed(1) + " pts" : " ± " + (kind === "dollars" ? usd(moe) : num(moe));
    }
  }
  return { key, label, value, moe, kind, tier, display };
}

export function cityFigures(city: City): Record<string, Figure> {
  return {
    share: figure("share", "Black population share", city.blackShare, city.blackShareMoe, "percent", pct),
    income: figure("income", "Black median household income", city.income, city.incomeMoe, "dollars", usd),
    npp: figure("npp", "Real purchasing power (NPP)", city.npp, city.nppMoe, "dollars", usd),
    home: figure("home", "Black homeownership", city.home, city.homeMoe, "percent", pct),
    rent: figure("rent", "Median gross rent", city.rent, city.rentMoe, "dollars", usd),
    bachelors: figure("bachelors", "Black adults with a bachelor's degree", city.bachelors, city.bachelorsMoe, "percent", pct),
    families: figure("families", "Black families with children", city.families, city.familiesMoe, "percent", pct),
    rentBurden: figure("rentBurden", "Black renters paying over 30% of income", city.rentBurden, city.rentBurdenMoe, "percent", pct),
    population: figure("population", "Total population", city.totalPop, city.populationMoe, "count", num),
  };
}

export function figureNote(tier: ReliabilityTier): string | null {
  if (tier === "hide") return HIDDEN_COPY;
  if (tier === "caution") return CAUTION_COPY;
  if (tier === "controlled") return CONTROLLED_COPY;
  return null;
}

export function headlineKeys(stage: LifeStage): string[] {
  if (stage === "student") return ["bachelors", "rent", "income"];
  if (stage === "grad") return ["income", "npp", "rent"];
  if (stage === "family") return ["families", "home", "rentBurden"];
  if (stage === "retiree") return ["home", "income", "npp"];
  return ["npp", "share", "home"];
}

export function metricValue(city: City, key: string): number | null {
  const figures = cityFigures(city);
  return figures[key]?.value ?? null;
}

export function metricTier(city: City, key: string): ReliabilityTier {
  return cityFigures(city)[key]?.tier ?? "hide";
}

export function incomeWide(city: City): boolean {
  const tier = reliabilityTier(city.income, city.incomeMoe, "dollars");
  return tier === "caution" || tier === "hide";
}

export function homeWide(city: City): boolean {
  const tier = reliabilityTier(city.home, city.homeMoe, "percent");
  return tier === "caution" || tier === "hide";
}

export function cityHasFlag(city: City): boolean {
  return Object.values(cityFigures(city)).some((item) => item.tier === "caution" || item.tier === "hide" || item.tier === "controlled");
}

const usIncome = data.us.medianIncomeBlack.value ?? 0;
const usIncomeMoe = data.us.medianIncomeBlack.moe;

export const US_FIGURES = {
  share: (data.us.blackShare.value ?? 0) * 100,
  shareMoe: data.us.blackShare.moe == null ? null : data.us.blackShare.moe * 100,
  income: usIncome,
  incomeMoe: usIncomeMoe,
  npp: usIncome,
  nppMoe: usIncomeMoe,
  home: (data.us.homeownershipBlack.value ?? 0) * 100,
  homeMoe: data.us.homeownershipBlack.moe == null ? null : data.us.homeownershipBlack.moe * 100,
  rent: data.us.medianRentAll.value ?? 0,
  rentMoe: data.us.medianRentAll.moe,
  bachelors: (data.us.bachelorsBlack.value ?? 0) * 100,
  bachelorsMoe: data.us.bachelorsBlack.moe == null ? null : data.us.bachelorsBlack.moe * 100,
  families: (data.us.familiesWithChildrenBlack.value ?? 0) * 100,
  familiesMoe: data.us.familiesWithChildrenBlack.moe == null ? null : data.us.familiesWithChildrenBlack.moe * 100,
  rentBurden: (data.us.rentBurdenBlack.value ?? 0) * 100,
  rentBurdenMoe: data.us.rentBurdenBlack.moe == null ? null : data.us.rentBurdenBlack.moe * 100,
};

export const CITY_OPTIONS = [...CITIES]
  .map((city) => ({ value: city.id, label: city.label }))
  .sort((a, b) => a.label.localeCompare(b.label));
