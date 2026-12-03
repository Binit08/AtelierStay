import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as workflowListService from '@/services/workflowListService';
import { GET } from '@/app/api/workflows/route';

describe('GET /api/workflows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 200 with workflow summaries and Temporal UI metadata', async () => {
    vi.spyOn(workflowListService, 'listRecentWorkflows').mockResolvedValueOnce([
      {
        workflowId: 'hotel-search-123',
        runId: 'run-abc',
        status: 'COMPLETED',
        taskQueue: 'hotel-rate-comparator',
        historyLength: 11,
        startTime: '2026-12-03T10:00:00.000Z',
        closeTime: '2026-12-03T10:00:01.000Z',
      },
    ]);

    const res = await GET();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.workflows).toHaveLength(1);
    expect(json.workflows[0].workflowId).toBe('hotel-search-123');
    expect(json.temporalUiUrl).toBe('http://localhost:8233');
  });

  it('returns 503 when Temporal server is unreachable', async () => {
    vi.spyOn(workflowListService, 'listRecentWorkflows').mockRejectedValueOnce(
      new Error('Failed to connect before the deadline'),
    );

    const res = await GET();
    expect(res.status).toBe(503);
  });
});
