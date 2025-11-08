import { ListingCard } from '../cards';
import { Listing } from '../../types/listing';

export default function SearchResults({
  items,
  onFavorite,
  onCompare,
  onBuy,
  onBid,
  favorites,
  viewMode = 'grid',
  compareItems = [],
}: {
  items: Listing[];
  onFavorite: (id: number) => void;
  onCompare: (id: number) => void;
  onBuy?: (id: number) => void;
  onBid?: (id: number) => void;
  favorites?: number[];
  viewMode?: 'grid' | 'list';
  compareItems?: number[];
}) {
  if (!items) return null;
  return (
    <div className={viewMode === 'grid'
      ? "grid grid-cols-1 sm:grid-cols-2 gap-6"
      : "flex flex-col gap-4"
    }>
      {items.map((it) => (
        <div key={it.id}>
          <ListingCard
            item={it}
            isFavorite={Boolean(favorites?.includes(it.id))}
            isCompared={Boolean(compareItems?.includes(it.id))}
            onFavorite={onFavorite}
            onCompare={onCompare}
            onBuy={onBuy}
            onBid={onBid}
          />
        </div>
      ))}
    </div>
  );
}
