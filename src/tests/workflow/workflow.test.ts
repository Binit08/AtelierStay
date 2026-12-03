import { CancelledFailure, WorkflowFailedError } from '@temporalio/client';
import { TestWorkflowEnvironment } from '@temporalio/testing';
import { Worker } from '@temporalio/worker';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { HotelOffer } from '@/domain/types';
import {
  BASE_SEARCH_PARAMS,
  delayedAbortableActivity,
  OFFER_B,
  runWorkflowWithActivities,
  TEST_TASK_QUEUE,
  TEST_WORKFLOWS_PATH,
} from './workflowTestHelper';

let testEnv: TestWorkflowEnvironment;

describe('compareHotelRatesWorkflow', () => {
  beforeAll(async () => {
    testEnv = await TestWorkflowEnvironment.createTimeSkipping();
  });

  afterAll(async () => {
    await testEnv?.teardown();
  });

  it('returns Supplier B offer when Supplier A fails and Supplier B succeeds', async () => {
    const result = await runWorkflowWithActivities(
      testEnv,
      {
        fetchSupplierA: async () => { throw new Error('Supplier A 500'); },
        fetchSupplierB: async () => [OFFER_B],
      },
      'wf-a-fails',
    );
    expect(result).toEqual({ status: 'SUCCESS', bestOffer: OFFER_B });
  });

  it('throws non-retryable failure when both suppliers fail', async () => {
    await expect(
      runWorkflowWithActivities(
        testEnv,
        {
          fetchSupplierA: async () => { throw new Error('Supplier A down'); },
          fetchSupplierB: async () => { throw new Error('Supplier B down'); },
        },
        'wf-both-fail',
      ),
    ).rejects.toThrow(WorkflowFailedError);
  });

  it('times out slow supplier (>5s) and returns the fast supplier offer', async () => {
    const result = await runWorkflowWithActivities(
      testEnv,
      {
        fetchSupplierA: delayedAbortableActivity(6500),
        fetchSupplierB: async () => [OFFER_B],
      },
      'wf-a-slow-timeout',
    );
    expect(result).toEqual({ status: 'SUCCESS', bestOffer: OFFER_B });
  });

  it('retries flaky Supplier A twice and succeeds on the 3rd attempt', async () => {
    let attempts = 0;
    const offerA: HotelOffer = {
      hotelId: 'a-1', name: 'Tokyo Grand Horizon', price: 120, supplier: 'Supplier A',
    };
    const result = await runWorkflowWithActivities(
      testEnv,
      {
        fetchSupplierA: async () => {
          attempts += 1;
          if (attempts < 3) throw new Error(`Transient 500 attempt ${attempts}`);
          return [offerA];
        },
        fetchSupplierB: async () => [OFFER_B],
      },
      'wf-a-flaky-2x',
    );
    expect(attempts).toBe(3);
    expect(result).toEqual({ status: 'SUCCESS', bestOffer: offerA });
  });

  it('aborts in-flight activities on mid-way workflow cancellation', async () => {
    let signalAborted = false;
    let markStarted!: () => void;
    const started = new Promise<void>((resolve) => { markStarted = resolve; });
    const baseSlow = delayedAbortableActivity(10_000, () => { signalAborted = true; });

    const worker = await Worker.create({
      connection: testEnv.nativeConnection,
      taskQueue: TEST_TASK_QUEUE,
      workflowsPath: TEST_WORKFLOWS_PATH,
      activities: {
        fetchSupplierA: () => { markStarted(); return baseSlow(); },
        fetchSupplierB: async () => [OFFER_B],
      },
    });

    await worker.runUntil(async () => {
      const handle = await testEnv.client.workflow.start('compareHotelRatesWorkflow', {
        taskQueue: TEST_TASK_QUEUE, workflowId: 'wf-cancel-midway', args: [BASE_SEARCH_PARAMS],
      });
      await started;
      await handle.cancel();
      await expect(handle.result()).rejects.toSatisfy(
        (err: unknown) => err instanceof WorkflowFailedError && err.cause instanceof CancelledFailure,
      );
    });
    expect(signalAborted).toBe(true);
  });
});
