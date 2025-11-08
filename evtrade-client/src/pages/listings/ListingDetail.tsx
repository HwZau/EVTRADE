import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useListing } from '../../hooks/useListings';
import auth from '../../utils/auth';
import api from '../../utils/api';
import { useEffect, useState } from 'react';
import transactionApi from '../../utils/transactionApi';
import AuctionModal from '../../components/marketplace/AuctionModal';
import { getToken } from '../../utils/auth';

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [auctionOpen, setAuctionOpen] = useState(false);
  const [resolvedSeller, setResolvedSeller] = useState<{ fullName?: string; email?: string; phoneNumber?: string } | null>(null);
  
  const { data: item, loading, error } = useListing(id);
  const [selectedImage, setSelectedImage] = useState<number>(0);

  // Move all the common logic into the render section
  const safeItem = item;

  // helper to read either camelCase or PascalCase field names returned by different sources
  // This function is more permissive: it checks direct keys (case-sensitive),
  // then case-insensitive matches, and finally looks inside first-level nested
  // objects (like `specifications`, `meta`) for the requested key.
  const getField = (...keys: string[]) => {
    if (!item) return undefined;

    // helper to attempt to read a key from an object case-insensitively
    const readFromObject = (obj: any, key: string) => {
      if (!obj || typeof obj !== 'object') return undefined;
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const v = obj[key];
        if (v !== undefined && v !== null) return v;
      }
      const lower = key.toLowerCase();
      const match = Object.keys(obj).find(k => k.toLowerCase() === lower);
      if (match) {
        const v = obj[match];
        if (v !== undefined && v !== null) return v;
      }
      return undefined;
    };

    for (const key of keys) {
      // 1) direct read on item
      const direct = readFromObject(item as any, key);
      if (direct !== undefined) return direct;

      // 2) search in first-level nested objects (common places)
      for (const prop of Object.keys(item as any)) {
        try {
          const nested = (item as any)[prop];
          const found = readFromObject(nested, key);
          if (found !== undefined) return found;
        } catch {
          // ignore
        }
      }
    }

    return undefined;
  };

  const images: string[] | undefined = getField('images', 'Images');
  const title = getField('title', 'Title') as string | undefined;
  const shortDesc = getField('short', 'Short', 'description', 'Description') as string | undefined;
  const longDesc = getField('long', 'longDescription', 'Long', 'Description') as string | undefined;
  const listingType = getField('listingType','ListingType','type','Type','listing_type','listing_type_name','listingTypeName') as string | undefined;
  const statusVal = getField('status','Status','listingStatus','listing_status','state','availability','condition','listing_state') as string | undefined;

  // Normalize seller object for different DTO shapes (seller.name or seller.fullName)
  const sellerObj = (getField('seller', 'Seller') as any) ?? (item as any)?.seller ?? (item as any)?.Seller;
  const sellerName = sellerObj?.name ?? sellerObj?.fullName ?? resolvedSeller?.fullName ?? 'Unknown';
  const sellerEmail = sellerObj?.email ?? sellerObj?.Email ?? resolvedSeller?.email ?? '';
  const sellerPhone = sellerObj?.phone ?? sellerObj?.Phone ?? resolvedSeller?.phoneNumber ?? '';

  const formatPrice = () => {
    // prefer explicit numeric Price, then priceVND or price string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = getField('price', 'Price', 'priceVND') as any;
    if (raw === undefined || raw === null) return '—';
    if (typeof raw === 'number') {
      try {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(raw);
      } catch {
        return String(raw);
      }
    }
    return String(raw);
  };

  const formatDate = (iso?: string | Date) => {
    if (!iso) return 'Unknown';
    try {
      const d = typeof iso === 'string' ? new Date(iso) : iso;
      return d.toLocaleString();
    } catch {
      return String(iso);
    }
  };


  // Note: Buy Now navigates to checkout page; purchase handling happens there.

  useEffect(() => {
    let mounted = true;
    const tryResolve = async () => {
      const sellerObj = getField('seller','Seller');
      if (sellerObj) return; // already present
      const sellerId = getField('sellerId','SellerId');
      if (sellerId) {
        try {
          const u = await api.get<any>(`/user/${sellerId}`);
          if (!mounted) return;
          setResolvedSeller({ fullName: u.fullName ?? u.FullName ?? u.name, email: u.email ?? u.Email, phoneNumber: u.phoneNumber ?? u.PhoneNumber });
          return;
        } catch { }
      }
      // fallback to local auth user
      const me = auth.getUser();
      if (me) setResolvedSeller({ fullName: me.fullName ?? me.fullName, email: me.email, phoneNumber: me.phoneNumber });
    };
    tryResolve();
    return () => { mounted = false; };
  }, [item]);

  async function onPlaceBid({ bidder, amount }: { bidder: string; amount: number }) {
    if (!item) {
      alert('Item not available for bidding');
      return;
    }

    try {
      const res = await transactionApi.createTransaction({ ListingId: item.id, TransactionType: 'Auction', OfferAmount: amount, PaymentMethod: 'Mock' });
      if ((res as any)?.Success === false) throw new Error((res as any)?.Message || 'Bid failed');
  alert(`Bid placed: ${amount} by ${bidder} for ${item.title ?? (item as any).name ?? item.id}`);
      setAuctionOpen(false);
      navigate('/search');
    } catch (err) {
      alert('Bid failed: ' + String(err));
    }
  }

  // Loading and error states
  if (loading) {
    return <div className="text-center py-8">Loading listing...</div>;
  }

  if (error) {
    return (
      <div className="text-center py-8">
        Error loading listing: {typeof error === 'string' ? error : error.message} —{' '}
        <Link to="/search" className="text-primary-700">
          Back
        </Link>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="text-center py-8">
        Listing not found —{' '}
        <Link to="/search" className="text-primary-700">
          Back
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto lg:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left / Main */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-md">
          <div className="md:flex md:gap-6">
            <div className="md:w-1/2">
              <div className="rounded-lg overflow-hidden bg-gray-50 shadow-sm">
                <div className="w-full h-80 bg-gray-100 flex items-center justify-center">
                  {images && images.length > 0 ? (
                    <img
                      src={images[selectedImage]}
                      alt={title ?? String(getField('id','Id'))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-gray-400">No image available</div>
                  )}
                </div>

                {/* Thumbnails */}
                {images && images.length > 1 && (
                  <div className="flex gap-2 p-3 overflow-x-auto">
                    {images.map((src, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImage(idx)}
                        className={`flex-shrink-0 w-20 h-12 rounded-md overflow-hidden border ${selectedImage === idx ? 'border-primary-600 ring-2 ring-primary-100' : 'border-gray-200'} focus:outline-none`}
                      >
                        <img src={src} alt={`thumb-${idx}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="md:w-1/2 mt-4 md:mt-0">
              <div>
                <div className="min-w-0">
                  <h1
                    className="text-2xl font-bold leading-tight"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {title ?? getField('name','Name') ?? (item as any).title ?? ((getField('vehicle','Vehicle') as any)?.modelName) ?? ''}
                  </h1>
                  <p className="text-sm text-gray-600 mt-2 truncate">{shortDesc ?? (item as any).short ?? (item as any).shortDescription}</p>
                  <div className="text-xs text-gray-500 mt-2">Posted: {formatDate(getField('createdAt','CreatedAt') ?? getField('created_at'))}</div>
                </div>
              </div>

              <div className="mt-5 text-gray-700 prose max-w-none">
                <p>{longDesc ?? (item as any).long ?? (item as any).description ?? (item as any).Description}</p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-xs text-gray-500">Condition</div>
                  <div className="font-medium">{getField('condition','Condition','conditionStatus','ConditionStatus') ?? 'Used'}</div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs text-gray-500">Location</div>
                  <div className="font-medium">{(getField('meta','Meta') as any)?.location ?? getField('location','Location') ?? ((getField('vehicle','Vehicle') as any)?.vehiclePlate) ?? 'N/A'}</div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Specifications</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm text-gray-700">
                  <div className="bg-gray-50 p-3 rounded">Brand<br/><span className="font-medium">{getField('manufacturer','Manufacturer','brand','Brand') ?? getField('model','Model') ?? ((getField('vehicle','Vehicle') as any)?.modelName) ?? '—'}</span></div>
                  <div className="bg-gray-50 p-3 rounded">Model<br/><span className="font-medium">{((getField('vehicle','Vehicle') as any)?.modelName) ?? getField('model','Model') ?? getField('specifications','Specifications')?.Model ?? '—'}</span></div>
                  <div className="bg-gray-50 p-3 rounded">Year<br/><span className="font-medium">{getField('modelYear','ModelYear','year','Year') ?? '—'}</span></div>
                  <div className="bg-gray-50 p-3 rounded">Mileage<br/><span className="font-medium">{getField('mileageKm','mileage','Mileage') ? `${getField('mileageKm','mileage','Mileage')} km` : '—'}</span></div>
                  <div className="bg-gray-50 p-3 rounded">Battery<br/><span className="font-medium">{getField('batteryCapacityKwh','batteryCapacityKwh','batteryCapacityKWh','batteryCapacity','BatteryCapacity') ? `${getField('batteryCapacityKwh','batteryCapacityKwh','batteryCapacityKWh','batteryCapacity','BatteryCapacity')} kWh` : '—'}</span></div>
                  <div className="bg-gray-50 p-3 rounded">Battery health<br/><span className="font-medium">{getField('batteryHealthPercent','batteryHealth','BatteryHealth') ? `${getField('batteryHealthPercent','batteryHealth','BatteryHealth')}%` : '—'}</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right / Actions */}
        <aside className="bg-white p-6 rounded-xl shadow-md h-fit sticky top-6">
          <div className="flex flex-col gap-4">
            <div className="text-sm text-gray-500">Price</div>
            <div className="text-2xl font-extrabold text-gray-900">{formatPrice()}</div>
            <div className="text-xs text-gray-500">Type: {getField('listingType','ListingType') ?? '—'}</div>
            <div className="text-xs text-gray-500">Status: {getField('status','Status') ?? '—'}</div>

            <div className="flex gap-3 mt-3">
                <button
                onClick={() => {
                  if (!getToken()) {
                    const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`;
                    navigate(dest);
                    return;
                  }
                  if (item) navigate(`/checkout/${item.id}`);
                }}
                className="flex-1 inline-flex justify-center items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-md shadow-sm hover:bg-primary-700"
              >
                Buy Now
              </button>

              
            </div>

            <div className="mt-4 pt-4 border-t">
              <div className="text-sm font-semibold text-gray-700">Seller</div>
              <div className="mt-2 flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">{(sellerName && sellerName.length > 0) ? sellerName[0] : (resolvedSeller?.fullName ?? '?')[0]}</div>
                <div>
                  <div className="font-medium">{sellerName}</div>
                  <div className="text-xs text-gray-500">{sellerEmail}</div>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <a href={`mailto:${sellerEmail}`} className="text-sm text-primary-600 hover:underline">Contact</a>
                <Link to="/listings" className="ml-auto text-sm text-gray-500">Back to listings</Link>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <AuctionModal open={auctionOpen} item={item} onClose={() => setAuctionOpen(false)} onPlaceBid={onPlaceBid} />
    </div>
  );
}
