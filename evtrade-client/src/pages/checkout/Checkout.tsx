import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useListing } from '../../hooks/useListings';
import transactionApi from '../../utils/transactionApi';
import { getToken } from '../../utils/auth';

export default function CheckoutPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: item, loading, error } = useListing(id);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`;
      navigate(dest);
    }
  }, [navigate]);

  const formatPrice = (raw: any) => {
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

  async function onPay() {
    if (!item) return;
    setProcessing(true);
    setMessage(null);
    try {
      const amount = (item as any).priceVND ?? Number((item as any).price) ?? 0;
      const res = await transactionApi.createTransaction({ ListingId: (item as any).id, TransactionType: 'BuyNow', OfferAmount: amount, PaymentMethod: 'Mock' });
      if ((res as any)?.success === false || (res as any)?.Success === false) {
        throw new Error((res as any)?.message || (res as any)?.Message || 'Payment failed');
      }
      // on success, redirect to transactions
      navigate('/transactions');
    } catch (err: any) {
      setMessage(String(err?.message ?? err));
    } finally {
      setProcessing(false);
    }
  }

  if (loading) return <div className="text-center py-8">Loading listing...</div>;
  if (error) return <div className="text-center py-8">Error loading listing: {error.message}</div>;
  if (!item) return <div className="text-center py-8">Listing not found — <Link to="/listings">Back</Link></div>;

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-2xl font-semibold mb-4">Checkout</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
        <div className="md:col-span-2">
          <div className="text-lg font-medium">{(item as any).title ?? (item as any).name}</div>
          <div className="text-sm text-gray-600">Listing ID: {(item as any).id}</div>
          <div className="mt-3 text-sm text-gray-700">{(item as any).short}</div>
        </div>

        <aside className="bg-gray-50 p-3 rounded">
          <div className="text-sm text-gray-500">Price</div>
          <div className="text-2xl font-extrabold">{formatPrice((item as any).priceVND ?? (item as any).price)}</div>
          <div className="text-xs text-gray-500 mt-2">Type: { (item as any).listingType ?? '—' }</div>
        </aside>
      </div>

      <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-3 border rounded">
          <div className="font-medium mb-2">Seller</div>
          <div className="text-sm">{(item as any).seller?.fullName ?? (item as any).sellerName ?? 'Unknown seller'}</div>
          <div className="text-xs text-gray-500">Email: {(item as any).seller?.email ?? '—'}</div>
          <div className="text-xs text-gray-500">Phone: {(item as any).seller?.phoneNumber ?? '—'}</div>
        </div>

        <div className="p-3 border rounded">
          <div className="font-medium mb-2">Summary</div>
          <div className="flex justify-between text-sm"><div>Item price</div><div>{formatPrice((item as any).priceVND ?? (item as any).price)}</div></div>
          <div className="flex justify-between text-sm"><div>Estimated shipping</div><div>{formatPrice(0)}</div></div>
          <div className="flex justify-between text-sm"><div>Tax (est.)</div><div>{formatPrice(((item as any).price ?? (item as any).priceVND ?? 0) * 0.05)}</div></div>
          <hr className="my-2" />
          <div className="flex justify-between font-bold"><div>Total</div><div>{formatPrice(((item as any).price ?? (item as any).priceVND ?? 0) * 1.05)}</div></div>
        </div>
      </div>

      {message && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded">{message}</div>}

      <div className="flex gap-3">
        <button onClick={onPay} disabled={processing} className="flex-1 px-4 py-2 bg-primary-600 text-white rounded disabled:opacity-50">
          {processing ? 'Processing...' : 'Proceed to payment'}
        </button>
        <button onClick={() => navigate(-1)} className="px-4 py-2 border rounded">Cancel</button>
      </div>
    </div>
  );
}
