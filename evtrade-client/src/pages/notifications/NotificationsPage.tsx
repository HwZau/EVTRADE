import { useEffect, useState } from 'react';
import { fetchNotifications, loadMockNotifications, markAsRead, markAllRead } from '../../utils/notifications';
import { useNavigate, useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const server = await fetchNotifications();
      const local = loadMockNotifications();
      setItems((server || []).concat(local || []));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const navigate = useNavigate();
  const location = useLocation();

  async function handleMarkRead(id: string | number) {
  const ok = await markAsRead(id);
  if (ok === false) { const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`; navigate(dest); return; }
    if (ok) setItems((prev) => prev.map((p) => (String(p.id) === String(id) ? { ...p, read: true } : p)));
  }

  async function handleMarkAll() {
  const ok = await markAllRead();
  if (ok === false) { const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`; navigate(dest); return; }
    if (ok) setItems((prev) => prev.map((p) => ({ ...p, read: true })));
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Notifications</h2>
        <div className="flex items-center gap-3">
          <button onClick={handleMarkAll} className="text-sm text-gray-600">Mark all read</button>
          <Link to="/transactions" className="text-sm text-primary-600">View Transactions</Link>
        </div>
      </div>
      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : items.length === 0 ? (
        <div className="p-4 bg-white rounded shadow">No notifications</div>
      ) : (
        <div className="bg-white rounded shadow p-4">
          <ul className="space-y-3">
            {items.map((it) => (
              <li key={String(it.id)} className={`p-3 border rounded ${it.read ? 'bg-gray-50' : 'bg-white'}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium">{it.title}</div>
                    <div className="text-sm text-gray-600">{it.body}</div>
                    <div className="text-xs text-gray-400">{new Date(it.createdAt).toLocaleString()}</div>
                  </div>
                  {!it.read && (
                    <button onClick={() => handleMarkRead(it.id)} className="text-sm text-primary-600">Mark read</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
