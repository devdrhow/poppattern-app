import raw from "./app-data.json";
import { regionForState } from "./regions";
import { realPurchasingPower } from "@/lib/format";
import type { City } from "./types";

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
  cities: RawCity[];
}

const data = raw as RawFile;

function requireNumber(metric: RawMetric, label: string, city: string): number {
  if (metric.value == null) {
    throw new Error(city + " is missing " + label);
  }
  return metric.value;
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
    blackPop: requireNumber(row.blackPopulation, "Black population", label),
    blackShare: requireNumber(row.blackShare, "Black population share", label) * 100,
    blackShareMoe: row.blackShare.moe == null ? null : row.blackShare.moe * 100,
    income,
    incomeMoe,
    incomeRelativeMoe: row.medianIncomeBlack.relativeMoe,
    npp: realPurchasingPower(income, rpp),
    rpp,
    rppGeography: row.rpp.geographyName,
    home,
    homeMoe,
    homeRelativeMoe: row.homeownershipBlack.relativeMoe,
    rent: requireNumber(row.medianRentAll, "median rent", label),
    rentMoe: row.medianRentAll.moe,
  };
});

const BY_ID: Record<string, City> = {};
for (const city of CITIES) BY_ID[city.id] = city;

export function cityById(id: string): City {
  return BY_ID[id] ?? CITIES[0];
}

export function incomeWide(city: City): boolean {
  return (city.incomeRelativeMoe ?? city.incomeMoe / city.income) > 0.15;
}

export function homeWide(city: City): boolean {
  return (city.homeRelativeMoe ?? city.homeMoe / city.home) > 0.15;
}

export const CITY_OPTIONS = [...CITIES]
  .map((city) => ({ value: city.id, label: city.label }))
  .sort((a, b) => a.label.localeCompare(b.label));
