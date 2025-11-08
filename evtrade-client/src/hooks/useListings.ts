import { useState, useEffect, useCallback, useRef } from 'react';
import listingApi, { getListings, ListingQuery } from '../utils/listingApi';
import type { Listing } from '../types/listing';

const CACHE_TIME = 5 * 60 * 1000; // 5 minutes cache
const DEBOUNCE_MS = 500; // 500ms debounce for search/filter changes

type CacheEntry = {
  data: {
    items: Listing[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
  timestamp: number;
  query: string;
};

// In-memory cache
const cache = new Map<string, CacheEntry>();

function useListings(initialQuery?: ListingQuery) {
  const [query, setQuery] = useState<ListingQuery>(initialQuery || {});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [data, setData] = useState<{
    items: Listing[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  } | null>(null);

  // For debouncing
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>();
  
  // Convert query to cache key
  const getCacheKey = useCallback((q: ListingQuery) => {
    return JSON.stringify(q);
  }, []);

  // Check if cache is valid
  const isValidCache = useCallback((entry: CacheEntry) => {
    return Date.now() - entry.timestamp < CACHE_TIME;
  }, []);

  // Actual fetch function
  const fetchListings = useCallback(async (q: ListingQuery) => {
    const cacheKey = getCacheKey(q);
    
    // Check cache first
    const cached = cache.get(cacheKey);
    if (cached && isValidCache(cached)) {
      setData(cached.data);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await getListings(q);
      
      // Update cache
      cache.set(cacheKey, {
        data: result,
        timestamp: Date.now(),
        query: cacheKey
      });

      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch listings'));
    } finally {
      setLoading(false);
    }
  }, [getCacheKey, isValidCache]);

  // Debounced query updater
  const updateQuery = useCallback((newQuery: Partial<ListingQuery>) => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    setQuery(prev => {
      const merged = { ...prev, ...newQuery };
      
      // Remove undefined/null values
      Object.keys(merged).forEach(key => {
        if (merged[key as keyof ListingQuery] === undefined || 
            merged[key as keyof ListingQuery] === null || 
            merged[key as keyof ListingQuery] === '') {
          delete merged[key as keyof ListingQuery];
        }
      });

      // Reset page to 1 when filters/search change, but do NOT reset when caller is explicitly setting Page
  const nonPagingKeys = Object.keys(newQuery).filter(k => !['Page', 'PageSize'].includes(k));
      if (nonPagingKeys.length > 0) {
        // If there are filter keys (search/brand/min/max etc.), reset to first page
        merged.Page = 1;
      } else if (newQuery.Page !== undefined) {
        // If page is provided explicitly, respect it
        merged.Page = newQuery.Page;
      }

      return merged;
    });
  }, []);

  // Effect for fetching data
  useEffect(() => {
    debounceTimer.current = setTimeout(() => {
      fetchListings(query);
    }, DEBOUNCE_MS);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [query, fetchListings]);

  // Clear cache helper
  const clearCache = useCallback(() => {
    cache.clear();
  }, []);

  // Force refresh helper
  const refresh = useCallback(() => {
    const cacheKey = getCacheKey(query);
    cache.delete(cacheKey);
    fetchListings(query);
  }, [query, getCacheKey, fetchListings]);

  // Refetch with new query
  const refetch = useCallback(async (newQuery: Partial<ListingQuery> = {}) => {
    updateQuery(newQuery);
    return fetchListings({ ...query, ...newQuery });
  }, [updateQuery, fetchListings, query]);

  return {
    data,
    loading,
    error,
    updateQuery,
    refresh,
    clearCache,
    query,
    refetch
  };
}

// Hook for single listing
export function useListing(id: string | undefined) {
  const [data, setData] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchListing() {
      if (!id) return;
      
      setLoading(true);
      setError(null);

      try {
        const result = await listingApi.getListing(id);
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch listing'));
      } finally {
        setLoading(false);
      }
    }

    fetchListing();
  }, [id]);

  return {
    data,
    loading,
    error
  };
}

export { useListings };
export default useListings;