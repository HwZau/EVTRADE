import React, { createContext, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth';
import { useAuthState } from '../hooks/useAuthState';

interface AuthContextType {
  user: any;
  token: string | null;
  isLoading: boolean;
  logout: () => void;
  isAuthenticated: boolean;
  updateAuthState: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  isLoading: true,
  logout: () => {},
  isAuthenticated: false,
  updateAuthState: () => {}
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, token, isLoading, updateAuthState } = useAuthState();
  const navigate = useNavigate();

  // Force re-render on mount to ensure we have latest auth state
  React.useEffect(() => {
    updateAuthState();
  }, []);

  React.useEffect(() => {
    const handleAuthChange = () => {
      updateAuthState();
    };

    window.addEventListener('auth-change', handleAuthChange);
    window.addEventListener('storage', handleAuthChange);
    
    return () => {
      window.removeEventListener('auth-change', handleAuthChange);
      window.removeEventListener('storage', handleAuthChange);
    };
  }, [updateAuthState]);

  const handleLogout = () => {
    logout();
    updateAuthState();
    navigate('/login');
  };

  const value = {
    user,
    token,
    isLoading,
    logout: handleLogout,
    isAuthenticated: !!token,
    updateAuthState
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);