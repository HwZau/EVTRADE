import { useState } from 'react';
import { login } from '../../utils/auth';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { updateAuthState } = useAuth();

  // Resolve `from` from either route state or query param ?from=
  const rawState = (location && (location as any).state) as any;
  let from: any = '/';
  try {
    const qp = new URLSearchParams(location.search || '');
    const qFrom = qp.get('from');
    if (qFrom) from = decodeURIComponent(qFrom);
  } catch {}
  if (rawState) {
    if (rawState.from) from = rawState.from;
    else from = rawState;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Basic validation
    if (!email || !email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    if (!password) {
      setError('Please enter your password');
      setLoading(false);
      return;
    }

    try {
      const res = await login(email.trim(), password);
      if (res?.success) {
        // Update auth context so UI reflects logged-in state before navigating
        try { await updateAuthState(); } catch {}

        // Navigate back to the original destination if provided
        try {
          if (typeof from === 'string') navigate(from, { replace: true });
          else if (from && typeof from === 'object' && ('pathname' in from || 'search' in from || 'hash' in from)) navigate(from, { replace: true });
          else if (from && from.pathname) navigate((from.pathname || '') + (from.search || '') + (from.hash || ''), { replace: true });
          else navigate('/');
        } catch (navErr) {
          navigate('/');
        }
      } else {
        setError(res?.message || 'Login failed. Please check your email and password.');
        setPassword(''); // Clear password on failed attempt
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.');
      setPassword(''); // Clear password on error
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-2xl font-semibold mb-4">Sign in</h2>
      <form onSubmit={onSubmit} className="space-y-3 bg-white p-4 rounded shadow">
        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded">
            {error}
          </div>
        )}
        <label className="block">
          <div className="text-sm">Email</div>
          <input 
            type="email"
            required
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            className="w-full border p-2 rounded" 
            placeholder="email@example.com"
          />
        </label>
        <label className="block">
          <div className="text-sm">Password</div>
          <input 
            type="password"
            required 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            className="w-full border p-2 rounded"
          />
        </label>
        <div className="flex justify-between items-center">
          <Link to="/register" className="text-sm text-primary-600 hover:text-primary-700">
            Create an account
          </Link>
          <button 
            className="px-3 py-1 bg-primary-600 text-white rounded disabled:opacity-50" 
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </div>
      </form>
    </div>
  );
}
