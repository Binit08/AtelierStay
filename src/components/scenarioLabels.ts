import type { SimulationScenario } from '@/domain/types';

export const SCENARIO_LABELS: Record<SimulationScenario, string> = {
  normal: 'Normal (both suppliers healthy)',
  'a-cheaper': 'Supplier A cheaper',
  'b-cheaper': 'Supplier B cheaper',
  tie: 'Exact price tie (Supplier A wins)',
  'a-fails': 'Supplier A fails (Supplier B succeeds)',
  'both-fail': 'Both suppliers fail',
  'a-empty': 'Supplier A returns empty',
  'both-empty': 'Both suppliers return empty',
  'a-slow-timeout': 'Supplier A slow timeout (>5s)',
  'a-flaky-2x': 'Supplier A flaky 2x then succeeds',
};
