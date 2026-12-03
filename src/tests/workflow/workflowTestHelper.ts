import path from 'node:path';
import { Context } from '@temporalio/activity';
import type { TestWorkflowEnvironment } from '@temporalio/testing';
import { Worker } from '@temporalio/worker';
import type { HotelOffer, SearchParams } from '@/domain/types';

export const TEST_TASK_QUEUE = 'test-hotel-rate-comparator';
export const TEST_WORKFLOWS_PATH = path.resolve(__dirname, '../../temporal/workflows.ts');

export const BASE_SEARCH_PARAMS: SearchParams = {
  city: 'Tokyo',
  checkIn: '2026-12-10',
  checkOut: '2026-12-12',
};

export const OFFER_B: HotelOffer = {
  hotelId: 'b-1',
  name: 'Tokyo Central Inn',
  price: 160,
  supplier: 'Supplier B',
};

export interface MockSupplierActivities {
  fetchSupplierA: (p: SearchParams) => Promise<HotelOffer[]>;
  fetchSupplierB: (p: SearchParams) => Promise<HotelOffer[]>;
}

export function delayedAbortableActivity(delayMs: number, onAbort?: () => void) {
  return () =>
    new Promise<HotelOffer[]>((_, reject) => {
      const timer = setTimeout(() => reject(new Error('Late failure')), delayMs);
      Context.current().cancellationSignal.addEventListener('abort', () => {
        clearTimeout(timer);
        onAbort?.();
        reject(new Error('Aborted'));
      });
    });
}

export async function runWorkflowWithActivities(
  testEnv: TestWorkflowEnvironment,
  activities: MockSupplierActivities,
  workflowId: string,
) {
  const worker = await Worker.create({
    connection: testEnv.nativeConnection,
    taskQueue: TEST_TASK_QUEUE,
    workflowsPath: TEST_WORKFLOWS_PATH,
    activities,
  });

  return worker.runUntil(() =>
    testEnv.client.workflow.execute('compareHotelRatesWorkflow', {
      taskQueue: TEST_TASK_QUEUE,
      workflowId,
      args: [BASE_SEARCH_PARAMS],
    }),
  );
}
