import { useState, useEffect } from 'react';
import { register } from '../../utils/auth';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE } from '../../utils/api';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailStatus, setEmailStatus] = useState<{ checking: boolean; valid: boolean; available: boolean }>({
    checking: false,
    valid: true,
    available: true
  });
  const navigate = useNavigate();

  // Check email availability as user types
  useEffect(() => {
    if (!email) {
      setEmailStatus({ checking: false, valid: true, available: true });
      return;
    }

    const isValidEmail = email.includes('@') && email.includes('.');
    if (!isValidEmail) {
      setEmailStatus({ checking: false, valid: false, available: true });
      return;
    }

    const checkEmail = async () => {
      setEmailStatus(prev => ({ ...prev, checking: true }));
      try {
  const res = await fetch(`${API_BASE}/auth/check-email`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        if (!res.ok) {
          // If the endpoint doesn't exist, skip availability check
          setEmailStatus({ checking: false, valid: true, available: true });
          return;
        }
        const data = await res.json();
        setEmailStatus({
          checking: false,
          valid: true,
          available: !data.message?.toLowerCase().includes('already registered')
        });
      } catch {
        // If we can't check availability, assume it's available
        setEmailStatus({ checking: false, valid: true, available: true });
      }
    };

    const timer = setTimeout(checkEmail, 500);
    return () => clearTimeout(timer);
  }, [email]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    // Form validation
    if (!email || !emailStatus.valid) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    if (!emailStatus.available) {
      setError('This email is already registered. Please use a different email or log in.');
      setLoading(false);
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    if (!fullName?.trim()) {
      setError('Please enter your full name');
      setLoading(false);
      return;
    }

    if (!phoneNumber?.trim()) {
      setError('Please enter your phone number');
      setLoading(false);
      return;
    }

    try {
      const res = await register({ 
        fullName: fullName.trim(), 
        email: email.trim(), 
        password, 
        phoneNumber: phoneNumber.trim() 
      });
      
      if (res?.success) {
        navigate('/');
      } else {
        if (res?.message?.toLowerCase().includes('already registered')) {
          setError('This email is already registered.');
          // Clear password field for security
          setPassword('');
        } else {
          setError(res?.message || 'Registration failed. Please check your information and try again.');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-2xl font-semibold mb-4">Create account</h2>
      <form onSubmit={onSubmit} className="space-y-3 bg-white p-4 rounded shadow">
        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded">
            {error}
            {error.includes('already registered') && (
              <div className="mt-2">
                Already have an account?{' '}
                <Link to="/login" className="text-primary-600 hover:text-primary-700">
                  Log in here
                </Link>
              </div>
            )}
          </div>
        )}
        <label className="block">
          <div className="text-sm">Full name</div>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full border p-2 rounded" />
        </label>
        <label className="block">
          <div className="text-sm">Email</div>
          <div className="relative">
            <input 
              type="email"
              required
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              className={`w-full border p-2 rounded ${
                email && (!emailStatus.valid ? 'border-red-500' : 
                         !emailStatus.available ? 'border-yellow-500' : 
                         'border-green-500')
              }`}
              placeholder="email@example.com"
            />
            {email && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2">
                {emailStatus.checking ? (
                  <span className="text-gray-400">Checking...</span>
                ) : !emailStatus.valid ? (
                  <span className="text-red-500">Invalid email</span>
                ) : !emailStatus.available ? (
                  <span className="text-yellow-500">Email taken</span>
                ) : (
                  <span className="text-green-500">Available</span>
                )}
              </div>
            )}
          </div>
        </label>
        <label className="block">
          <div className="text-sm">Phone number</div>
          <input 
            type="tel"
            required
            value={phoneNumber} 
            onChange={(e) => setPhoneNumber(e.target.value)} 
            className="w-full border p-2 rounded" 
            placeholder="+84 123 456 789"
          />
        </label>
        <label className="block">
          <div className="text-sm">Password</div>
          <input 
            type="password" 
            required
            minLength={6}
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            className="w-full border p-2 rounded"
            placeholder="Minimum 6 characters"
          />
        </label>
        <div className="flex justify-end">
          <button className="px-3 py-1 bg-primary-600 text-white rounded" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
        </div>
      </form>
    </div>
  );
}
