import { useMemo, useState, useEffect } from 'react';
import { SearchBar } from '../../components/ui';
import FilterPanel from '../../components/marketplace/FilterPanel';
import SearchResults from '../../components/marketplace/SearchResults';
import CompareBar from '../../components/marketplace/CompareBar';
import CompareModal from '../../components/marketplace/CompareModal';
import favoritesApi from '../../utils/favoritesApi';
// BuyNowModal removed: checkout page used for payment flow
import AuctionModal from '../../components/marketplace/AuctionModal';
import type { Listing } from '../../types/listing';
import useListings from '../../hooks/useListings';
// prefer server-side filtering via listingApi; keep client helper for fallback
import filterListings from '../../utils/filterListings';

import { useNavigate, useLocation } from 'react-router-dom';
import transactionApi from '../../utils/transactionApi';
import { getToken } from '../../utils/auth';

export default function Listings() {
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState<Record<string, unknown>>({});
  const [compare, setCompare] = useState<Listing[]>([]);
  const { data: listingsData, loading, error, updateQuery } = useListings();
  const listings = listingsData?.items ?? [];

  // Update query when search/filters change
  useEffect(() => {
    const query: any = {};
    if (q) query.SearchTerm = q;
    // map known filter fields to backend query shape
    if ((filters as any).minYear) query.MinYear = (filters as any).minYear;
    if ((filters as any).maxYear) query.MaxYear = (filters as any).maxYear;
    if ((filters as any).minKwh) query.MinBatteryCapacity = (filters as any).minKwh;
    if ((filters as any).maxKwh) query.MaxBatteryCapacity = (filters as any).maxKwh;
    if ((filters as any).minPrice) query.MinPrice = (filters as any).minPrice;
    if ((filters as any).maxPrice) query.MaxPrice = (filters as any).maxPrice;
    if ((filters as any).brands) query.Brand = Array.isArray((filters as any).brands) ? (filters as any).brands.join(',') : (filters as any).brands;
    // call server-side listing fetch
    updateQuery(query);
  }, [q, filters, updateQuery]);

  // fallback local filtering when server returns full list or backend doesn't support all filters
  const filtered = useMemo(() => {
    const queryParams = {
      Brand: (filters as any).brands,
      MinYear: (filters as any).minYear,
      MaxYear: (filters as any).maxYear,
      MinPrice: (filters as any).minPrice,
      MaxPrice: (filters as any).maxPrice
    };
    return filterListings(listings || [], queryParams);
  }, [listings, q, filters]);
  const [favorites, setFavorites] = useState<number[]>([]);

  // load favorites on mount and after login
  useEffect(() => {
    let mounted = true;
    async function loadFavorites() {
      const token = localStorage.getItem('auth_token');
      if (token) {
        const ids = await favoritesApi.getFavorites();
        if (mounted) setFavorites(ids || []);
      }
    }
    loadFavorites();
    return () => { mounted = false; };
  }, []);

  function toggleFavorite(id: number) {
    setFavorites((prev) => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  }

  function toggleCompare(item: Listing) {
    setCompare((prev) => {
      const exists = prev.find((p) => p.id === item.id);
      if (exists) return prev.filter((p) => p.id !== item.id);
      if (prev.length >= 4) return prev; // limit 4
      return [...prev, item];
    });
  }

  const [compareModalOpen, setCompareModalOpen] = useState(false);
  // buy flow uses checkout page now
  const [auctionModalFor, setAuctionModalFor] = useState<Listing | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  if (loading) return <div className="text-center py-8">Loading listings...</div>;
  if (error) return <div className="text-center py-8">Error loading listings: {error.message}</div>;


  

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-1">
        <FilterPanel
          value={filters}
          onChange={(f) => setFilters(f)}
          onApply={() => undefined}
          onClear={() => setFilters({})}
        />
      </div>

      <div className="lg:col-span-3">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Listings</h2>
          </div>
          <SearchBar onChange={setQ} placeholder="Search by model, price, etc." />
        </div>

        <SearchResults
          items={listings}
          onFavorite={(id) => toggleFavorite(id)}
          favorites={favorites}
          onCompare={(id) => {
            const it = listings.find((s: Listing) => s.id === id);
            if (it) toggleCompare(it);
          }}
            onBuy={(id) => {
              // require login to proceed to checkout
              if (!getToken()) {
                const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`;
                navigate(dest);
                return;
              }
              navigate(`/checkout/${id}`);
            }}
            onBid={(id) => {
              // require login for bidding
              if (!getToken()) {
                const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`;
                navigate(dest);
                return;
              }
              const it = listings.find((s: Listing) => s.id === id);
              if (it) setAuctionModalFor(it);
            }}
        />
      </div>

      <CompareBar
        items={compare}
        onCompare={() => setCompareModalOpen(true)}
        onClear={() => setCompare([])}
        onRemove={(id) => setCompare((p) => p.filter((x) => x.id !== id))}
      />

      <CompareModal
        open={compareModalOpen}
        items={compare}
        onClose={() => setCompareModalOpen(false)}
        onConfirm={() => {
          try {
            sessionStorage.setItem('compare_items', JSON.stringify(compare));
          } catch (e) {
            // ignore sessionStorage errors
          }
          navigate('/listings/compare', { state: { items: compare } });
        }}
      />

      {/* BuyNowModal removed; checkout flow handles purchases */}

      <AuctionModal
        open={!!auctionModalFor}
        item={auctionModalFor}
        onClose={() => setAuctionModalFor(null)}
        onPlaceBid={async ({ bidder, amount }) => {
          try {
            const res = await transactionApi.createTransaction({ ListingId: auctionModalFor?.id as number, TransactionType: 'Auction', OfferAmount: amount, PaymentMethod: 'Mock' });
            if ((res as any)?.Success === false) throw new Error((res as any)?.Message || 'Bid failed');
            alert(`Bid placed: ${amount} by ${bidder} for ${auctionModalFor?.title}`);
            setAuctionModalFor(null);
          } catch (err) {
            alert('Bid failed: ' + String(err));
          }
        }}
      />
    </div>
  );
}
