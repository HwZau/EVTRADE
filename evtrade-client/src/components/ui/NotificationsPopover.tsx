import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';
import { fetchNotifications, loadMockNotifications, markAsRead, markAllRead, NotificationItem } from '../../utils/notifications';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';

export default function NotificationsPopover() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { token, isAuthenticated } = useAuth();

  async function load() {
    setLoading(true);
    try {
      if (!token) {
        // no token - show local notifications only
        const local = loadMockNotifications();
        setItems(local);
        return;
      }

      const server = await fetchNotifications();
      const local = loadMockNotifications();
      const merged = (server || []).concat(local || []).slice(0, 50);
      setItems(merged);
    } catch (error) {
      console.error('Failed to load notifications:', error);
      // If unauthorized or no token, show only local notifications
      const local = loadMockNotifications();
      setItems(local);

      // If it's specifically a 401 error, redirect to login
      if (error instanceof Error && error.message.includes('401')) {
        localStorage.removeItem('auth_token');
        const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`;
        navigate(dest);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // Re-run when authentication state changes
    // Initial load
    load();

    // Set up polling timer only when authenticated
    let timer: number | undefined;
    if (isAuthenticated) {
      timer = window.setInterval(async () => {
        try {
          await load();
        } catch (error) {
          console.error('Failed to load notifications:', error);
          if (error instanceof Error && error.message.includes('401')) {
            setItems([]);
            const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`;
            navigate(dest);
          }
        }
      }, 30000);
    }

    // Cleanup timer
    return () => {
      if (timer) window.clearInterval(timer);
    };
  }, [navigate, isAuthenticated]); // Add navigate and auth state to dependencies

  // Recompute popover position on resize/scroll when open
  useEffect(() => {
    if (!open) return;
    function recompute() {
      const btn = buttonRef.current;
      if (!btn) return setPos(null);
      const r = btn.getBoundingClientRect();
      setPos({ top: r.bottom + window.scrollY + 6, left: r.right + window.scrollX - 384 });
    }
    recompute();
    window.addEventListener('resize', recompute);
    window.addEventListener('scroll', recompute, true);
    return () => {
      window.removeEventListener('resize', recompute);
      window.removeEventListener('scroll', recompute, true);
    };
  }, [open]);

  const unreadCount = items.filter((i) => !i.read).length;

  async function handleMarkRead(id: string | number) {
    const ok = await markAsRead(id);
    if (ok === false) {
      // unauthorized — send user to login
      const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`;
      navigate(dest);
      return;
    }
    if (ok) setItems((prev) => prev.map((p) => (String(p.id) === String(id) ? { ...p, read: true } : p)));
  }

  async function handleMarkAll() {
    const ok = await markAllRead();
    if (ok === false) {
      const dest = `/login?from=${encodeURIComponent((location.pathname || '') + (location.search || '') + (location.hash || ''))}`;
      navigate(dest);
      return;
    }
    if (ok) setItems((prev) => prev.map((p) => ({ ...p, read: true })));
  }

  return (
    <div className="relative">
      <button ref={buttonRef} onClick={() => { setOpen((o) => !o); if (!open) load(); }} className="p-2 rounded-full relative">
        🔔
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] px-1 rounded-full">{unreadCount}</span>
        )}
      </button>
      {open && (
        // Render popover into document.body to avoid stacking context issues and ensure it's always on top
        createPortal(
          <div
            style={{ position: 'absolute', top: pos ? pos.top : undefined, left: pos ? pos.left : undefined, right: pos ? undefined : 0 }}
            className="w-96 bg-white border rounded shadow p-2"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="font-medium">Notifications</div>
              <div className="flex items-center gap-2">
                <button onClick={handleMarkAll} className="text-sm text-gray-600">Mark all read</button>
                <Link to="/notifications" className="text-sm text-primary-600">See all</Link>
              </div>
            </div>
            {loading ? (
              <div className="text-sm text-gray-500">Loading...</div>
            ) : items.length === 0 ? (
              <div className="text-sm text-gray-500">No notifications</div>
            ) : (
              <ul className="space-y-2 max-h-64 overflow-auto">
                {items.map((it) => (
                  <li key={String(it.id)} className={`p-2 border rounded ${it.read ? 'bg-gray-50' : 'bg-white'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-medium">{it.title}</div>
                        <div className="text-xs text-gray-600">{it.body}</div>
                        <div className="text-[10px] text-gray-400 mt-1">{new Date(it.createdAt).toLocaleString()}</div>
                      </div>
                      {!it.read && (
                        <button onClick={() => handleMarkRead(it.id)} className="text-xs text-primary-600">Mark read</button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>,
          document.body
        )
      )}
    </div>
  );
}
