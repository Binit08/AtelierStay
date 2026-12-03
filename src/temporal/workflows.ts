import {
  ApplicationFailure,
  CancelledFailure,
  isCancellation,
  proxyActivities,
} from '@temporalio/workflow';
import { selectBestHotelOffer } from '../domain/rateComparator';
import type { SearchParams, SearchResponse } from '../domain/types';
import type * as activities from './activities';

const { fetchSupplierA, fetchSupplierB } = proxyActivities<typeof activities>({
  startToCloseTimeout: '5 seconds',
  scheduleToCloseTimeout: '6 seconds',
  retry: {
    initialInterval: '200ms',
    backoffCoefficient: 2,
    maximumAttempts: 3,
  },
});

/** Queries both suppliers in parallel and returns the cheapest hotel offer. */
export async function compareHotelRatesWorkflow(
  params: SearchParams,
): Promise<SearchResponse> {
  const [resultA, resultB] = await Promise.allSettled([
    fetchSupplierA(params),
    fetchSupplierB(params),
  ]);

  if (
    (resultA.status === 'rejected' && isCancellation(resultA.reason)) ||
    (resultB.status === 'rejected' && isCancellation(resultB.reason))
  ) {
    throw new CancelledFailure('Hotel rate search cancelled');
  }

  if (resultA.status === 'rejected' && resultB.status === 'rejected') {
    throw ApplicationFailure.nonRetryable('Both hotel suppliers failed');
  }

  const offersA = resultA.status === 'fulfilled' ? resultA.value : [];
  const offersB = resultB.status === 'fulfilled' ? resultB.value : [];

  return selectBestHotelOffer(offersA, offersB);
}
