import { Listing } from '../../types/listing';
import { useState, useEffect } from 'react';
import listingApi from '../../utils/listingApi';

type SpecDefinition = {
  key: keyof Listing | 'price';
  label: string;
  getValue?: (item: Listing) => string | number | null | undefined;
};

type SpecGroup = {
  label: string;
  specs: SpecDefinition[];
};

export default function CompareModal({
  open,
  items,
  onClose,
  onConfirm,
}: {
  open: boolean;
  items: Listing[];
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [fullItems, setFullItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch full details when modal opens
  const fetchFullDetailsForSelectedItems = async () => {
    if (!open) return;
    setLoading(true);
    setError(null);
    setFullItems([]); // Clear previous results
    
    try {
      const promises = items.map(item => listingApi.getListing(item.id));
      const results = await Promise.all(promises);
      setFullItems(results);
    } catch (err) {
      setError('Failed to load full item details');
      console.error('Error fetching item details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    const fetchFullDetails = async () => {
      if (!open || !mounted) return;
      setLoading(true);
      setError(null);
      setFullItems([]); // Clear previous results
      
      try {
        const promises = items.map(item => listingApi.getListing(item.id));
        const results = await Promise.all(promises);
        if (mounted) {
          setFullItems(results);
        }
      } catch (err) {
        if (mounted) {
          setError('Failed to load full item details');
          console.error('Error fetching item details:', err);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchFullDetails();

    return () => {
      mounted = false;
    };
  }, [items, open]);

  if (!open) return null;

  const formatPrice = (item: Listing) => {
    if (typeof item.price === 'number') {
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
      }).format(item.price);
    }
    return item.price ? String(item.price) : '—';
  };

  const formatNumber = (value: number | undefined, unit: string) => {
    if (value == null) return '—';
    return `${value.toLocaleString()} ${unit}`;
  };

  const compareSpecs: SpecGroup[] = [
    {
      label: 'Basic Information',
      specs: [
        {
          key: 'title',
          label: 'Title',
          getValue: (item: Listing) => item.title ?? '—',
        },
        {
          key: 'price',
          label: 'Price',
          getValue: (item: Listing) => formatPrice(item),
        },
        {
          key: 'manufacturer',
          label: 'Manufacturer',
          getValue: (item: Listing) => item.manufacturer ?? '—',
        },
        {
          key: 'model',
          label: 'Model',
          getValue: (item: Listing) => {
            if (item.model && item.model !== '') return item.model;
            // fallback: nếu có modelYear nhưng không có model thì trả về 'N/A', nếu không thì '—'
            if (item.modelYear) return 'N/A';
            return '—';
          },
        },
        {
          key: 'modelYear',
          label: 'Model Year',
          getValue: (item: Listing) => item.modelYear ? item.modelYear.toString() : '—',
        },
        {
          key: 'category',
          label: 'Category',
          getValue: (item: Listing) => item.category ?? '—',
        },
        {
          key: 'isAvailable',
          label: 'Available',
          getValue: (item: Listing) => item.isAvailable ? 'Yes' : 'No',
        },
      ],
    },
    {
      label: 'Battery Information',
      specs: [
        {
          key: 'batteryCapacityKwh',
          label: 'Battery Capacity',
          getValue: (item: Listing) => item.batteryCapacityKwh ? `${item.batteryCapacityKwh} kWh` : '—',
        },
        {
          key: 'batterySerialNumber',
          label: 'Serial Number',
          getValue: (item: Listing) => item.batterySerialNumber ?? '—',
        },
        {
          key: 'batteryHealth',
          label: 'Battery Health',
          getValue: (item: Listing) => item.batteryHealth !== undefined && item.batteryHealth !== null ? `${item.batteryHealth}%` : '—',
        },
        {
          key: 'batteryChargeLevel',
          label: 'Charge Level',
          getValue: (item: Listing) => item.batteryChargeLevel !== undefined && item.batteryChargeLevel !== null ? `${item.batteryChargeLevel}%` : '—',
        },
        {
          key: 'batteryStatus',
          label: 'Battery Status',
          getValue: (item: Listing) => item.batteryStatus ?? '—',
        },
      ],
    },
    {
      label: 'Vehicle Information',
      specs: [
        {
          key: 'mileageKm',
          label: 'Mileage',
          getValue: (item: Listing) => item.mileageKm ? `${item.mileageKm.toLocaleString()} km` : '—',
        },
        {
          key: 'conditionStatus',
          label: 'Condition',
          getValue: (item: Listing) => item.conditionStatus ?? '—',
        },
      ],
    },
    {
      label: 'Seller Information',
      specs: [
        {
          key: 'seller',
          label: 'Seller Name',
          getValue: (item: Listing) => item.seller?.name ?? '—',
        },
        {
          key: 'seller',
          label: 'Email',
          getValue: (item: Listing) => item.seller?.email ?? '—',
        },
        {
          key: 'seller',
          label: 'Phone',
          getValue: (item: Listing) => item.seller?.phone ?? '—',
        },
      ],
    },
    {
      label: 'Description',
      specs: [
        {
          key: 'description',
          label: 'Description',
          getValue: (item: Listing) => item.description ?? '—',
        },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-11/12 max-w-5xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-xl font-semibold">Compare Items ({items.length})</h3>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <div className="text-gray-500">
                <div className="animate-spin inline-block w-6 h-6 border-2 border-current border-t-transparent rounded-full mr-2" />
                Loading full details...
              </div>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center p-8 space-y-4">
              <div className="text-red-500">{error}</div>
              <button
                onClick={() => {
                  setError(null);
                  setFullItems([]);
                  setLoading(true);
                  fetchFullDetailsForSelectedItems();
                }}
                className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
              >
                Try Again
              </button>
            </div>
          ) : (
          <div className="p-4">
            {/* Images */}
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
              {(fullItems.length ? fullItems : items).map((item) => (
                <div key={item.id} className="space-y-2">
                  <img
                    src={item.images && item.images.length > 0 ? item.images[0] : '/placeholder.png'}
                    alt={item.title ?? String(item.id)}
                    className="w-full aspect-video object-cover rounded-lg"
                  />
                  <h4 className="font-medium text-center">{item.title ?? '—'}</h4>
                </div>
              ))}
            </div>

            {/* Comparison Table */}
            {compareSpecs.map((group) => (
              <div key={group.label} className="mt-8">
                <h4 className="font-semibold text-lg mb-4">{group.label}</h4>
                <table className="w-full text-sm">
                  <tbody>
                    {group.specs.map((spec) => (
                      <tr key={`${spec.key}-${spec.label}`} className="border-t">
                        <td className="py-3 px-4 font-medium bg-gray-50">{spec.label}</td>
                        {(fullItems.length ? fullItems : items).map((item) => {
                          let displayValue: string;
                          if (spec.getValue) {
                            const value = spec.getValue(item);
                            displayValue = value?.toString() ?? '—';
                          } else {
                            const value = item[spec.key as keyof Listing];
                            if (value === null || value === undefined) {
                              displayValue = '—';
                            } else if (typeof value === 'object') {
                              displayValue = '—'; // Handle complex objects
                            } else {
                              displayValue = String(value);
                            }
                          }
                          return (
                            <td key={`${item.id}-${spec.key}-${spec.label}`} className="py-3 px-4 text-center">
                              {displayValue}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

            {/* Description */}
            <div className="mt-8">
              <h4 className="font-semibold text-lg mb-4">Description</h4>
              <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
                {(fullItems.length ? fullItems : items).map((item) => (
                  <div key={item.id} className="space-y-2 bg-gray-50 p-4 rounded-lg">
                    <div className="prose prose-sm max-w-none">
                      {item.description ? (
                        <div className="text-gray-600">
                          {item.description.split('\n').map((para: string, idx: number) => (
                            <p key={idx}>{para}</p>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-500 text-center">No description available</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Creation Date Information */}
            <div className="mt-8">
              <h4 className="font-semibold text-lg mb-4">Listing Details</h4>
              <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${items.length}, 1fr)` }}>
                {(fullItems.length ? fullItems : items).map((item) => (
                  <div key={item.id} className="space-y-2">
                    <dl className="space-y-2">
                      <div className="border-t py-2">
                        <dt className="text-sm text-gray-600">Listed On</dt>
                        <dd className="font-medium">
                          {item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          }) : '—'}
                        </dd>
                      </div>
                      {/* Category is shown in Basic Information already */}
                    </dl>
                  </div>
                ))}
              </div>
            </div>
          </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t flex justify-end gap-2">
          <button 
            onClick={onClose}
            className="px-4 py-2 border rounded hover:bg-gray-50"
          >
            Close
          </button>
          <button 
            onClick={() => { onConfirm(); onClose(); }}
            className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}