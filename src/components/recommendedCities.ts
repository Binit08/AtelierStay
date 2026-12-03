export interface RecommendedCity {
  name: string;
  region: string;
}

export const RECOMMENDED_CITIES: RecommendedCity[] = [
  { name: 'Mumbai', region: 'Maharashtra, India' },
  { name: 'New Delhi', region: 'Delhi NCR, India' },
  { name: 'Bengaluru', region: 'Karnataka, India' },
  { name: 'Goa', region: 'Goa, India' },
  { name: 'Jaipur', region: 'Rajasthan, India' },
  { name: 'Udaipur', region: 'Rajasthan, India' },
  { name: 'Hyderabad', region: 'Telangana, India' },
  { name: 'Chennai', region: 'Tamil Nadu, India' },
  { name: 'Kolkata', region: 'West Bengal, India' },
  { name: 'Pune', region: 'Maharashtra, India' },
  { name: 'San Francisco', region: 'California, USA' },
  { name: 'New York', region: 'New York, USA' },
  { name: 'London', region: 'United Kingdom' },
  { name: 'Paris', region: 'France' },
  { name: 'Tokyo', region: 'Japan' },
  { name: 'Kyoto', region: 'Japan' },
  { name: 'Singapore', region: 'Singapore' },
  { name: 'Dubai', region: 'UAE' },
  { name: 'Bali', region: 'Indonesia' },
  { name: 'Zurich', region: 'Switzerland' },
];

/** Filters recommended cities, prioritizing prefix matches before substring matches. */
export function filterRecommendedCities(query: string, limit = 6): RecommendedCity[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return RECOMMENDED_CITIES.slice(0, limit);
  }
  const prefix = RECOMMENDED_CITIES.filter((c) => c.name.toLowerCase().startsWith(q));
  const contains = RECOMMENDED_CITIES.filter(
    (c) => !c.name.toLowerCase().startsWith(q) && c.name.toLowerCase().includes(q),
  );
  return [...prefix, ...contains].slice(0, limit);
}
