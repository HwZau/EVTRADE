import { useEffect, useState } from 'react';
import transactionApi from '../../utils/transactionApi';

export default function TransactionsPage() {
  const [items, setItems] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    transactionApi
      .getUserTransactions()
      .then((res) => {
        if (!mounted) return;
        setItems(res || []);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(String(err));
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <div className="text-center py-8">Loading transactions...</div>;
  if (error) return <div className="text-center py-8">Error loading transactions: {error}</div>;

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">My Transactions</h2>
      {!items || items.length === 0 ? (
        <div className="p-4 bg-white rounded shadow">No transactions found.</div>
      ) : (
        <div className="bg-white rounded shadow overflow-auto">
          <table className="w-full text-sm table-auto">
            <thead>
              <tr>
                <th className="text-left p-2">ID</th>
                <th className="text-left p-2">Listing</th>
                <th className="text-left p-2">Type</th>
                <th className="text-left p-2">Amount</th>
                <th className="text-left p-2">Status</th>
                <th className="text-left p-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {items.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="p-2">{t.id}</td>
                  <td className="p-2">{t.listing?.title ?? (t.listingId ?? '—')}</td>
                  <td className="p-2">{t.transactionType ?? t.TransactionType}</td>
                  <td className="p-2">{t.amount ?? t.offerAmount}</td>
                  <td className="p-2">{t.status ?? t.Status}</td>
                  <td className="p-2">{t.createdAt ? new Date(t.createdAt).toLocaleString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
