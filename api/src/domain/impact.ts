// Estimates the food rescued. The kg-per-portion default is an assumption, not a measured value.
// Replace it with measured pickup weights once real data exists.
export const DEFAULT_KG_PER_PORTION = 0.4;

export interface Impact {
  portions: number;
  estimatedKgRescued: number;
}

export function estimateImpact(portions: number, kgPerPortion: number = DEFAULT_KG_PER_PORTION): Impact {
  if (!Number.isInteger(portions) || portions < 0) {
    throw new RangeError('portions must be a whole number, zero or more.');
  }
  if (!Number.isFinite(kgPerPortion) || kgPerPortion <= 0) {
    throw new RangeError('kgPerPortion must be a positive number.');
  }
  return {
    portions,
    estimatedKgRescued: Math.round(portions * kgPerPortion * 100) / 100,
  };
}
