import { useState, useMemo, useEffect } from 'react';
import { SearchBar } from '../../components/ui';
import FilterPanel from '../../components/marketplace/FilterPanel';
import SearchResults from '../../components/marketplace/SearchResults';
import CompareBar from '../../components/marketplace/CompareBar';
import CompareModal from '../../components/marketplace/CompareModal';
import useListings from '../../hooks/useListings';
import favoritesApi from '../../utils/favoritesApi';
import type { Listing } from '../../types/listing';

interface ListingQuery {
  SearchTerm?: string;
  Brand?: string;
  MinYear?: number;
  MaxYear?: number;
  MinPrice?: number;
  MaxPrice?: number;
  MinBatteryCapacity?: number;
  MaxBatteryCapacity?: number;
  Page: number;
  PageSize: number;
  SortBy?: string;
  SortAscending?: boolean;
}

const sortOptions = [
  { value: 'createdat_desc', label: 'Newest First' },
  { value: 'createdat_asc', label: 'Oldest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

const defaultQuery: ListingQuery = {
  Page: 1,
  PageSize: 4,
};

interface ListingsResponse {
  items: Listing[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function formatFilterLabel(key: string, value: unknown): string {
  const k = String(key).toLowerCase();
  switch (k) {
    case 'brand':
      return `Brand: ${value}`;
    case 'minyear':
      return `Year: From ${value}`;
    case 'maxyear':
      return `Year: To ${value}`;
    case 'minprice':
      return `Price: From ${formatPrice(Number(value))}`;
    case 'maxprice':
      return `Price: To ${formatPrice(Number(value))}`;
    case 'minbatterycapacity':
      return `Battery: From ${value}kWh`;
    case 'maxbatterycapacity':
      return `Battery: To ${value}kWh`;
    case 'searchterm':
      return `Search: ${value}`;
    case 'listingtype':
      return `Type: ${value}`;
    default:
      return `${key}: ${value}`;
  }
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(value);
}


export default function SearchPage() {
  // View mode state
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filter state is managed via the listings hook and FilterPanel -> updateQuery

  // Compare state
  const [compareItems, setCompareItems] = useState<number[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Use listings hook with query (hook manages debounce and caching)
  const { data, loading, error, updateQuery, query: hookQuery } = useListings({
    ...defaultQuery,
    SortBy: 'createdat',
    SortAscending: false
  });

  // Active filters display
  const activeFilters = useMemo(() => {
    return (Object.entries(hookQuery || {}) as [keyof ListingQuery, unknown][]).filter(([key, value]) => {
      if (['Page', 'PageSize', 'SortBy', 'SortAscending'].includes(String(key))) return false;
      if (typeof value === 'number') return value > 0;
      if (typeof value === 'string') return value.trim() !== '';
      return false;
    });
  }, [hookQuery]);

  // Only search when search button is clicked or Enter is pressed
  const handleSearch = (term: string) => {
    if (term.trim()) {
      updateQuery({ SearchTerm: term, Page: 1 });
    }
  };


  

  const applyFilters = () => {
    // Ensure we apply the current query and reset to first page
    updateQuery({ ...(hookQuery ?? {}), Page: 1 });
  };

  const removeFilter = (key: keyof ListingQuery) => {
    const newQuery = { ...hookQuery };
    // Reset the specific filter to undefined
    if (key === 'SearchTerm') {
      newQuery.SearchTerm = '';
    } else {
      newQuery[key] = undefined;
    }
    // Keep the page size and sort settings
    updateQuery({
      ...newQuery,
      Page: 1,
      PageSize: defaultQuery.PageSize,
      SortBy: newQuery.SortBy || 'createdat',
      SortAscending: newQuery.SortAscending ?? false
    });
  };

  const clearFilters = () => {
    updateQuery(defaultQuery);
  };

  // Compare handlers
  const handleCompare = (id: number) => {
    setCompareItems(prev => {
      if (prev.includes(id)) {
        return prev.filter(i => i !== id);
      }
      if (prev.length >= 4) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const clearCompare = () => {
    setCompareItems([]);
  };

  const removeFromCompare = (id: number) => {
    setCompareItems(prev => prev.filter(i => i !== id));
  };

  // Handle sort change
  const handleSortChange = (value: string) => {
    const [SortBy, direction] = value.split('_');
    if (SortBy && (direction === 'asc' || direction === 'desc')) {
      updateQuery({ SortBy, SortAscending: direction === 'asc', Page: 1 });
    }
  };

  const compareListings = data?.items.filter(item => compareItems.includes(item.id)) ?? [];

  // Favorites state and handlers
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    let mounted = true;
    async function loadFavs() {
      try {
        const ids = await favoritesApi.getFavorites();
        if (mounted) setFavorites(ids || []);
      } catch {
        // ignore
      }
    }
    loadFavs();

    const onAuthChange = () => {
      loadFavs();
    };
    window.addEventListener('auth-change', onAuthChange);
    window.addEventListener('storage', onAuthChange);

    return () => { mounted = false; window.removeEventListener('auth-change', onAuthChange); window.removeEventListener('storage', onAuthChange); };
  }, []);

  async function handleFavorite(id: number) {
    // optimistic update
    const wasFav = favorites.includes(id);
    setFavorites(prev => wasFav ? prev.filter(x => x !== id) : [...prev, id]);
    try {
      const ok = wasFav ? await favoritesApi.removeFavorite(id) : await favoritesApi.addFavorite(id);
      if (!ok) {
        setFavorites(prev => wasFav ? [...prev, id] : prev.filter(x => x !== id));
        alert('Failed to update favorite. Please try again.');
      }
    } catch (err) {
      setFavorites(prev => wasFav ? [...prev, id] : prev.filter(x => x !== id));
      alert('Failed to update favorite. Please try again.');
    }
  }

  // Error states for different actions
  const [filterError, setFilterError] = useState<string | null>(null);
  const [sortError, setSortError] = useState<string | null>(null);

  // Use the listings hook with search and filters
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="space-y-4">
          <p className="text-red-600 font-semibold">Error loading listings:</p>
          <p className="text-red-500">{error?.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Search Section */}
      <div className="bg-primary-700 text-white py-8 md:py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl md:text-3xl font-bold mb-6 text-center">
            Find Your Perfect Electric Vehicle or Battery
          </h1>
          <div className="max-w-3xl mx-auto">
            <SearchBar
              placeholder="Search by model, manufacturer, or keywords..."
              onSearch={handleSearch}
              initialValue={hookQuery?.SearchTerm}
              className="text-black placeholder-gray-500"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filter Panel */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-lg  p-6 sticky top-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Filters</h2>
                
              </div>
              <FilterPanel
                value={{
                  Brand: hookQuery?.Brand,
                  MinYear: hookQuery?.MinYear,
                  MaxYear: hookQuery?.MaxYear,
                  MinPrice: hookQuery?.MinPrice,
                  MaxPrice: hookQuery?.MaxPrice,
                  Page: hookQuery?.Page,
                  PageSize: hookQuery?.PageSize,
                  SortBy: hookQuery?.SortBy,
                  SortAscending: hookQuery?.SortAscending
                }}
                onChange={updateQuery}
                onClear={() => {
                  // Clear filters: reset everything (including SearchTerm) and restore initial sort
                  updateQuery({
                    ...defaultQuery,
                    SearchTerm: '',
                    Brand: undefined,
                    MinYear: undefined,
                    MaxYear: undefined,
                    MinPrice: undefined,
                    MaxPrice: undefined,
                    MinBatteryCapacity: undefined,
                    MaxBatteryCapacity: undefined,
                    SortBy: 'createdat',
                    SortAscending: false
                  });
                }}
              />
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:w-3/4">
            {/* Sort and View Options */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div className="flex items-center gap-4 w-full sm:w-auto">
                {data ? (
                  <span className="text-gray-600">
                    {data.total} results
                  </span>
                ) : null}
                <select
                  className="border rounded px-3 py-1.5"
                  value={`${hookQuery?.SortBy || 'createdat'}_${hookQuery?.SortAscending ? 'asc' : 'desc'}`}
                  onChange={(e) => handleSortChange(e.target.value)}
                >
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode(prev => prev === 'grid' ? 'list' : 'grid')}
                  className="p-2 hover:bg-gray-100 rounded"
                  aria-label={viewMode === 'grid' ? 'Switch to list view' : 'Switch to grid view'}
                >
                  {viewMode === 'grid' ? '📋' : '📑'}
                </button>
              </div>
            </div>

            {/* Active Filters */}
            {activeFilters.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {activeFilters.map(([key, value]) => (
                  <span
                    key={key}
                    className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                  >
                    {formatFilterLabel(key, value)}
                    <button
                      onClick={() => removeFilter(key as keyof ListingQuery)}
                      className="hover:text-primary-600"
                      aria-label={`Remove ${key} filter`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Loading State */}
            {loading ? (
              <div className={viewMode === 'grid'
                ? "grid grid-cols-1 sm:grid-cols-2 gap-6"
                : "flex flex-col gap-4"
              }>
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white rounded-lg shadow animate-pulse">
                    <div className={`${viewMode === 'list' ? 'h-32' : 'h-48'} bg-gray-200 rounded-t-lg`} />
                    <div className="p-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Results Grid */
              <SearchResults
                items={data?.items ?? []}
                viewMode={viewMode}
                onFavorite={handleFavorite}
                onCompare={handleCompare}
                onBuy={(id) => {/* TODO: Implement buy */ }}
                onBid={(id) => {/* TODO: Implement bid */ }}
                compareItems={compareItems}
                favorites={favorites}
              />
            )}

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <nav className="flex items-center gap-2">
                  <button
                    className="px-3 py-1 rounded border hover:bg-gray-50 disabled:opacity-50"
                    disabled={(hookQuery?.Page ?? 1) === 1}
                    onClick={() => updateQuery({ Page: (hookQuery?.Page ?? 1) - 1 })}
                  >
                    Previous
                  </button>
                  {data && [...Array(data.totalPages)].map((_, i) => (
                    <button
                      key={i}
                      className={`px-3 py-1 rounded ${(hookQuery?.Page ?? 1) === i + 1
                          ? 'bg-primary-600 text-white'
                          : 'border hover:bg-gray-50'
                        }`}
                      onClick={() => updateQuery({ Page: i + 1 })}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    className="px-3 py-1 rounded border hover:bg-gray-50 disabled:opacity-50"
                    disabled={(hookQuery?.Page ?? 1) === data?.totalPages}
                    onClick={() => updateQuery({ Page: (hookQuery?.Page ?? 1) + 1 })}
                  >
                    Next
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Compare Bar */}
      {compareItems.length > 0 && (
        <CompareBar
          items={compareListings}
          onCompare={() => setIsCompareModalOpen(true)}
          onClear={clearCompare}
          onRemove={removeFromCompare}
        />
      )}

      {/* Compare Modal */}
      <CompareModal
        open={isCompareModalOpen}
        items={compareListings}
        onClose={() => setIsCompareModalOpen(false)}
        onConfirm={() => {
          // You can add additional actions here if needed
          setIsCompareModalOpen(false);
        }}
      />
    </div>
  );
}