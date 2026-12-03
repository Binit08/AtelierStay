export const SIMULATION_SCENARIOS = [
  'normal',
  'a-cheaper',
  'b-cheaper',
  'tie',
  'a-fails',
  'both-fail',
  'a-empty',
  'both-empty',
  'a-slow-timeout',
  'a-flaky-2x',
] as const;

export type SimulationScenario = (typeof SIMULATION_SCENARIOS)[number];

export type SupplierName = 'Supplier A' | 'Supplier B';

export interface SearchParams {
  city: string;
  checkIn: string;
  checkOut: string;
  scenario?: SimulationScenario;
}

export interface HotelOffer {
  hotelId: string;
  name: string;
  price: number;
  supplier: SupplierName;
}

export interface SearchResponse {
  status: 'SUCCESS' | 'NO_HOTELS_FOUND';
  bestOffer?: HotelOffer;
  message?: string;
}
