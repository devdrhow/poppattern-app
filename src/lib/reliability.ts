export type MetricKind = "count" | "dollars" | "percent";
export type ReliabilityTier = "show" | "caution" | "hide" | "controlled";

export const SHOW_CV = 0.15;
export const CAUTION_CV = 0.3;
export const PERCENT_CAUTION_MOE = 10;
export const PERCENT_HIDE_MOE = 20;
export const Z_90 = 1.645;
export const Z_95 = 1.96;

export function standardError(moe: number): number {
  return moe / Z_90;
}

export function coefficientOfVariation(value: number, moe: number): number | null {
  if (value === 0) return null;
  return standardError(moe) / Math.abs(value);
}

export function reliabilityTier(
  value: number | null | undefined,
  moe: number | null | undefined,
  kind: MetricKind,
): ReliabilityTier {
  if (value == null) return "hide";
  if (moe == null) return "controlled";
  if (kind === "percent") {
    if (moe > PERCENT_HIDE_MOE) return "hide";
  }
  if (value === 0) return "caution";
  const cv = coefficientOfVariation(value, moe);
  if (cv == null) return "caution";
  if (cv > CAUTION_CV) return "hide";
  let tier: ReliabilityTier = cv > SHOW_CV ? "caution" : "show";
  if (kind === "percent" && moe > PERCENT_CAUTION_MOE && tier === "show") tier = "caution";
  return tier;
}

export function isReliable(tier: ReliabilityTier): boolean {
  return tier === "show";
}

export function canDisplay(tier: ReliabilityTier): boolean {
  return tier === "show" || tier === "caution" || tier === "controlled";
}

export function canCompare(tierA: ReliabilityTier, tierB: ReliabilityTier): boolean {
  return tierA === "show" && tierB === "show";
}

export function differenceIsSignificant(
  a: number,
  moeA: number,
  b: number,
  moeB: number,
): boolean {
  const se = Math.sqrt(standardError(moeA) ** 2 + standardError(moeB) ** 2);
  return Math.abs(a - b) > Z_95 * se;
}

export const HIDDEN_COPY = "Not enough reliable data to show this.";
export const CAUTION_COPY = "Use caution: less precise.";
export const CONTROLLED_COPY = "Census controlled this estimate and did not publish a margin of error.";
export const CLOSE_COPY = "The two estimates are too close, given their margins of error, to show a clear difference.";
