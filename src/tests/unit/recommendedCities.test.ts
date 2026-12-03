import { describe, expect, it } from 'vitest';
import { filterRecommendedCities } from '@/components/recommendedCities';

describe('filterRecommendedCities', () => {
  it('returns prefix matches before substring matches', () => {
    const matches = filterRecommendedCities('mu');
    expect(matches[0]?.name).toBe('Mumbai');
  });

  it('matches case-insensitively and limits results', () => {
    const matches = filterRecommendedCities('to', 4);
    expect(matches.some((c) => c.name === 'Tokyo')).toBe(true);
    expect(matches.length).toBeLessThanOrEqual(4);
  });

  it('returns default recommendations when query is empty', () => {
    expect(filterRecommendedCities('', 6)).toHaveLength(6);
  });
});
