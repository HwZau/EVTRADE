import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as listingApi from '../utils/listingApi';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  clear: vi.fn(),
  removeItem: vi.fn(),
  length: 0,
  key: vi.fn(),
};

globalThis.localStorage = localStorageMock as any;

describe('listingApi', () => {
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();
    
    // Mock fetch globally
    globalThis.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        headers: new Headers({
          'content-type': 'application/json'
        }),
        text: () => Promise.resolve(JSON.stringify({ 
          items: [], 
          total: 0, 
          page: 1, 
          pageSize: 10, 
          totalPages: 1 
        })),
        json: () => Promise.resolve({ 
          items: [], 
          total: 0, 
          page: 1, 
          pageSize: 10, 
          totalPages: 1 
        })
      })
    ) as any;
  });
  it('should expose required methods', () => {
    expect(typeof listingApi.getListings).toBe('function');
    expect(typeof listingApi.getListing).toBe('function');
    expect(typeof listingApi.createListing).toBe('function');
    expect(typeof listingApi.updateListing).toBe('function');
    expect(typeof listingApi.deleteListing).toBe('function');
  });

  it('should handle empty query parameters', async () => {
    const result = await listingApi.getListings();
    expect(result).toBeDefined();
    expect(Array.isArray(result.items)).toBe(true);
  });

  it('should handle query parameters', async () => {
    const query = {
      search: 'test',
      Page: 1,
      PageSize: 10
    };
    const result = await listingApi.getListings(query);
    expect(result).toBeDefined();
    expect(Array.isArray(result.items)).toBe(true);
    expect(typeof result.total).toBe('number');
    expect(typeof result.page).toBe('number');
    expect(typeof result.pageSize).toBe('number');
    expect(typeof result.totalPages).toBe('number');
  });
});
