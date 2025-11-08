import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { login } from '../utils/auth';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  // Support different shapes of incoming `state` when redirected to /login.
  // Some callers provide { from: location }, some may pass the location directly,
  // and legacy code may pass a string path.
  const rawState = (location && (location as any).state) as any;
  let from: any = { pathname: '/' };
  // Also support `from` passed as a query parameter (e.g. /login?from=/listings/123)
  try {
    const qp = new URLSearchParams(location.search || '');
    const qFrom = qp.get('from');
    if (qFrom) {
      // decode in case ProtectedRoute encoded it
      from = decodeURIComponent(qFrom);
    }
  } catch {}
  if (rawState) {
    if (rawState.from) from = rawState.from;
    else from = rawState;
  }
  // (dev logs removed)
  const { updateAuthState } = useAuth();

const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const form = e.currentTarget;
  const email = (form.elements.namedItem('email') as HTMLInputElement).value;
  const password = (form.elements.namedItem('password') as HTMLInputElement).value;

  try {
    setError('');
    setLoading(true);
    
    const res = await login(email, password);
    if (!res.success) {
      setError(res.message || 'Login failed');
      return;
    }

    // Update auth state first
    await updateAuthState();

    // Verify that we actually have a token before navigating
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setError('Authentication failed - no token received');
      return;
    }

    // We have confirmed the auth state is updated - compute destination robustly
    // Decide how to navigate back. If `from` looks like a location object, pass
    // it directly to `navigate` (React Router supports that). Otherwise, construct
    // a string path if possible. Wrap in try/catch and log the chosen target.
    try {
      if (typeof from === 'string') {
        navigate(from, { replace: true });
      } else if (from && typeof from === 'object' && ('pathname' in from || 'hash' in from || 'search' in from)) {
        // navigate accepts a Location object
        navigate(from, { replace: true });
      } else if (from && from.pathname) {
        const path = (from.pathname || '') + (from.search || '') + (from.hash || '');
        navigate(path || '/', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (navErr) {
      console.error('[Login] Navigation after login failed, falling back to /', navErr);
      navigate('/', { replace: true });
    }

  } catch (err: any) {
    console.error('Login error:', err);
    setError(err.message || 'Login failed');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-bold mb-6">Login</h1>
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="email" className="block text-gray-700 text-sm font-bold mb-2">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            autoComplete="username"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
          />
        </div>
        <div className="mb-6">
          <label htmlFor="password" className="block text-gray-700 text-sm font-bold mb-2">
            Password
          </label>
          <input
            type="password"
            id="password"
            name="password"
            required
            autoComplete="current-password"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline w-full"
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
}