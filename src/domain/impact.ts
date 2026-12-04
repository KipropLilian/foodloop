// Estimates the food rescued. The kg-per-portion default is an assumption, not a measured value.
// Pass your own figure once you have data from real pickups.
export const DEFAULT_KG_PER_PORTION = 0.4;

export interface Impact {
  portions: number;
  estimatedKgRescued: number;
}

export function estimateImpact(
  collectedPortions: number,
  kgPerPortion: number = DEFAULT_KG_PER_PORTION,
): Impact {
  if (!Number.isInteger(collectedPortions) || collectedPortions < 0) {
    throw new RangeError('collectedPortions must be a whole number, zero or more.');
  }
  if (!Number.isFinite(kgPerPortion) || kgPerPortion <= 0) {
    throw new RangeError('kgPerPortion must be a positive number.');
  }
  return {
    portions: collectedPortions,
    estimatedKgRescued: Math.round(collectedPortions * kgPerPortion * 100) / 100,
  };
}
