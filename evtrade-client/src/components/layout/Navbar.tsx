import { Link, useNavigate } from 'react-router-dom';
import NotificationsPopover from '../ui/NotificationsPopover';
import { useAuth } from '../../contexts/AuthContext';
import { useRef, useState, useEffect } from 'react';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  function onLogout() {
    logout();
    setOpen(false);
    navigate('/login');
  }

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b">
      <div className="container mx-auto flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-primary-500 flex items-center justify-center text-white font-bold">
            EV
          </div>
          <div className="text-lg font-semibold">Battery Trading Platform</div>
        </Link>

        <nav className="flex items-center gap-4">
          {/* Keep notifications visible when authenticated */}
          {isAuthenticated && <NotificationsPopover />}

          {/* User area: if authenticated show name button with dropdown, otherwise show Sign in */}
          {isAuthenticated && user ? (
            <div className="relative" ref={containerRef}>
              <button
                onClick={() => setOpen(o => !o)}
                className="flex items-center gap-2 px-3 py-1 rounded-md hover:bg-gray-100"
                aria-haspopup="true"
                aria-expanded={open}
              >
                <span className="text-sm text-gray-700">{user.fullName ?? user.name ?? user.email}</span>
                <svg className="w-4 h-4 text-gray-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.06z" clipRule="evenodd"/></svg>
              </button>

              {open && (
                <div className="fixed right-4 top-16 w-48 bg-white border rounded-lg shadow-lg z-50">
                  <Link to="/transactions" className="block px-4 py-2.5 hover:bg-gray-50 first:rounded-t-lg" onClick={() => setOpen(false)}>My Transactions</Link>
                  <Link to="/favorites" className="block px-4 py-2.5 hover:bg-gray-50" onClick={() => setOpen(false)}>My Favorites</Link>
                  <button onClick={onLogout} className="w-full text-left px-4 py-2.5 hover:bg-gray-50 last:rounded-b-lg text-red-600 hover:text-red-700">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="ml-2 btn btn-primary text-sm">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
