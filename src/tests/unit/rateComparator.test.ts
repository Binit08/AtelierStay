import { describe, expect, it } from 'vitest';
import { selectBestHotelOffer } from '@/domain/rateComparator';
import type { HotelOffer } from '@/domain/types';
import { validateSearchParams } from '@/domain/validation';

const offer = (
  hotelId: string,
  price: number,
  supplier: 'Supplier A' | 'Supplier B',
): HotelOffer => ({
  hotelId,
  name: `Hotel ${hotelId}`,
  price,
  supplier,
});

describe('selectBestHotelOffer', () => {
  it('selects Supplier A when Supplier A is cheaper', () => {
    const result = selectBestHotelOffer(
      [offer('a-1', 120, 'Supplier A'), offer('a-2', 180, 'Supplier A')],
      [offer('b-1', 150, 'Supplier B')],
    );

    expect(result).toEqual({
      status: 'SUCCESS',
      bestOffer: offer('a-1', 120, 'Supplier A'),
    });
  });

  it('selects Supplier B when Supplier B is cheaper', () => {
    const result = selectBestHotelOffer(
      [offer('a-1', 175, 'Supplier A')],
      [offer('b-1', 115, 'Supplier B'), offer('b-2', 160, 'Supplier B')],
    );

    expect(result).toEqual({
      status: 'SUCCESS',
      bestOffer: offer('b-1', 115, 'Supplier B'),
    });
  });

  it('deterministically selects Supplier A on an exact price tie', () => {
    const result = selectBestHotelOffer(
      [offer('a-1', 140, 'Supplier A')],
      [offer('b-1', 140, 'Supplier B')],
    );

    expect(result).toEqual({
      status: 'SUCCESS',
      bestOffer: offer('a-1', 140, 'Supplier A'),
    });
  });

  it('returns best offer when one supplier returns empty array', () => {
    const resultAEmpty = selectBestHotelOffer([], [offer('b-1', 165, 'Supplier B')]);
    const resultBEmpty = selectBestHotelOffer([offer('a-1', 155, 'Supplier A')], []);

    expect(resultAEmpty.bestOffer?.supplier).toBe('Supplier B');
    expect(resultBEmpty.bestOffer?.supplier).toBe('Supplier A');
  });

  it('returns NO_HOTELS_FOUND when both suppliers return empty arrays', () => {
    const result = selectBestHotelOffer([], []);

    expect(result).toEqual({
      status: 'NO_HOTELS_FOUND',
      message: 'No hotels found',
    });
  });
});

describe('validateSearchParams', () => {
  it('accepts valid search parameters', () => {
    const res = validateSearchParams({
      city: 'Seattle',
      checkIn: '2026-12-10',
      checkOut: '2026-12-13',
    });
    expect(res.success).toBe(true);
  });

  it('rejects checkOut earlier than or equal to checkIn', () => {
    const sameDay = validateSearchParams({
      city: 'Seattle',
      checkIn: '2026-12-10',
      checkOut: '2026-12-10',
    });
    const earlier = validateSearchParams({
      city: 'Seattle',
      checkIn: '2026-12-12',
      checkOut: '2026-12-10',
    });

    expect(sameDay.success).toBe(false);
    expect(earlier.success).toBe(false);
  });

  it('rejects malformed or impossible ISO dates and empty city', () => {
    expect(
      validateSearchParams({ city: ' ', checkIn: '2026-12-10', checkOut: '2026-12-12' }).success,
    ).toBe(false);
    expect(
      validateSearchParams({ city: 'Rome', checkIn: '2026-02-30', checkOut: '2026-03-02' }).success,
    ).toBe(false);
    expect(
      validateSearchParams({ city: 'Rome', checkIn: '12/10/2026', checkOut: '2026-12-12' }).success,
    ).toBe(false);
  });
});
