export interface CityHotelEntry {
  baseNightlyInr: number;
  hotelsA: [string, string];
  hotelsB: [string, string];
}

const CITY_CATALOG: Record<string, CityHotelEntry> = {
  mumbai: { baseNightlyInr: 14500, hotelsA: ['The Taj Mahal Palace, Mumbai', 'Trident Nariman Point'], hotelsB: ['ITC Maratha, Mumbai', 'The St. Regis Mumbai'] },
  'new delhi': { baseNightlyInr: 13200, hotelsA: ['The Imperial New Delhi', 'The Oberoi, New Delhi'], hotelsB: ['ITC Maurya, New Delhi', 'Taj Palace, New Delhi'] },
  bengaluru: { baseNightlyInr: 11800, hotelsA: ['The Leela Palace Bengaluru', 'Taj West End, Bengaluru'], hotelsB: ['ITC Windsor, Bengaluru', 'JW Marriott Hotel Bengaluru'] },
  goa: { baseNightlyInr: 12400, hotelsA: ['Taj Fort Aguada Resort & Spa', 'Alila Diwa Goa'], hotelsB: ['W Goa, Vagator', 'ITC Grand Goa Resort & Spa'] },
  jaipur: { baseNightlyInr: 15800, hotelsA: ['Rambagh Palace, Jaipur', 'Fairmont Jaipur'], hotelsB: ['ITC Rajputana, Jaipur', 'Taj Jai Mahal Palace'] },
  udaipur: { baseNightlyInr: 19200, hotelsA: ['Taj Lake Palace, Udaipur', 'The Leela Palace Udaipur'], hotelsB: ['The Oberoi Udaivilas', 'Trident Udaipur'] },
  hyderabad: { baseNightlyInr: 10900, hotelsA: ['Taj Falaknuma Palace', 'Park Hyatt Hyderabad'], hotelsB: ['ITC Kohenur, Hyderabad', 'Trident Hyderabad'] },
  chennai: { baseNightlyInr: 10400, hotelsA: ['Taj Coromandel, Chennai', 'The Leela Palace Chennai'], hotelsB: ['ITC Grand Chola, Chennai', 'Park Hyatt Chennai'] },
  kolkata: { baseNightlyInr: 10200, hotelsA: ['The Oberoi Grand, Kolkata', 'Taj Bengal, Kolkata'], hotelsB: ['ITC Royal Bengal, Kolkata', 'JW Marriott Kolkata'] },
  pune: { baseNightlyInr: 9600, hotelsA: ['The Ritz-Carlton, Pune', 'Conrad Pune'], hotelsB: ['JW Marriott Hotel Pune', 'Sheraton Grand Pune'] },
  'san francisco': { baseNightlyInr: 22500, hotelsA: ['Fairmont San Francisco', 'Palace Hotel, San Francisco'], hotelsB: ['San Francisco Proper Hotel', 'The Ritz-Carlton, San Francisco'] },
  'new york': { baseNightlyInr: 26800, hotelsA: ['The Plaza New York', 'Lotte New York Palace'], hotelsB: ['The Pierre, New York', '1 Hotel Central Park'] },
  london: { baseNightlyInr: 27400, hotelsA: ['The Savoy, London', "Claridge's, London"], hotelsB: ['The Langham, London', 'Corinthia London'] },
  paris: { baseNightlyInr: 29500, hotelsA: ['Hôtel Plaza Athénée', 'Le Meurice, Paris'], hotelsB: ['Hôtel Lutetia, Paris', 'Shangri-La Paris'] },
  tokyo: { baseNightlyInr: 24600, hotelsA: ['Park Hyatt Tokyo', 'The Peninsula Tokyo'], hotelsB: ['Aman Tokyo', 'Hoshinoya Tokyo'] },
  kyoto: { baseNightlyInr: 23400, hotelsA: ['The Ritz-Carlton, Kyoto', 'Park Hyatt Kyoto'], hotelsB: ['Hoshinoya Kyoto', 'Four Seasons Hotel Kyoto'] },
  singapore: { baseNightlyInr: 23800, hotelsA: ['Raffles Singapore', 'Marina Bay Sands'], hotelsB: ['The Fullerton Hotel Singapore', 'Capella Singapore'] },
  dubai: { baseNightlyInr: 21500, hotelsA: ['Jumeirah Al Qasr, Dubai', 'Atlantis, The Palm'], hotelsB: ['Armani Hotel Dubai', 'Address Downtown Dubai'] },
  bali: { baseNightlyInr: 17600, hotelsA: ['Four Seasons Resort Bali at Sayan', 'Amandari, Ubud'], hotelsB: ['Bvlgari Resort Bali', 'The Mulia, Nusa Dua'] },
  zurich: { baseNightlyInr: 28200, hotelsA: ['Baur au Lac, Zurich', 'The Dolder Grand'], hotelsB: ['Widder Hotel, Zurich', 'Park Hyatt Zurich'] },
};

/** Resolves realistic hotel names and base nightly INR tariff for any city. */
export function resolveCityCatalog(city: string): CityHotelEntry {
  const key = city.trim().toLowerCase();
  if (key in CITY_CATALOG) {
    return CITY_CATALOG[key];
  }
  const hash = [...key].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return {
    baseNightlyInr: 7500 + (hash % 12) * 850,
    hotelsA: [`Grand ${city} Heritage`, `The ${city} Residency`],
    hotelsB: [`${city} Palace Suites`, `Atelier ${city} Hotel`],
  };
}
