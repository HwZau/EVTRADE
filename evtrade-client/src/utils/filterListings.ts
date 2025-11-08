import { Listing } from '../types/listing';

// Match backend SearchService.cs query parameters
export type ListingQueryParams = {
  Page?: number;
  PageSize?: number;
  Brand?: string;
  MinYear?: number;
  MaxYear?: number;
  MinPrice?: number;
  MaxPrice?: number;
  SortBy?: string;
  SortAscending?: boolean;
};

/**
 * Filter listings based on search criteria from backend
 * Matches SearchService.cs logic
 */
export function filterListings(items: Listing[], filters: ListingQueryParams) {
  return items.filter((item) => {
    // Brand/Manufacturer filter
    if (filters.Brand && (!item.manufacturer || 
        !item.manufacturer.toLowerCase().includes(filters.Brand.toLowerCase()))) {
      return false;
    }

    // Year range filter
    if (filters.MinYear && item.modelYear && item.modelYear < filters.MinYear) {
      return false;
    }
    if (filters.MaxYear && item.modelYear && item.modelYear > filters.MaxYear) {
      return false;
    }

    // Price range filter
    if (filters.MinPrice && item.price && item.price < filters.MinPrice) {
      return false;
    }
    if (filters.MaxPrice && item.price && item.price > filters.MaxPrice) {
      return false;
    }

    return true;
  });
}

/**
 * Sort listings based on search criteria
 * Matches SearchService.cs logic
 */
export function sortListings(items: Listing[], sortBy?: string, ascending: boolean = false) {
  return [...items].sort((a, b) => {
    const order = ascending ? 1 : -1;
    
    switch (sortBy?.toLowerCase()) {
      case 'price':
        return ((a.price ?? 0) - (b.price ?? 0)) * order;
      case 'createdat':
        return (
          (new Date(a.createdAt ?? 0).getTime() - 
           new Date(b.createdAt ?? 0).getTime()
          ) * order
        );
      default: // Default sort by createdAt desc
        return (
          (new Date(b.createdAt ?? 0).getTime() - 
           new Date(a.createdAt ?? 0).getTime())
        );
    }
  });
}

/**
 * Apply all filters and sorting to listings
 * @param items The listings to filter and sort
 * @param params The query parameters from the API
 * @returns Filtered and sorted listings
 */
export function applyListingFilters(
  items: Listing[], 
  params: ListingQueryParams
): { items: Listing[]; total: number; totalPages: number } {
  // First apply filters
  const filtered = filterListings(items, params);

  // Then apply sorting
  const sorted = sortListings(filtered, params.SortBy, params.SortAscending);

  // Finally apply pagination
  const pageSize = Math.max(1, params.PageSize ?? 10);
  const total = sorted.length;
  const totalPages = Math.ceil(total / pageSize);
  const page = Math.max(1, params.Page ?? 1);
  const start = (page - 1) * pageSize;
  const paged = sorted.slice(start, start + pageSize);

  return {
    items: paged,
    total,
    totalPages
  };
}

export default applyListingFilters;
