import { cityById, cityFigures, US_FIGURES } from "@/data/cities";
import type { City, Figure, LifeStage } from "@/data/types";
import { pct, usd } from "@/lib/format";
import {
  CLOSE_COPY,
  canCompare,
  differenceIsSignificant,
  isReliable,
  reliabilityTier,
} from "@/lib/reliability";

export interface CityStory {
  sentences: [string, string, string];
  source: string;
}

interface Candidate {
  key: string;
  label: string;
  value: number;
  moe: number | null;
  format: (n: number) => string;
  usValue: number | null;
  usMoe: number | null;
  kind: Figure["kind"];
}

const STORY_ORDER: Record<LifeStage, string[]> = {
  student: ["bachelors", "rent", "home", "income", "families", "rentBurden", "npp", "share"],
  grad: ["home", "rent", "income", "bachelors", "families", "rentBurden", "npp", "share"],
  family: ["home", "families", "rentBurden", "rent", "income", "bachelors", "npp", "share"],
  retiree: ["home", "income", "rent", "npp", "families", "bachelors", "rentBurden", "share"],
  all: ["home", "rent", "income", "bachelors", "families", "rentBurden", "npp", "share"],
};

function formatFor(figure: Figure): (n: number) => string {
  return figure.kind === "dollars" ? usd : figure.kind === "percent" ? pct : (n) => Math.round(n).toLocaleString("en-US");
}

function usPair(key: string): { value: number | null; moe: number | null } {
  const table = US_FIGURES as Record<string, number | null>;
  const value = table[key];
  const moe = table[key + "Moe"];
  return {
    value: typeof value === "number" ? value : null,
    moe: typeof moe === "number" ? moe : null,
  };
}

function reliableCandidate(city: City, key: string): Candidate | null {
  const figure = cityFigures(city)[key];
  if (!figure || figure.value == null || !isReliable(figure.tier)) return null;
  const us = usPair(key);
  return {
    key,
    label: figure.label,
    value: figure.value,
    moe: figure.moe,
    format: formatFor(figure),
    usValue: us.value,
    usMoe: us.moe,
    kind: figure.kind,
  };
}

function differsFrom(
  cityValue: number,
  cityMoe: number | null,
  otherValue: number | null,
  otherMoe: number | null,
  otherTierOk: boolean,
): boolean {
  if (!otherTierOk || otherValue == null || cityMoe == null || otherMoe == null) return false;
  return differenceIsSignificant(cityValue, cityMoe, otherValue, otherMoe);
}

function comparisonTarget(city: City, home: City | null, key: string): { name: string; value: number; moe: number | null; tierOk: boolean } | null {
  if (home && home.id !== city.id) {
    const figure = cityFigures(home)[key];
    if (!figure || figure.value == null) return null;
    return { name: home.name, value: figure.value, moe: figure.moe, tierOk: isReliable(figure.tier) };
  }
  const us = usPair(key);
  if (us.value == null) return null;
  const kind = cityFigures(city)[key]?.kind ?? "dollars";
  return {
    name: "the United States",
    value: us.value,
    moe: us.moe,
    tierOk: reliabilityTier(us.value, us.moe, kind) === "show" || reliabilityTier(us.value, us.moe, kind) === "controlled",
  };
}

function peopleSentence(city: City, used: Set<string>): string {
  const share = reliableCandidate(city, "share");
  if (share) {
    used.add("share");
    return "Black residents make up " + pct(city.blackShare) + " of " + city.name + "'s population.";
  }
  for (const key of ["home", "rent", "bachelors", "families", "rentBurden", "population"]) {
    const fact = reliableCandidate(city, key);
    if (!fact) continue;
    used.add(key);
    if (key === "population") return city.name + " has " + fact.format(fact.value) + " residents.";
    return fact.label + " in " + city.name + " is " + fact.format(fact.value) + ".";
  }
  return "poppattern does not have a fully reliable figure to open this city's story.";
}

function moneySentence(city: City, home: City | null, used: Set<string>): string {
  const npp = reliableCandidate(city, "npp");
  if (npp && !used.has("npp")) {
    used.add("npp");
    const lead = "Adjusted for local prices, " + city.name + "'s median Black household income is " + usd(city.npp);
    const target = comparisonTarget(city, home, "npp");
    if (target && canCompare("show", target.tierOk ? "show" : "hide") && npp.moe != null && target.moe != null) {
      if (!differenceIsSignificant(npp.value, npp.moe, target.value, target.moe)) {
        return lead + ". " + CLOSE_COPY;
      }
      const direction = npp.value > target.value ? "higher" : "lower";
      return lead + ", " + direction + " than " + target.name + "'s " + usd(target.value) + ".";
    }
    return lead + ".";
  }
  for (const key of ["rent", "income", "rentBurden"]) {
    if (used.has(key)) continue;
    const fact = reliableCandidate(city, key);
    if (!fact) continue;
    used.add(key);
    return fact.label + " in " + city.name + " is " + fact.format(fact.value) + ".";
  }
  return "A fully reliable money figure is not available for " + city.name + ".";
}

function interestSentence(city: City, home: City | null, stage: LifeStage, used: Set<string>): string {
  const order = STORY_ORDER[stage];
  const unused = order
    .filter((key) => !used.has(key))
    .map((key) => reliableCandidate(city, key))
    .filter((item): item is Candidate => item != null);

  const differing = unused.find((fact) => {
    const target = comparisonTarget(city, home, fact.key);
    return target ? differsFrom(fact.value, fact.moe, target.value, target.moe, target.tierOk) : false;
  });
  const fact = differing ?? unused[0] ?? null;
  if (!fact) {
    return "Open the figures below for the numbers that meet the reliability rule.";
  }
  used.add(fact.key);

  const target = comparisonTarget(city, home, fact.key);
  if (target && fact.moe != null && target.moe != null && target.tierOk) {
    if (!differenceIsSignificant(fact.value, fact.moe, target.value, target.moe)) {
      return fact.label + " is " + fact.format(fact.value) + " in " + city.name + ". " + CLOSE_COPY;
    }
    return (
      fact.label +
      " is " +
      fact.format(fact.value) +
      " in " +
      city.name +
      " and " +
      fact.format(target.value) +
      " in " +
      target.name +
      ", a statistically clear difference."
    );
  }
  return fact.label + " is " + fact.format(fact.value) + " in " + city.name + ".";
}

export function cityStory(city: City, homeId: string | null, stage: LifeStage): CityStory {
  const home = homeId ? cityById(homeId) : null;
  const used = new Set<string>();
  return {
    sentences: [peopleSentence(city, used), moneySentence(city, home, used), interestSentence(city, home, stage, used)],
    source: "Sources: ACS 2020–2024 and BEA 2024. These sentences use only figures that pass the reliability rule.",
  };
}

export function shareSentence(city: City): string {
  const used = new Set<string>();
  return peopleSentence(city, used);
}
