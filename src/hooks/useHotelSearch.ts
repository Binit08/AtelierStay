'use client';

import { useEffect, useRef, useState } from 'react';
import type { SearchParams, SearchResponse } from '@/domain/types';

export function useHotelSearch() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const search = async (params: SearchParams) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/search-hotels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => null)) as
        | (SearchResponse & { error?: string })
        | null;
      if (!response.ok || !data) {
        setError(data?.error || `Request failed with status ${response.status}`);
        return;
      }
      setResult(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('Search cancelled.');
        return;
      }
      setError('Failed to connect to the hotel search service.');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const cancel = () => abortRef.current?.abort();
  const reset = () => {
    setResult(null);
    setError(null);
  };

  return { isLoading, result, error, search, cancel, reset };
}
