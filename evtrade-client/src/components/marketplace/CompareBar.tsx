import { Listing } from '../../types/listing';

export default function CompareBar({
  items,
  onCompare,
  onClear,
  onRemove,
}: {
  items: Listing[];
  onCompare: () => void;
  onClear: () => void;
  onRemove: (id: number) => void;
}) {
  if (!items || items.length === 0) return null;
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[94%] md:w-[70%] bg-white/95 backdrop-blur rounded-full p-3 shadow-lg flex items-center gap-3 z-50">
      <div className="flex-1 flex items-center gap-3 overflow-x-auto">
        {items.map((it) => (
          <div key={it.id} className="flex items-center gap-2 bg-white border rounded px-2 py-1">
            <img src={it.images?.[0] ?? '/placeholder.png'} alt={it.title} className="w-12 h-8 object-cover rounded" />
            <div className="text-sm">
              <div className="font-medium truncate w-40">{it.title}</div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{it.year}</span>
                {it.batteryCapacityKWh && (
                  <span>{it.batteryCapacityKWh}kWh</span>
                )}
                {it.batteryHealthPercent && (
                  <span>{it.batteryHealthPercent}%</span>
                )}
              </div>
              <div className="text-xs font-medium">{typeof it.priceVND === 'number' 
                ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(it.priceVND)
                : it.price}</div>
            </div>
            <button
              aria-label={`Remove ${it.id}`}
              onClick={() => onRemove(Number(it.id))}
              className="ml-2 text-sm text-red-500"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <button className="px-3 py-1 border rounded" onClick={() => onClear()}>
          Clear
        </button>
        <button className="px-3 py-1 bg-primary-500 text-white rounded" onClick={() => onCompare()}>
          Compare ({items.length})
        </button>
      </div>
    </div>
  );
}
