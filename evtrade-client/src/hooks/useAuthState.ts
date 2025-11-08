import { useState, useCallback, useEffect } from 'react';
import { getToken, getUser } from '../utils/auth';

type AuthUser = {
  id: number;
  email: string;
  fullName?: string;
  name?: string;
} | null;

export function useAuthState() {
  const [token, setToken] = useState<string | null>(() => getToken());
  const [user, setUser] = useState<AuthUser>(() => getUser());
  const [isLoading, setIsLoading] = useState(false);

  const updateAuthState = useCallback(() => {
    setIsLoading(true);
    try {
      const currentToken = getToken();
      const currentUser = getUser();

      // Update both states synchronously
      setToken(currentToken);
      setUser(currentUser);

      // Return a promise that resolves after the next render
      return new Promise<void>(resolve => {
        requestAnimationFrame(() => {
          setIsLoading(false);
          resolve();
        });
      });
    } catch (error) {
      setIsLoading(false);
      return Promise.reject(error);
    }
  }, []);

  // Initialize auth state
  useEffect(() => {
    updateAuthState();
  }, []);

  return {
    token,
    user,
    isLoading,
    updateAuthState
  };
}