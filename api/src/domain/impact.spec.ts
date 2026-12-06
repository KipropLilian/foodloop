import { estimateImpact } from './impact';

describe('estimateImpact', () => {
  it('estimates kilograms from portions', () => {
    expect(estimateImpact(10)).toEqual({ portions: 10, estimatedKgRescued: 4 });
  });

  it('returns zero when nothing is committed', () => {
    expect(estimateImpact(0)).toEqual({ portions: 0, estimatedKgRescued: 0 });
  });

  it('uses a supplied kilograms-per-portion figure', () => {
    expect(estimateImpact(5, 0.5).estimatedKgRescued).toBe(2.5);
  });

  it('rejects negative portions', () => {
    expect(() => estimateImpact(-1)).toThrow(RangeError);
  });
});
