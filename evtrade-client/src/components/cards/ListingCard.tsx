import { Link, useNavigate } from 'react-router-dom';
import { Listing } from '../../types/listing';
import favoritesApi from '../../utils/favoritesApi';
import { getToken } from '../../utils/auth';
import { useState } from 'react';

export default function ListingCard({
  item,
  isFavorite,
  isCompared,
  onFavorite,
  onCompare,
  onBuy,
  onBid,
}: {
  item: Listing;
  isFavorite?: boolean;
  isCompared?: boolean;
  onFavorite?: (id: number) => void;
  onCompare?: (id: number) => void;
  onBuy?: (id: number) => void;
  onBid?: (id: number) => void;
}) {
  const navigate = useNavigate();
  const [favoritePending, setFavoritePending] = useState(false);

  return (
    <div className="relative bg-white rounded-lg border card-hover p-4">
      {/* overlay controls (kept small) */}
      <div className="absolute top-3 right-3 flex items-center gap-2">
        <button
          aria-pressed={isFavorite}
          disabled={favoritePending}
          onClick={async (e) => {
              e.stopPropagation();
              // require login to favorite
              if (!getToken()) {
                const dest = `/login?from=${encodeURIComponent(window.location.pathname + window.location.search + window.location.hash)}`;
                navigate(dest);
                return;
              }
              // If parent handles favorites via onFavorite, delegate to parent (optimistic handled there)
              if (onFavorite) {
                setFavoritePending(true);
                try {
                  onFavorite(Number(item.id));
                } finally {
                  setFavoritePending(false);
                }
                return;
              }

              // fallback: self-manage favorites
              setFavoritePending(true);
              try {
                const id = Number(item.id);
                await (isFavorite 
                  ? favoritesApi.removeFavorite(id)
                  : favoritesApi.addFavorite(id));
              } finally {
                setFavoritePending(false);
              }
            }}
          className={`p-1 rounded-full ${isFavorite ? 'bg-red-100 text-red-600' : 'bg-white'} ${favoritePending ? 'opacity-50 cursor-wait' : ''}`}
          title={isFavorite ? 'Remove favorite' : 'Add to favorites'}
        >
          {isFavorite ? '♥' : '♡'}
        </button>
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={isCompared}
            onChange={(e) => {
              e.stopPropagation();
              onCompare?.(Number(item.id));
            }}
          />
        </label>
      </div>

      <div className="flex gap-4 cursor-pointer" onClick={() => navigate(`/listings/${item.id}`)}>
        <div className="w-28 flex-shrink-0">
          {item.images?.[0] ? (
            <img 
              src={item.images[0]} 
              alt={item.title}
              className="w-full h-20 object-cover rounded"
            />
          ) : (
            <div className="placeholder w-full h-20 img-reveal rounded bg-gray-100 flex items-center justify-center text-sm text-gray-500">No image</div>
          )}
        </div>

        {/* Basic info only: title, price, manufacturer, year, category, battery, seller */}
        <div className="flex-1">
          <h3 className="font-semibold text-lg leading-tight">
            <Link to={`/listings/${item.id}`} className="hover:underline">
              {item.title}
            </Link>
          </h3>

          <div className="mt-2 text-sm text-gray-600 grid grid-cols-2 gap-y-1">
            <div>Manufacturer: <span className="font-medium text-gray-800">{item.manufacturer ?? '—'}</span></div>
            <div>Year: <span className="font-medium text-gray-800">{item.modelYear ?? '—'}</span></div>
            <div>Category: <span className="font-medium text-gray-800">{item.category ?? '—'}</span></div>
            <div>Battery: <span className="font-medium text-gray-800">{item.batteryCapacityKwh ? `${item.batteryCapacityKwh} kWh` : '—'}</span></div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="text-[color:var(--primary-700)] font-bold">
              {typeof item.price === 'number' 
                ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)
                : item.price}
            </div>
            <div className="text-sm text-gray-600">
              {item.seller?.name ?? '—'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
