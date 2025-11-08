import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useListings from '../../hooks/useListings';
import SearchResults from '../../components/marketplace/SearchResults';
import type { Listing } from '../../types/listing';
import { getToken } from '../../utils/auth';
import favoritesApi from '../../utils/favoritesApi';

export default function FavoritesPage() {
  const { data: listingsData, loading, error } = useListings();
  const [favorites, setFavorites] = useState<number[]>([]);
  const navigate = useNavigate();
  const location = useLocation();

  // load favorites from server/localStorage on mount and when auth changes
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const ids = await favoritesApi.getFavorites();
        if (mounted) setFavorites(ids || []);
      } catch {
        if (mounted) setFavorites([]);
      }
    }
    load();

    const onAuthChange = () => {
      load();
    };
    window.addEventListener('auth-change', onAuthChange);
    window.addEventListener('storage', onAuthChange);

    return () => { mounted = false; window.removeEventListener('auth-change', onAuthChange); window.removeEventListener('storage', onAuthChange); };
  }, []);

  const items = useMemo(() => {
    if (!listingsData || !listingsData.items) return [] as Listing[];
    return listingsData.items.filter((l) => favorites.includes(Number(l.id)));
  }, [listingsData, favorites]);

  async function toggleFavorite(id: number) {
    // optimistic update
    const wasFav = favorites.includes(id);
    setFavorites(prev => wasFav ? prev.filter(x => x !== id) : [...prev, id]);
    try {
      const ok = wasFav ? await favoritesApi.removeFavorite(id) : await favoritesApi.addFavorite(id);
      if (!ok) {
        // rollback
        setFavorites(prev => wasFav ? [...prev, id] : prev.filter(x => x !== id));
        alert('Failed to update favorite. Please try again.');
      }
    } catch (err) {
      // rollback
      setFavorites(prev => wasFav ? [...prev, id] : prev.filter(x => x !== id));
      alert('Failed to update favorite. Please try again.');
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">My Favorites</h2>
        <Link to="/search" className="text-sm text-primary-600 hover:underline">Back to listings</Link>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : error ? (
        <div className="text-center py-8">Error: {error?.message}</div>
      ) : items.length === 0 ? (
        <div className="p-4 bg-white rounded shadow">You have no favorite listings.</div>
      ) : (
        <SearchResults
          items={items as Listing[]}
          viewMode="list"
          favorites={favorites}
          onFavorite={(id) => toggleFavorite(id)}
          onCompare={() => { /* no-op from favorites */ }}
          onBuy={(id) => {
            if (!getToken()) { const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`; navigate(dest); return; }
            navigate(`/checkout/${id}`);
          }}
          onBid={(id) => {
            if (!getToken()) { const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`; navigate(dest); return; }
            // open auction handled in parent SearchResults/listing card; here we just navigate
            navigate(`/listings/${id}`);
          }}
        />
      )}
    </div>
  );
}
