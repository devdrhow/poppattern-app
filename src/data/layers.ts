import type { Layer } from "./types";

export const LAYERS: Layer[] = [
  {
    key: "momentum",
    label: "5-Year Momentum Arrows",
    source: "U.S. Census Bureau, ACS 5-year 2015–2019 vs. 2020–2024",
    surfaces:
      "Whether Black median household income, Black homeownership, and the Black population are rising or shrinking over five years, drawn as up, flat, or down arrows.",
    geography: "Census place (the city itself)",
    note: "Arrows will be computed only where both vintages publish the metric and the change is larger than the combined margins of error.",
  },
  {
    key: "business",
    label: "Black Business & SBA Capital",
    source:
      "Census Annual Business Survey (ABS) and Nonemployer Statistics by Demographics (NESD); SBA 7(a) and 504 lending",
    surfaces:
      "Counts of Black-owned employer and nonemployer businesses and SBA loan volume reaching the area, to spot Black-owned business corridors.",
    geography: "Metro, county, or place, depending on what each release publishes",
    note: "Opt-in. Will not appear on the default city view.",
  },
  {
    key: "costs",
    label: "Hidden Costs (Tax & FEMA Risk)",
    source: "Effective state and local property tax rates; FEMA National Risk Index",
    surfaces:
      "Tax load and natural-hazard risk (flood, hurricane, extreme heat) that can drive up homeowner insurance beyond rent and the regional price index.",
    geography: "State, county, or Census tract, by dataset",
    note: "Opt-in. Complements the BEA price index already shown above.",
  },
  {
    key: "hmda",
    label: "Housing Access (HMDA)",
    source: "CFPB / FFIEC Home Mortgage Disclosure Act loan-level data; Princeton Eviction Lab",
    surfaces:
      "Black vs. overall mortgage denial rates within income tiers, plus local eviction filing rates for renters.",
    geography: "Census tract, summarized to the city",
    note: "Opt-in. Denial rates will be shown with the income tier they are controlled for.",
  },
  {
    key: "policing",
    label: "Policing & Safety Equity",
    source:
      "Stanford Open Policing Project, OpenPoliceData, city open-data portals; FBI Crime Data Explorer (NIBRS)",
    surfaces:
      "Stop disparity ratio (Black share of stops divided by Black share of driving-age population), search hit-rate disparity, and agency crime rates per 100,000.",
    geography: "City police agency",
    note: "Cities that publish open stop data get an Open Data Verified badge. Cities that do not are labeled as not publishing, never penalized.",
  },
  {
    key: "investment",
    label: "Public Investment (LIHTC / SVI)",
    source:
      "HUD Low-Income Housing Tax Credit database; CDFI Fund New Markets Tax Credit data; CDC/ATSDR Social Vulnerability Index",
    surfaces:
      "Where federal place-based tax credits land, and whether they reach high-vulnerability neighborhoods or cluster in commercially attractive cores.",
    geography: "Project locations joined to Census tract",
    note: "Opt-in. Builds on the ASU PAF 515 public-investment pipeline.",
  },
];
