import type { HotelOffer, SearchResponse } from './types';

/** Compares two offers by ascending price, preferring Supplier A on exact ties. */
function compareOffers(a: HotelOffer, b: HotelOffer): number {
  if (a.price !== b.price) {
    return a.price - b.price;
  }
  if (a.supplier !== b.supplier) {
    return a.supplier === 'Supplier A' ? -1 : 1;
  }
  return a.hotelId.localeCompare(b.hotelId);
}

/** Combines offers from both suppliers and selects the lowest-priced option. */
export function selectBestHotelOffer(
  offersA: HotelOffer[],
  offersB: HotelOffer[],
): SearchResponse {
  const combined = [...offersA, ...offersB].filter(
    (offer) => Number.isFinite(offer.price) && offer.price >= 0,
  );
  if (combined.length === 0) {
    return {
      status: 'NO_HOTELS_FOUND',
      message: 'No hotels found',
    };
  }

  const [bestOffer] = combined.sort(compareOffers);
  return {
    status: 'SUCCESS',
    bestOffer,
  };
}
