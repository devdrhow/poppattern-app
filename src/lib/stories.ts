import { cityById, cityFigures, headlineKeys, US_FIGURES } from "@/data/cities";
import type { City, LifeStage } from "@/data/types";
import { pct, usd } from "@/lib/format";
import {
  CLOSE_COPY,
  CONTROLLED_COPY,
  canCompare,
  differenceIsSignificant,
  isReliable,
  reliabilityTier,
} from "@/lib/reliability";

export interface CityStory {
  sentences: [string, string, string];
  source: string;
}

function peopleSentence(city: City): string {
  const share = cityFigures(city).share;
  if (share.tier === "show" || share.tier === "controlled") {
    const base = "Black residents make up " + pct(city.blackShare) + " of " + city.name + "'s population.";
    return share.tier === "controlled" ? base + " " + CONTROLLED_COPY : base;
  }
  const income = cityFigures(city).income;
  if (isReliable(income.tier)) {
    return city.name + "'s median Black household income is " + usd(city.income) + ".";
  }
  return "poppattern does not have a fully reliable population figure to open this city's story.";
}

function comparePhrase(
  cityValue: number,
  cityMoe: number | null,
  otherValue: number,
  otherMoe: number | null,
  otherName: string,
  format: (n: number) => string,
  higherWord: string,
  lowerWord: string,
): string | null {
  if (cityMoe == null || otherMoe == null) return null;
  if (!differenceIsSignificant(cityValue, cityMoe, otherValue, otherMoe)) {
    return CLOSE_COPY;
  }
  const direction = cityValue > otherValue ? higherWord : lowerWord;
  return direction + " than " + otherName + "'s " + format(otherValue);
}

function moneySentence(city: City, home: City | null): string {
  const npp = cityFigures(city).npp;
  if (!isReliable(npp.tier)) {
    const rent = cityFigures(city).rent;
    if (isReliable(rent.tier)) {
      return "Median gross rent in " + city.name + " is " + usd(city.rent) + ".";
    }
    return "A fully reliable money figure is not available for " + city.name + ".";
  }
  const lead = "Adjusted for local prices, " + city.name + "'s median Black household income is " + usd(city.npp);
  if (home && home.id !== city.id) {
    const homeNpp = cityFigures(home).npp;
    if (canCompare(npp.tier, homeNpp.tier) && homeNpp.moe != null && npp.moe != null) {
      const compared = comparePhrase(city.npp, city.nppMoe, home.npp, home.nppMoe, home.name, usd, "higher", "lower");
      if (compared === CLOSE_COPY) return lead + ". " + CLOSE_COPY;
      if (compared) return lead + ", " + compared + ".";
    }
  } else {
    const usTier = reliabilityTier(US_FIGURES.npp, US_FIGURES.nppMoe, "dollars");
    if (canCompare(npp.tier, usTier) && US_FIGURES.nppMoe != null) {
      const compared = comparePhrase(city.npp, city.nppMoe, US_FIGURES.npp, US_FIGURES.nppMoe, "the United States", usd, "higher", "lower");
      if (compared === CLOSE_COPY) return lead + ". " + CLOSE_COPY;
      if (compared) return lead + ", " + compared + ".";
    }
  }
  return lead + ".";
}

function interestFact(city: City, stage: LifeStage): { key: string; label: string; value: number; moe: number | null; format: (n: number) => string; usValue: number; usMoe: number | null } | null {
  const figures = cityFigures(city);
  const order = headlineKeys(stage);
  for (const key of order) {
    const item = figures[key];
    if (!item || item.value == null || !isReliable(item.tier)) continue;
    const usValue = (US_FIGURES as Record<string, number | null>)[key];
    const usMoe = (US_FIGURES as Record<string, number | null>)[key + "Moe"];
    if (typeof usValue !== "number") continue;
    return {
      key,
      label: item.label,
      value: item.value,
      moe: item.moe,
      format: item.kind === "dollars" ? usd : pct,
      usValue,
      usMoe: typeof usMoe === "number" ? usMoe : null,
    };
  }
  return null;
}

function interestSentence(city: City, home: City | null, stage: LifeStage): string {
  const fact = interestFact(city, stage);
  if (!fact) {
    return "Open the figures below for the numbers that meet the reliability rule.";
  }
  const lead = fact.label + " is " + fact.format(fact.value) + " in " + city.name;
  if (home && home.id !== city.id) {
    const homeFigures = cityFigures(home);
    const homeFact = homeFigures[fact.key];
    if (homeFact && homeFact.value != null && canCompare(cityFigures(city)[fact.key].tier, homeFact.tier) && fact.moe != null && homeFact.moe != null) {
      const compared = comparePhrase(fact.value, fact.moe, homeFact.value, homeFact.moe, home.name, fact.format, "higher", "lower");
      if (compared === CLOSE_COPY) {
        return lead + " and " + fact.format(homeFact.value) + " in " + home.name + ". " + CLOSE_COPY;
      }
      if (compared) {
        return fact.label + " is " + fact.format(fact.value) + " in " + city.name + " and " + fact.format(homeFact.value) + " in " + home.name + ", a statistically clear difference.";
      }
    }
  } else if (fact.moe != null && fact.usMoe != null) {
    const usTier = reliabilityTier(fact.usValue, fact.usMoe, fact.format === pct ? "percent" : "dollars");
    if (canCompare("show", usTier)) {
      const compared = comparePhrase(fact.value, fact.moe, fact.usValue, fact.usMoe, "the United States", fact.format, "higher", "lower");
      if (compared === CLOSE_COPY) return lead + ". " + CLOSE_COPY;
      if (compared) return lead + ", " + compared + ".";
    }
  }
  return lead + ".";
}

export function cityStory(city: City, homeId: string | null, stage: LifeStage): CityStory {
  const home = homeId ? cityById(homeId) : null;
  return {
    sentences: [peopleSentence(city), moneySentence(city, home), interestSentence(city, home, stage)],
    source: "Sources: ACS 2020–2024 and BEA 2024. These sentences use only figures that pass the reliability rule.",
  };
}

export function shareSentence(city: City): string {
  return peopleSentence(city);
}
