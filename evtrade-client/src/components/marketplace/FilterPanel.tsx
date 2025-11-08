import { useEffect, useState, useCallback } from 'react';
import listingApi from '../../utils/listingApi';
import { ListingQueryParams } from '../../utils/filterListings';

type RangeState = { min: number; max: number };

// Format numbers for display (VND currency)
function formatNumber(n: number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);
}

export default function FilterPanel({
  value,
  onChange,
  onApply,
  onClear,
}: {
  value?: ListingQueryParams;
  onChange: (params: ListingQueryParams) => void;
  onApply?: () => void;
  onClear?: () => void;
}) {
  // Keep all filter state in a single ListingQueryParams object
  const [filters, setFilters] = useState<ListingQueryParams>(() => ({
    Brand: value?.Brand ?? undefined,
    MinYear: value?.MinYear ?? undefined,
    MaxYear: value?.MaxYear ?? undefined,
    MinPrice: value?.MinPrice ?? undefined,
    MaxPrice: value?.MaxPrice ?? undefined,
    Page: 1,
    PageSize: 4 // Match the backend's page size
  }));

  const [brands, setBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<RangeState>(() => ({
    min: Number(filters.MinPrice ?? 0),
    max: Number(filters.MaxPrice ?? 1000000000)
  }));

  // Sync with external value changes
  useEffect(() => {
    // Treat parent's `value` as authoritative: replace internal filters when it changes.
    const next = {
      Brand: value?.Brand ?? undefined,
      MinYear: value?.MinYear ?? undefined,
      MaxYear: value?.MaxYear ?? undefined,
      MinPrice: value?.MinPrice ?? undefined,
      MaxPrice: value?.MaxPrice ?? undefined,
      Page: value?.Page ?? 1,
      PageSize: value?.PageSize ?? 4
    } as ListingQueryParams;

    setFilters(next);
    setPriceRange({
      min: Number(next.MinPrice ?? 0),
      max: Number(next.MaxPrice ?? 1000000000)
    });
  }, [value]);

  // Load manufacturers from API
  useEffect(() => {
    let mounted = true;
    const fetchManufacturers = async () => {
      try {
        type ListingItem = {
          manufacturer?: string;
        };

        const res = await listingApi.getListings({
          Page: 1,
          PageSize: 100,
          SortBy: 'createdat',
          SortAscending: false
        });

        if (!mounted) return;

        // Extract and sort unique manufacturers
        const items = (res.items || []) as ListingItem[];
        const uniqueBrands = Array.from(new Set(
          items
            .filter((item): item is ListingItem & { manufacturer: string } => 
              typeof item?.manufacturer === 'string' && item.manufacturer.length > 0
            )
            .map(item => item.manufacturer.trim())
        )).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));

        setBrands(uniqueBrands);
      } catch (e) {
        console.error('Failed to fetch manufacturers:', e);
      }
    };

    fetchManufacturers();
    return () => { mounted = false; };
  }, []);

  // Update internal filters only. Parent is notified only when Apply is clicked.
  const updateFilters = useCallback((updates: Partial<ListingQueryParams>) => {
    setFilters(curr => ({ ...curr, ...updates, Page: 1 }));
  }, []);

  // Load saved filters on mount (do not auto-apply)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('filter_presets');
      if (saved) {
        const presets = JSON.parse(saved);
        if (presets?.[0]) {
          setFilters(prev => ({ ...prev, ...presets[0] }));
        }
      }
    } catch (e) {
      console.error('Failed to load filter presets:', e);
    }
  }, []);

  // Save current filters
  const savePreset = useCallback(() => {
    try {
      const key = 'filter_presets';
      const saved = localStorage.getItem(key);
      const presets = saved ? JSON.parse(saved) : [];
      
      if (Object.values(filters).some(v => v !== undefined && v !== '')) {
        localStorage.setItem(key, JSON.stringify([filters, ...presets.slice(0, 4)]));
      }
    } catch (e) {
      console.error('Failed to save filter preset:', e);
    }
  }, [filters]);

  return (
    <aside className="bg-white p-4 rounded-lg border shadow-sm">
     

      <label className="block mb-4 text-sm">
        Brand
        <select
          className="mt-1 w-full p-2 border rounded"
          value={filters.Brand ?? ''}
          onChange={e => updateFilters({ Brand: e.target.value || undefined })}
        >
          <option value="">All Brands</option>
          {brands.length === 0 ? (
            <option disabled>Loading brands…</option>
          ) : (
            brands.map(b => (
              <option key={b} value={b}>{b}</option>
            ))
          )}
        </select>
      </label>

      <label className="block mb-2 text-sm">
        Year (From - To)
        <div className="flex gap-2 mt-1">
          <input
            type="number"
            className="w-1/2 p-2 border rounded"
            value={filters.MinYear ?? ''}
            onChange={e => updateFilters({
              MinYear: e.target.value ? Number(e.target.value) : undefined
            })}
            placeholder="Min"
          />
          <input
            type="number"
            className="w-1/2 p-2 border rounded"
            value={filters.MaxYear ?? ''}
            onChange={e => updateFilters({
              MaxYear: e.target.value ? Number(e.target.value) : undefined
            })}
            placeholder="Max"
          />
        </div>
      </label>

      <div className="block mb-4 text-sm">
        <label>Price</label>
        <div className="mt-1 px-2">
          <input
            type="range"
            className="w-full"
            min="0"
            max="1000000000"
            step="1000000"
            value={priceRange.min}
            onChange={e => {
              const v = Number(e.target.value);
              if (v <= priceRange.max) {
                setPriceRange(p => ({ ...p, min: v }));
                updateFilters({ MinPrice: v || undefined });
              }
            }}
          />
          <input
            type="range"
            className="w-full"
            min="0"
            max="1000000000"
            step="1000000"
            value={priceRange.max}
            onChange={e => {
              const v = Number(e.target.value);
              if (v >= priceRange.min) {
                setPriceRange(p => ({ ...p, max: v }));
                updateFilters({ MaxPrice: v || undefined });
              }
            }}
          />
          <div className="flex justify-between text-xs text-gray-600">
            <span>{formatNumber(priceRange.min)}</span>
            <span>{formatNumber(priceRange.max)}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          className="px-3 py-2 bg-primary-500 text-white rounded"
          onClick={() => {
            // Commit filters to parent in a single update (reset to first page)
            savePreset();
            onChange({ ...filters, Page: 1, PageSize: filters.PageSize ?? 4 });
            // don't call onApply here to avoid duplicate/overwriting updates in the parent
          }}
        >
          Apply
        </button>
        <button
          className="px-3 py-2 border rounded"
          onClick={() => {
            const cleared: ListingQueryParams = {
              Brand: undefined,
              MinYear: undefined,
              MaxYear: undefined,
              MinPrice: undefined,
              MaxPrice: undefined,
              Page: 1,
              PageSize: 4
            };
            // Reset internal state
            setFilters(cleared);
            setPriceRange({ min: 0, max: 1000000000 });
            // Update parent state and trigger onClear callback
            onChange(cleared);
            onClear?.();
          }}
        >
          Clear
        </button>
      </div>
    </aside>
  );
}