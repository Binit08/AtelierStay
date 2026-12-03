import { ApplicationFailure, Context } from '@temporalio/activity';
import type { HotelOffer, SearchParams, SupplierName } from '../domain/types';

interface RawOfferPayload {
  hotelId: string;
  name: string;
  price: number;
}

function getBaseUrl(): string {
  return process.env.SUPPLIER_API_BASE_URL || 'http://127.0.0.1:3000';
}

function buildSupplierUrl(path: string, params: SearchParams, attemptKey: string): string {
  const url = new URL(path, getBaseUrl());
  url.searchParams.set('city', params.city);
  url.searchParams.set('checkIn', params.checkIn);
  url.searchParams.set('checkOut', params.checkOut);
  url.searchParams.set('scenario', params.scenario ?? 'normal');
  url.searchParams.set('attemptKey', attemptKey);
  return url.toString();
}

async function fetchSupplierOffers(
  supplier: SupplierName,
  path: string,
  params: SearchParams,
): Promise<HotelOffer[]> {
  const context = Context.current();
  const attemptKey = context.info.workflowExecution?.workflowId ?? context.info.activityId;
  const url = buildSupplierUrl(path, params, attemptKey);

  const response = await fetch(url, {
    method: 'GET',
    signal: context.cancellationSignal,
    headers: { Accept: 'application/json' },
  });

  if (response.status >= 400 && response.status < 500) {
    const text = await response.text().catch(() => '');
    throw ApplicationFailure.nonRetryable(
      `${supplier} client error (${response.status}): ${text || response.statusText}`,
    );
  }

  if (!response.ok) {
    throw new Error(`${supplier} server error (${response.status})`);
  }

  const payload = (await response.json()) as RawOfferPayload[];
  if (!Array.isArray(payload)) {
    throw ApplicationFailure.nonRetryable(`${supplier} returned an invalid offer payload`);
  }

  return payload.map((item) => {
    const price = Number(item?.price);
    if (!item || typeof item !== 'object' || !Number.isFinite(price) || price < 0) {
      throw ApplicationFailure.nonRetryable(`${supplier} returned a malformed offer item`);
    }
    return {
      hotelId: String(item.hotelId ?? ''),
      name: String(item.name ?? 'Unnamed Hotel'),
      price,
      supplier,
    };
  });
}

/** Fetches hotel offers from Supplier A, forwarding Temporal cancellation. */
export async function fetchSupplierA(params: SearchParams): Promise<HotelOffer[]> {
  return fetchSupplierOffers('Supplier A', '/supplierA/hotels', params);
}

/** Fetches hotel offers from Supplier B, forwarding Temporal cancellation. */
export async function fetchSupplierB(params: SearchParams): Promise<HotelOffer[]> {
  return fetchSupplierOffers('Supplier B', '/supplierB/hotels', params);
}
