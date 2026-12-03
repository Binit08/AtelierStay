import crypto from 'node:crypto';
import { CancelledFailure, TimeoutFailure, WorkflowFailedError } from '@temporalio/client';
import type { SearchParams, SearchResponse } from '../domain/types';
import { HOTEL_TASK_QUEUE } from '../temporal/constants';
import type { compareHotelRatesWorkflow } from '../temporal/workflows';
import { getTemporalClient, resetTemporalClient } from './temporalClient';

export class SearchAbortedError extends Error {
  constructor(message = 'Hotel search was cancelled') {
    super(message);
    this.name = 'SearchAbortedError';
  }
}

export class SuppliersUnavailableError extends Error {
  constructor(message = 'Both hotel suppliers failed') {
    super(message);
    this.name = 'SuppliersUnavailableError';
  }
}

export class WorkflowTimeoutError extends Error {
  constructor(message = 'Hotel search timed out — ensure the Temporal worker is running.') {
    super(message);
    this.name = 'WorkflowTimeoutError';
  }
}

function hasCauseOfType<T extends new (...args: never[]) => Error>(
  err: unknown,
  ErrorClass: T,
): boolean {
  if (err instanceof ErrorClass) {
    return true;
  }
  if (err && typeof err === 'object' && 'cause' in err) {
    return hasCauseOfType((err as { cause?: unknown }).cause, ErrorClass);
  }
  return false;
}

export class HotelSearchService {
  /** Starts a Temporal workflow to compare rates and propagates client abort as cancellation. */
  static async search(
    params: SearchParams,
    abortSignal?: AbortSignal,
  ): Promise<SearchResponse> {
    if (abortSignal?.aborted) {
      throw new SearchAbortedError();
    }

    const client = await getTemporalClient();
    const workflowId = `hotel-search-${crypto.randomUUID()}`;

    let handle;
    try {
      handle = await client.workflow.start<typeof compareHotelRatesWorkflow>(
        'compareHotelRatesWorkflow',
        {
          taskQueue: HOTEL_TASK_QUEUE,
          workflowId,
          workflowExecutionTimeout: '20 seconds',
          args: [params],
        },
      );
    } catch (error) {
      resetTemporalClient();
      throw error;
    }

    const onAbort = () => {
      void handle.cancel().catch(() => {});
    };

    abortSignal?.addEventListener('abort', onAbort, { once: true });
    if (abortSignal?.aborted) {
      onAbort();
    }

    try {
      return await handle.result();
    } catch (error) {
      if (
        abortSignal?.aborted ||
        (error instanceof WorkflowFailedError && hasCauseOfType(error.cause, CancelledFailure))
      ) {
        throw new SearchAbortedError();
      }
      if (error instanceof WorkflowFailedError) {
        if (hasCauseOfType(error.cause, TimeoutFailure)) {
          throw new WorkflowTimeoutError();
        }
        throw new SuppliersUnavailableError(error.cause?.message || 'Both hotel suppliers failed');
      }
      resetTemporalClient();
      throw error;
    } finally {
      abortSignal?.removeEventListener('abort', onAbort);
    }
  }
}
